import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

type Fila = Record<string, unknown>

/**
 * Base de datos falsa en memoria que imita la API REST de Supabase (PostgREST),
 * con controles para simular caídas, demoras y errores.
 */
function crearServidor() {
  const filas: Fila[] = []
  const control = {
    caido: false,
    /** Si se define, las altas responden este error (hasta que se limpie). */
    errorAlta: null as null | { status: number; code: string },
    /** Si es true, los pedidos quedan colgados hasta que se aborten. */
    colgado: false,
    /** Demora (ms) de la próxima lectura del top. */
    demoraLectura: 0,
  }
  const responder = (cuerpo: unknown, status = 200) =>
    new Response(cuerpo === null ? null : JSON.stringify(cuerpo), { status })

  const fetchFalso = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (control.colgado) {
      return new Promise<Response>((_, reject) => {
        init.signal?.addEventListener('abort', () => reject(new DOMException('abort', 'AbortError')))
      })
    }
    if (control.caido) {
      throw new TypeError('Failed to fetch')
    }
    const ruta = url.replace('https://demo.supabase.co/rest/v1/', '')
    if (ruta.startsWith('ranking?')) {
      const copia = filas.map((f) => ({ ...f }))
      const demora = control.demoraLectura
      control.demoraLectura = 0
      if (demora) {
        await new Promise((r) => setTimeout(r, demora))
      }
      return responder(copia)
    }
    if (ruta === 'ranking' && init.method === 'POST') {
      if (control.errorAlta) {
        const { status, code } = control.errorAlta
        return responder({ code, message: 'error simulado' }, status)
      }
      const fila = JSON.parse(String(init.body)) as Fila
      if (filas.some((f) => f.id === fila.id)) {
        return responder({ code: '23505', message: 'duplicate key' }, 409)
      }
      filas.push({ ...fila, fecha: new Date().toISOString() })
      return new Response(null, { status: 201 })
    }
    const { p_pin, p_id } = JSON.parse(String(init.body ?? '{}')) as { p_pin: string; p_id?: string }
    const pinOk = p_pin === '1234' ? 'ok' : 'incorrecto'
    if (ruta === 'rpc/ranking_admin_verificar') {
      return responder(pinOk)
    }
    if (ruta === 'rpc/ranking_admin_borrar') {
      if (pinOk === 'ok') {
        const i = filas.findIndex((f) => f.id === p_id)
        if (i >= 0) filas.splice(i, 1)
      }
      return responder(pinOk)
    }
    return responder({ code: 'PGRST202' }, 404)
  })
  return { filas, control, fetchFalso }
}

async function cargarModulo() {
  vi.resetModules()
  return import('./ranking')
}

const partida = { nombre: 'Ana', apellido: 'Gómez', aciertos: 20, total: 30, tiempoMs: 90_000 }
const COLA = 'preguntados:ranking-pendientes'
const cola = () => JSON.parse(localStorage.getItem(COLA) ?? '[]') as { id: string }[]

describe('ranking online (Supabase)', () => {
  let servidor: ReturnType<typeof crearServidor>

  beforeEach(() => {
    localStorage.clear()
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo.supabase.co')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'clave-publica')
    servidor = crearServidor()
    vi.stubGlobal('fetch', servidor.fetchFalso)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('guarda la partida en el servidor y devuelve el puesto', async () => {
    const ranking = await cargarModulo()
    expect(ranking.RANKING_ONLINE).toBe(true)
    const r = await ranking.registrarPartida(partida)
    expect(r).toMatchObject({ estado: 'guardada', posicion: 1 })
    expect(servidor.filas).toHaveLength(1)
    expect(servidor.filas[0].id).toBe(r.id)
    expect(cola()).toHaveLength(0)
  })

  it('sin conexión la partida queda en cola y se envía cuando vuelve', async () => {
    const ranking = await cargarModulo()
    servidor.control.caido = true
    const r = await ranking.registrarPartida(partida)
    // Se muestra igual (desde la cola local), como provisoria, y no se pierde.
    expect(r).toMatchObject({ estado: 'pendiente', posicion: 1 })
    expect(servidor.filas).toHaveLength(0)
    expect(cola()).toHaveLength(1)
    expect(ranking.obtenerEstadoRanking().error).not.toBeNull()

    // Aunque se cierre y se vuelva a abrir la app, la cola sigue ahí.
    const reabierto = await cargarModulo()
    servidor.control.caido = false
    await reabierto.refrescarRanking()
    expect(servidor.filas).toHaveLength(1)
    expect(reabierto.obtenerEstadoRanking()).toMatchObject({ pendientes: 0, error: null })
  })

  it('con el mismo id, reenviar no duplica (409 por clave repetida = guardada)', async () => {
    const ranking = await cargarModulo()
    const id = '0f8fad5b-d9cb-469f-a165-70867728950e'
    await ranking.registrarPartida({ ...partida, id })
    const otra = await ranking.registrarPartida({ ...partida, id })
    expect(otra.estado).toBe('guardada')
    expect(servidor.filas).toHaveLength(1)
    expect(cola()).toHaveLength(0)
  })

  it('un 409 por otro motivo no se da por guardado: queda en cola', async () => {
    const ranking = await cargarModulo()
    servidor.control.errorAlta = { status: 409, code: '23503' }
    const r = await ranking.registrarPartida(partida)
    expect(r.estado).toBe('pendiente')
    expect(cola()).toHaveLength(1)
  })

  it('un rechazo definitivo (CHECK) avisa error y no bloquea la cola', async () => {
    const ranking = await cargarModulo()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    servidor.control.errorAlta = { status: 400, code: '23514' }
    const r = await ranking.registrarPartida(partida)
    expect(r.estado).toBe('error')
    expect(cola()).toHaveLength(0)
    // La siguiente partida se guarda normalmente.
    servidor.control.errorAlta = null
    expect((await ranking.registrarPartida(partida)).estado).toBe('guardada')
  })

  it('un 400 desconocido (recuperable) queda en cola para reintentar', async () => {
    const ranking = await cargarModulo()
    servidor.control.errorAlta = { status: 400, code: 'PGRST204' }
    const r = await ranking.registrarPartida(partida)
    expect(r.estado).toBe('pendiente')
    expect(cola()).toHaveLength(1)
  })

  it('si no puede escribir en el navegador ni enviar, informa error', async () => {
    const ranking = await cargarModulo()
    servidor.control.caido = true
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('lleno', 'QuotaExceededError')
    })
    const r = await ranking.registrarPartida(partida)
    expect(r.estado).toBe('error')
  })

  it('un pedido que no responde se corta por tiempo y no deja nada colgado', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    const ranking = await cargarModulo()
    servidor.control.colgado = true
    const promesa = ranking.registrarPartida(partida)
    await vi.advanceTimersByTimeAsync(ranking.TIMEOUT_MS * 3)
    const r = await promesa
    expect(r.estado).toBe('pendiente')
    expect(ranking.obtenerEstadoRanking().cargando).toBe(false)
    expect(cola()).toHaveLength(1)
  })

  it('el PIN se valida en el servidor', async () => {
    const ranking = await cargarModulo()
    expect(await ranking.verificarPin('1234')).toBe('ok')
    expect(await ranking.verificarPin('0000')).toBe('incorrecto')
    servidor.control.caido = true
    expect(await ranking.verificarPin('1234')).toBe('sin_conexion')
  })

  it('un borrado rechazado (PIN malo o sin conexión) no toca la cola local', async () => {
    const ranking = await cargarModulo()
    servidor.control.caido = true
    const r = await ranking.registrarPartida(partida)
    expect(cola()).toHaveLength(1)
    expect(await ranking.eliminarEntrada(r.id, '1234')).toBe('sin_conexion')
    expect(cola()).toHaveLength(1)
    servidor.control.caido = false
    expect(await ranking.eliminarEntrada(r.id, '0000')).toBe('incorrecto')
    // La cola se envió en el refresco, pero el PIN malo no borró nada.
    expect(servidor.filas).toHaveLength(1)
  })

  it('un refresco lento no pisa un borrado posterior', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval'] })
    const ranking = await cargarModulo()
    const r = await ranking.registrarPartida(partida)
    // Lectura lenta que todavía ve la partida...
    servidor.control.demoraLectura = 3000
    const lento = ranking.refrescarRanking()
    // ...y mientras tanto el admin la borra.
    const borrado = ranking.eliminarEntrada(r.id, '1234')
    await vi.advanceTimersByTimeAsync(5000)
    await Promise.all([lento, borrado])
    expect(servidor.filas).toHaveLength(0)
    expect(ranking.obtenerEstadoRanking().entradas).toHaveLength(0)
  })
})

describe('unirRankings', () => {
  it('no duplica partidas y respeta el orden', async () => {
    const { unirRankings } = await cargarModulo()
    const e = (id: string, aciertos: number) => ({
      id,
      nombre: 'A',
      apellido: 'B',
      aciertos,
      total: 30,
      tiempoMs: 1000,
      fecha: '2026-01-01T00:00:00.000Z',
    })
    const unido = unirRankings([e('a', 5), e('b', 9)], [e('b', 9), e('c', 7)])
    expect(unido.map((x) => x.id)).toEqual(['b', 'c', 'a'])
  })
})
