import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** Base de datos falsa en memoria que imita la API REST de Supabase. */
function crearServidor() {
  const filas: Record<string, unknown>[] = []
  let caido = false
  const fetchFalso = vi.fn(async (url: string, init: RequestInit = {}) => {
    if (caido) {
      throw new TypeError('Failed to fetch')
    }
    const ruta = url.replace('https://demo.supabase.co/rest/v1/', '')
    if (ruta.startsWith('ranking?')) {
      return new Response(JSON.stringify(filas), { status: 200 })
    }
    if (ruta === 'ranking' && init.method === 'POST') {
      const fila = JSON.parse(String(init.body)) as Record<string, unknown>
      if (filas.some((f) => f.id === fila.id)) {
        return new Response('', { status: 409 })
      }
      filas.push({ ...fila, fecha: new Date().toISOString() })
      return new Response(null, { status: 201 })
    }
    if (ruta === 'rpc/ranking_admin_verificar') {
      const { p_pin } = JSON.parse(String(init.body)) as { p_pin: string }
      return new Response(JSON.stringify(p_pin === '1234' ? 'ok' : 'incorrecto'))
    }
    return new Response('', { status: 404 })
  })
  return {
    filas,
    fetchFalso,
    caer: () => (caido = true),
    levantar: () => (caido = false),
  }
}

async function cargarModulo() {
  vi.resetModules()
  return import('./ranking')
}

const partida = { nombre: 'Ana', apellido: 'Gómez', aciertos: 20, total: 30, tiempoMs: 90_000 }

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
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('guarda la partida en el servidor y devuelve el puesto', async () => {
    const ranking = await cargarModulo()
    expect(ranking.RANKING_ONLINE).toBe(true)
    const puesto = await ranking.registrarPartida(partida)
    expect(puesto).toBe(1)
    expect(servidor.filas).toHaveLength(1)
    expect(ranking.obtenerEstadoRanking().pendientes).toBe(0)
  })

  it('sin conexión la partida queda en cola y se envía cuando vuelve', async () => {
    const ranking = await cargarModulo()
    servidor.caer()
    const puesto = await ranking.registrarPartida(partida)
    // Se muestra igual (desde la cola local) y no se pierde.
    expect(puesto).toBe(1)
    expect(servidor.filas).toHaveLength(0)
    expect(ranking.obtenerEstadoRanking().pendientes).toBe(1)
    expect(ranking.obtenerEstadoRanking().error).not.toBeNull()

    // Aunque se cierre y se vuelva a abrir la app, la cola sigue ahí.
    const reabierto = await cargarModulo()
    servidor.levantar()
    await reabierto.refrescarRanking()
    expect(servidor.filas).toHaveLength(1)
    expect(reabierto.obtenerEstadoRanking().pendientes).toBe(0)
    expect(reabierto.obtenerEstadoRanking().entradas).toHaveLength(1)
  })

  it('reenviar una partida que ya estaba guardada no la duplica', async () => {
    const ranking = await cargarModulo()
    await ranking.registrarPartida(partida)
    const [guardada] = ranking.obtenerEstadoRanking().entradas
    localStorage.setItem('preguntados:ranking-pendientes', JSON.stringify([guardada]))
    await ranking.refrescarRanking()
    expect(servidor.filas).toHaveLength(1)
    expect(ranking.obtenerEstadoRanking().pendientes).toBe(0)
  })

  it('el PIN se valida en el servidor', async () => {
    const ranking = await cargarModulo()
    expect(await ranking.verificarPin('1234')).toBe('ok')
    expect(await ranking.verificarPin('0000')).toBe('incorrecto')
    servidor.caer()
    expect(await ranking.verificarPin('1234')).toBe('sin_conexion')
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
