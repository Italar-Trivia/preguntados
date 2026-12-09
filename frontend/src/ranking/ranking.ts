/**
 * Ranking de las mejores partidas.
 *
 * - Con Supabase configurado (VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY) el
 *   ranking es COMPARTIDO: vive en una base de datos y todos los dispositivos
 *   ven el mismo. Si una partida no se puede enviar (sin internet), queda en una
 *   cola local y se reintenta sola hasta que se guarde.
 * - Sin Supabase (desarrollo local) el ranking se guarda en el navegador.
 *
 * Orden: más aciertos primero; a igual aciertos, menos tiempo total;
 * a igual tiempo, la partida más antigua conserva el lugar.
 */

export const RANKING_MAX = 50
const STORAGE_KEY = 'preguntados:ranking'
const PENDIENTES_KEY = 'preguntados:ranking-pendientes'
/** Cada cuánto se refresca el ranking mientras está en pantalla. */
const REFRESCO_MS = 15_000

export interface RankingEntry {
  id: string
  nombre: string
  apellido: string
  aciertos: number
  total: number
  /** Tiempo total usado para responder (ms). */
  tiempoMs: number
  /** Fecha ISO de fin de la partida. */
  fecha: string
}

export function compararEntradas(a: RankingEntry, b: RankingEntry): number {
  return b.aciertos - a.aciertos || a.tiempoMs - b.tiempoMs || a.fecha.localeCompare(b.fecha)
}

/**
 * Inserta una partida y devuelve el ranking recortado a `max` más la posición
 * (1-based) que obtuvo, o `null` si no entró.
 */
export function insertarEnRanking(
  ranking: RankingEntry[],
  entrada: RankingEntry,
  max: number = RANKING_MAX,
): { ranking: RankingEntry[]; posicion: number | null } {
  const ordenado = [...ranking.filter((e) => e.id !== entrada.id), entrada]
    .sort(compararEntradas)
    .slice(0, max)
  const index = ordenado.findIndex((e) => e.id === entrada.id)
  return { ranking: ordenado, posicion: index >= 0 ? index + 1 : null }
}

/** Une dos listas sin duplicar ids, ordenadas y recortadas al top. */
export function unirRankings(a: RankingEntry[], b: RankingEntry[]): RankingEntry[] {
  const porId = new Map<string, RankingEntry>()
  for (const e of [...a, ...b]) {
    porId.set(e.id, e)
  }
  return [...porId.values()].sort(compararEntradas).slice(0, RANKING_MAX)
}

function esEntradaValida(valor: unknown): valor is RankingEntry {
  if (!valor || typeof valor !== 'object') {
    return false
  }
  const e = valor as Record<string, unknown>
  return (
    typeof e.id === 'string' &&
    typeof e.nombre === 'string' &&
    typeof e.apellido === 'string' &&
    Number.isFinite(e.aciertos) &&
    Number.isFinite(e.total) &&
    Number.isFinite(e.tiempoMs) &&
    typeof e.fecha === 'string' &&
    // Una fecha ilegible rompería el formateo en el ranking y en el admin.
    !Number.isNaN(Date.parse(e.fecha))
  )
}

/** Interpreta el JSON guardado descartando entradas corruptas. */
export function parsearRanking(raw: string | null): RankingEntry[] {
  return parsearLista(raw).sort(compararEntradas).slice(0, RANKING_MAX)
}

function parsearLista(raw: string | null): RankingEntry[] {
  if (!raw) {
    return []
  }
  try {
    const data: unknown = JSON.parse(raw)
    return Array.isArray(data) ? data.filter(esEntradaValida) : []
  } catch {
    return []
  }
}

export function quitarEntrada(ranking: RankingEntry[], id: string): RankingEntry[] {
  return ranking.filter((entrada) => entrada.id !== id)
}

/** Formatea milisegundos como "m:ss" (o "s,d s" si dura menos de un minuto). */
export function formatearTiempo(ms: number): string {
  const totalSeg = Math.round(ms / 1000)
  const min = Math.floor(totalSeg / 60)
  const seg = totalSeg % 60
  return min > 0 ? `${min}:${String(seg).padStart(2, '0')}` : `${seg} s`
}


/* ------------------------------------------------------- almacenamiento local */

function leer(clave: string): string | null {
  try {
    return window.localStorage.getItem(clave)
  } catch {
    return null
  }
}

/** Escribe una lista en localStorage. Devuelve false si no se pudo guardar. */
function escribir(clave: string, lista: RankingEntry[]): boolean {
  try {
    if (lista.length) {
      window.localStorage.setItem(clave, JSON.stringify(lista))
    } else {
      window.localStorage.removeItem(clave)
    }
    return true
  } catch {
    return false
  }
}

/**
 * Cola de partidas pendientes de envío. Vive en localStorage (sobrevive a
 * cerrar la app); si el navegador no deja escribir, queda al menos en memoria
 * mientras la pestaña esté abierta.
 */
let colaEnMemoria: RankingEntry[] = []

function leerPendientes(): RankingEntry[] {
  const guardadas = parsearLista(leer(PENDIENTES_KEY))
  const ids = new Set(guardadas.map((e) => e.id))
  return [...guardadas, ...colaEnMemoria.filter((e) => !ids.has(e.id))]
}

/** Guarda la cola. Devuelve false si solo pudo quedar en memoria. */
function guardarPendientes(lista: RankingEntry[]): boolean {
  const ok = escribir(PENDIENTES_KEY, lista)
  colaEnMemoria = ok ? [] : lista
  return ok
}

const quitarDeCola = (id: string) => guardarPendientes(quitarEntrada(leerPendientes(), id))

/* ------------------------------------------------------------ exclusión */

let cadena: Promise<unknown> = Promise.resolve()

/**
 * Ejecuta las operaciones del ranking de a una (envíos, refrescos y acciones
 * del admin), también entre pestañas cuando el navegador soporta Web Locks.
 * Así un refresco viejo no pisa un borrado y dos pestañas no envían a la vez.
 */
function enExclusion<T>(tarea: () => Promise<T>): Promise<T> {
  const locks = typeof navigator !== 'undefined' ? navigator.locks : undefined
  const ejecutar = locks ? () => locks.request('preguntados-ranking', tarea) : tarea
  const resultado = cadena.then(ejecutar, ejecutar)
  cadena = resultado.catch(() => undefined)
  return resultado
}

/* -------------------------------------------------------------- Supabase */

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()
/** PIN solo para el modo local; con Supabase se valida en la base. */
const PIN_LOCAL = (import.meta.env.VITE_ADMIN_PIN ?? '').trim()
/** Plazo máximo de cada pedido al servidor. */
export const TIMEOUT_MS = 10_000
/** Cada cuánto se reintenta enviar la cola mientras haya pendientes. */
const REINTENTO_MS = 20_000

/** true si el ranking es compartido (Supabase configurado). */
export const RANKING_ONLINE = Boolean(SUPABASE_URL && SUPABASE_KEY)

interface FilaRemota {
  id: string
  nombre: string
  apellido: string
  aciertos: number
  total: number
  tiempo_ms: number
  fecha: string
}

const aEntrada = (f: FilaRemota): RankingEntry => ({
  id: f.id,
  nombre: f.nombre,
  apellido: f.apellido,
  aciertos: f.aciertos,
  total: f.total,
  tiempoMs: f.tiempo_ms,
  fecha: f.fecha,
})

interface Respuesta {
  status: number
  ok: boolean
  /** Cuerpo ya leído (dentro del mismo plazo que el pedido). */
  cuerpo: unknown
}

/** Pedido a la API REST de Supabase con plazo máximo. Lanza error si no hay respuesta. */
async function api(ruta: string, init: RequestInit = {}): Promise<Respuesta> {
  const controlador = new AbortController()
  const plazo = setTimeout(() => controlador.abort(), TIMEOUT_MS)
  try {
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
      ...init,
      signal: controlador.signal,
      headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json', ...init.headers },
    })
    const texto = await r.text()
    let cuerpo: unknown = null
    try {
      cuerpo = texto ? JSON.parse(texto) : null
    } catch {
      cuerpo = texto
    }
    return { status: r.status, ok: r.ok, cuerpo }
  } finally {
    clearTimeout(plazo)
  }
}

/** Código de error de Postgres/PostgREST que viene en el cuerpo de la respuesta. */
function codigoError(cuerpo: unknown): string {
  return cuerpo && typeof cuerpo === 'object' && 'code' in cuerpo
    ? String((cuerpo as { code: unknown }).code)
    : ''
}

/**
 * Errores que significan "este dato nunca va a ser aceptado": no tiene sentido
 * reintentar. (Restricción CHECK, valor nulo, formato inválido, texto largo.)
 */
const RECHAZOS_DEFINITIVOS = new Set(['23514', '23502', '22P02', '22001'])

async function descargarTop(): Promise<RankingEntry[]> {
  const r = await api(
    `ranking?select=id,nombre,apellido,aciertos,total,tiempo_ms,fecha` +
      `&order=aciertos.desc,tiempo_ms.asc,fecha.asc&limit=${RANKING_MAX}`,
  )
  if (!r.ok || !Array.isArray(r.cuerpo)) {
    throw new Error(`Error ${r.status} al leer el ranking`)
  }
  return (r.cuerpo as FilaRemota[]).map(aEntrada).filter(esEntradaValida)
}

type ResultadoEnvio = 'guardada' | 'rechazada' | 'reintentar'

/** Envía una partida y clasifica la respuesta. */
async function enviar(e: RankingEntry): Promise<ResultadoEnvio> {
  let r: Respuesta
  try {
    r = await api('ranking', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        id: e.id,
        nombre: e.nombre,
        apellido: e.apellido,
        aciertos: e.aciertos,
        total: e.total,
        tiempo_ms: Math.round(e.tiempoMs),
        // Momento en que terminó la partida (la fecha oficial la pone el servidor).
        jugada_en: e.fecha,
      }),
    })
  } catch {
    return 'reintentar' // Sin conexión o sin respuesta a tiempo.
  }
  if (r.ok) {
    return 'guardada'
  }
  const codigo = codigoError(r.cuerpo)
  // Ya existía ese id: era un reintento de algo que sí se había guardado.
  if (r.status === 409 && codigo === '23505') {
    return 'guardada'
  }
  if (r.status === 400 && RECHAZOS_DEFINITIVOS.has(codigo)) {
    console.warn('El ranking rechazó una partida inválida', codigo, e)
    return 'rechazada'
  }
  // 429 (demasiadas partidas seguidas), 5xx u otros: se reintenta más tarde.
  return 'reintentar'
}

/**
 * Intenta enviar las partidas en cola. Una partida rechazada no frena a las
 * demás; un problema de conexión sí (se reintenta en el próximo ciclo).
 */
async function enviarPendientes(): Promise<void> {
  for (const pendiente of leerPendientes()) {
    const resultado = await enviar(pendiente)
    if (resultado === 'reintentar') {
      return
    }
    quitarDeCola(pendiente.id)
  }
}

/* ----------------------------------------------------------------- store */

export interface EstadoRanking {
  entradas: RankingEntry[]
  /** true mientras se carga por primera vez. */
  cargando: boolean
  /** Mensaje si no se pudo leer o enviar (se muestran los datos que haya). */
  error: string | null
  /** Partidas guardadas en este dispositivo que todavía no se pudieron enviar. */
  pendientes: number
}

let estado: EstadoRanking = {
  entradas: RANKING_ONLINE ? [] : parsearRanking(leer(STORAGE_KEY)),
  cargando: RANKING_ONLINE,
  error: null,
  pendientes: RANKING_ONLINE ? leerPendientes().length : 0,
}
/** Último top descargado de la base (sin las pendientes). */
let remoto: RankingEntry[] = []
/** Si la última lectura del ranking funcionó (para saber si el puesto es confiable). */
let ultimaLecturaOk = !RANKING_ONLINE
const listeners = new Set<() => void>()
let intervalo: number | undefined
let reintentos: number | undefined

function actualizar(cambios: Partial<EstadoRanking>) {
  estado = { ...estado, ...cambios }
  listeners.forEach((listener) => listener())
}

/** Estado actual (referencia estable mientras no cambie, apto para useSyncExternalStore). */
export function obtenerEstadoRanking(): EstadoRanking {
  return estado
}

/** Envía la cola y lee el top. Debe correr dentro de enExclusion. */
async function refrescarSinBloqueo(): Promise<void> {
  if (!RANKING_ONLINE) {
    actualizar({ entradas: parsearRanking(leer(STORAGE_KEY)) })
    return
  }
  await enviarPendientes()
  const pendientes = leerPendientes()
  let lecturaOk = true
  try {
    remoto = await descargarTop()
  } catch {
    lecturaOk = false
  }
  ultimaLecturaOk = lecturaOk
  const error = !lecturaOk
    ? 'No se pudo conectar con el ranking. Se reintenta automáticamente.'
    : pendientes.length
      ? 'Hay partidas de este dispositivo sin enviar. Se reintenta automáticamente.'
      : null
  actualizar({
    entradas: unirRankings(remoto, pendientes),
    cargando: false,
    error,
    pendientes: pendientes.length,
  })
  programarReintentos()
}

/** Vuelve a leer el ranking (de la base o del navegador). */
export function refrescarRanking(): Promise<void> {
  return enExclusion(refrescarSinBloqueo)
}

/**
 * Mientras haya partidas en cola, se reintenta solo cada cierto tiempo y
 * apenas vuelve la conexión, aunque nadie esté mirando el ranking.
 */
function programarReintentos() {
  if (!RANKING_ONLINE || typeof window === 'undefined') {
    return
  }
  const hayPendientes = leerPendientes().length > 0
  if (hayPendientes && reintentos === undefined) {
    reintentos = window.setInterval(() => void refrescarRanking(), REINTENTO_MS)
  } else if (!hayPendientes && reintentos !== undefined) {
    window.clearInterval(reintentos)
    reintentos = undefined
  }
}

if (RANKING_ONLINE && typeof window !== 'undefined') {
  window.addEventListener('online', () => void refrescarRanking())
  if (leerPendientes().length) {
    // Quedaron partidas de una sesión anterior: se intentan enviar al abrir.
    void refrescarRanking()
  }
}

export function suscribirRanking(listener: () => void): () => void {
  listeners.add(listener)
  if (listeners.size === 1) {
    void refrescarRanking()
    if (RANKING_ONLINE) {
      intervalo = window.setInterval(() => void refrescarRanking(), REFRESCO_MS)
    }
  }
  // Si otra pestaña modifica el ranking o la cola, se refresca.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === PENDIENTES_KEY) {
      void refrescarRanking()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
    if (listeners.size === 0) {
      window.clearInterval(intervalo)
      intervalo = undefined
    }
  }
}

function generarId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  // UUID v4 de respaldo (la base exige formato uuid).
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/**
 * Resultado de registrar una partida:
 * - guardada:  quedó en el ranking (servidor, o navegador en modo local).
 * - pendiente: no hubo conexión; quedó en cola en este dispositivo y se envía sola.
 * - error:     no se pudo guardar en ningún lado (o el servidor la rechazó).
 */
export interface ResultadoRegistro {
  id: string
  estado: 'guardada' | 'pendiente' | 'error'
  /** Puesto en el top (provisional si está pendiente); null si no entró o no se sabe. */
  posicion: number | null
  /** false si no se pudo leer el ranking para calcular el puesto. */
  posicionConocida: boolean
}

/**
 * Guarda una partida terminada. Con Supabase, la partida entra primero a la
 * cola local, así no se pierde aunque no haya conexión en ese momento.
 */
export function registrarPartida(
  datos: Omit<RankingEntry, 'id' | 'fecha'> & { id?: string },
): Promise<ResultadoRegistro> {
  // Con un id estable (el de la partida), reintentar nunca duplica: la base
  // responde "ya existe" y se toma como guardada.
  const entrada: RankingEntry = {
    ...datos,
    id: datos.id ?? generarId(),
    fecha: new Date().toISOString(),
  }

  if (!RANKING_ONLINE) {
    // Se relee el storage por si otra pestaña guardó partidas.
    const { ranking, posicion } = insertarEnRanking(parsearRanking(leer(STORAGE_KEY)), entrada)
    const ok = escribir(STORAGE_KEY, ranking)
    actualizar({ entradas: ranking })
    return Promise.resolve({
      id: entrada.id,
      estado: ok ? 'guardada' : 'error',
      posicion,
      posicionConocida: true,
    })
  }

  return enExclusion(async () => {
    const persistida = guardarPendientes([...leerPendientes(), entrada])
    const envio = await enviar(entrada)
    if (envio !== 'reintentar') {
      quitarDeCola(entrada.id)
    }
    await refrescarSinBloqueo()
    const index = estado.entradas.findIndex((e) => e.id === entrada.id)
    const estadoFinal: ResultadoRegistro['estado'] =
      envio === 'guardada' ? 'guardada' : envio === 'rechazada' || !persistida ? 'error' : 'pendiente'
    return {
      id: entrada.id,
      estado: estadoFinal,
      posicion: index >= 0 ? index + 1 : null,
      posicionConocida: index >= 0 || ultimaLecturaOk,
    }
  })
}

/* ----------------------------------------------------------- administración */

export type ResultadoAdmin = 'ok' | 'incorrecto' | 'bloqueado' | 'sin_pin' | 'sin_conexion'

export const MENSAJES_ADMIN: Record<Exclude<ResultadoAdmin, 'ok'>, string> = {
  incorrecto: 'PIN incorrecto.',
  bloqueado: 'Demasiados intentos fallidos. Esperá unos minutos.',
  sin_pin: 'El PIN de administración no está configurado.',
  sin_conexion: 'No se pudo conectar con el servidor. Probá de nuevo.',
}

const RESULTADOS_VALIDOS = new Set<string>(['ok', 'incorrecto', 'bloqueado', 'sin_pin'])

async function rpc(funcion: string, params: Record<string, unknown>): Promise<ResultadoAdmin> {
  try {
    const r = await api(`rpc/${funcion}`, { method: 'POST', body: JSON.stringify(params) })
    const valor = String(r.cuerpo)
    return r.ok && RESULTADOS_VALIDOS.has(valor) ? (valor as ResultadoAdmin) : 'sin_conexion'
  } catch {
    return 'sin_conexion'
  }
}

/** Comprueba el PIN del administrador. */
export async function verificarPin(pin: string): Promise<ResultadoAdmin> {
  if (!RANKING_ONLINE) {
    if (!PIN_LOCAL) {
      return 'sin_pin'
    }
    return pin.trim() === PIN_LOCAL ? 'ok' : 'incorrecto'
  }
  return rpc('ranking_admin_verificar', { p_pin: pin.trim() })
}

/** Quita una partida del ranking (uso del administrador). */
export function eliminarEntrada(id: string, pin: string): Promise<ResultadoAdmin> {
  if (!RANKING_ONLINE) {
    const ranking = quitarEntrada(parsearRanking(leer(STORAGE_KEY)), id)
    escribir(STORAGE_KEY, ranking)
    actualizar({ entradas: ranking })
    return Promise.resolve('ok')
  }
  return enExclusion(async () => {
    const resultado = await rpc('ranking_admin_borrar', { p_pin: pin.trim(), p_id: id })
    // Solo si el servidor confirmó: también se saca de la cola local (si no se había enviado).
    if (resultado === 'ok') {
      quitarDeCola(id)
    }
    await refrescarSinBloqueo()
    return resultado
  })
}

/** Borra todo el ranking (uso del administrador). */
export function reiniciarRanking(pin: string): Promise<ResultadoAdmin> {
  if (!RANKING_ONLINE) {
    escribir(STORAGE_KEY, [])
    actualizar({ entradas: [] })
    return Promise.resolve('ok')
  }
  return enExclusion(async () => {
    const resultado = await rpc('ranking_admin_reiniciar', { p_pin: pin.trim() })
    // Solo si el servidor confirmó. Las partidas que otros dispositivos tengan en
    // cola de antes del reinicio las rechaza la base (jugadas antes del reinicio).
    if (resultado === 'ok') {
      guardarPendientes([])
    }
    await refrescarSinBloqueo()
    return resultado
  })
}

/** true si el admin puede entrar (hay PIN local o se valida en la base). */
export const ADMIN_DISPONIBLE = RANKING_ONLINE || Boolean(PIN_LOCAL)
