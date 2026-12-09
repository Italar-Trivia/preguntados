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

function escribir(clave: string, lista: RankingEntry[]) {
  try {
    if (lista.length) {
      window.localStorage.setItem(clave, JSON.stringify(lista))
    } else {
      window.localStorage.removeItem(clave)
    }
  } catch {
    // Sin storage los datos viven solo mientras la pestaña esté abierta.
  }
}

const leerPendientes = () => parsearLista(leer(PENDIENTES_KEY))

/* -------------------------------------------------------------- Supabase */

const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL ?? '').trim().replace(/\/+$/, '')
const SUPABASE_KEY = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()
/** PIN solo para el modo local; con Supabase se valida en la base. */
const PIN_LOCAL = (import.meta.env.VITE_ADMIN_PIN ?? '').trim()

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

async function api(ruta: string, init: RequestInit = {}): Promise<Response> {
  const respuesta = await fetch(`${SUPABASE_URL}/rest/v1/${ruta}`, {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })
  return respuesta
}

async function descargarTop(): Promise<RankingEntry[]> {
  const r = await api(
    `ranking?select=id,nombre,apellido,aciertos,total,tiempo_ms,fecha` +
      `&order=aciertos.desc,tiempo_ms.asc,fecha.asc&limit=${RANKING_MAX}`,
  )
  if (!r.ok) {
    throw new Error(`Error ${r.status} al leer el ranking`)
  }
  const filas = (await r.json()) as FilaRemota[]
  return filas.map(aEntrada).filter(esEntradaValida)
}

/** Envía una partida. Devuelve true si quedó guardada (o ya estaba). */
async function enviar(e: RankingEntry): Promise<boolean> {
  const r = await api('ranking', {
    method: 'POST',
    headers: { Prefer: 'return=minimal' },
    body: JSON.stringify({
      id: e.id,
      nombre: e.nombre,
      apellido: e.apellido,
      aciertos: e.aciertos,
      total: e.total,
      tiempo_ms: Math.round(e.tiempoMs),
    }),
  })
  // 409 = ya existía ese id (un reintento de algo que sí se había guardado).
  if (r.ok || r.status === 409) {
    return true
  }
  // 400 = la base rechazó el dato (inválido): no tiene sentido reintentarlo.
  if (r.status === 400) {
    console.warn('El ranking rechazó una partida inválida', e)
    return true
  }
  return false
}

/** Intenta enviar las partidas que quedaron en cola. */
async function enviarPendientes(): Promise<void> {
  for (const pendiente of leerPendientes()) {
    let ok = false
    try {
      ok = await enviar(pendiente)
    } catch {
      ok = false
    }
    if (!ok) {
      return // Sin conexión: se reintenta en el próximo refresco.
    }
    escribir(PENDIENTES_KEY, quitarEntrada(leerPendientes(), pendiente.id))
  }
}

/* ----------------------------------------------------------------- store */

export interface EstadoRanking {
  entradas: RankingEntry[]
  /** true mientras se carga por primera vez. */
  cargando: boolean
  /** Mensaje si no se pudo conectar (se muestran los datos que haya). */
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
const listeners = new Set<() => void>()
let intervalo: number | undefined

function actualizar(cambios: Partial<EstadoRanking>) {
  estado = { ...estado, ...cambios }
  listeners.forEach((listener) => listener())
}

/** Estado actual (referencia estable mientras no cambie, apto para useSyncExternalStore). */
export function obtenerEstadoRanking(): EstadoRanking {
  return estado
}

/** Vuelve a leer el ranking (de la base o del navegador). */
export async function refrescarRanking(): Promise<void> {
  if (!RANKING_ONLINE) {
    actualizar({ entradas: parsearRanking(leer(STORAGE_KEY)) })
    return
  }
  await enviarPendientes()
  const pendientes = leerPendientes()
  try {
    remoto = await descargarTop()
    actualizar({
      entradas: unirRankings(remoto, pendientes),
      cargando: false,
      error: null,
      pendientes: pendientes.length,
    })
  } catch {
    actualizar({
      entradas: unirRankings(remoto, pendientes),
      cargando: false,
      error: 'No se pudo conectar con el ranking. Se reintenta automáticamente.',
      pendientes: pendientes.length,
    })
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
  // En modo local, si otra pestaña modifica el ranking, se refresca.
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
 * Guarda una partida terminada y devuelve la posición obtenida (o null).
 * Con Supabase, la partida se guarda primero en la cola local, así nunca se
 * pierde aunque no haya conexión en ese momento.
 */
export async function registrarPartida(
  datos: Omit<RankingEntry, 'id' | 'fecha'>,
): Promise<number | null> {
  const entrada: RankingEntry = { ...datos, id: generarId(), fecha: new Date().toISOString() }

  if (!RANKING_ONLINE) {
    // Se relee el storage por si otra pestaña guardó partidas.
    const { ranking, posicion } = insertarEnRanking(parsearRanking(leer(STORAGE_KEY)), entrada)
    escribir(STORAGE_KEY, ranking)
    actualizar({ entradas: ranking })
    return posicion
  }

  escribir(PENDIENTES_KEY, [...leerPendientes(), entrada])
  await refrescarRanking()
  // Posición dentro del top que se ve (incluye la cola si no hubo conexión).
  const index = estado.entradas.findIndex((e) => e.id === entrada.id)
  return index >= 0 ? index + 1 : null
}

/* ----------------------------------------------------------- administración */

export type ResultadoAdmin = 'ok' | 'incorrecto' | 'bloqueado' | 'sin_pin' | 'sin_conexion'

export const MENSAJES_ADMIN: Record<Exclude<ResultadoAdmin, 'ok'>, string> = {
  incorrecto: 'PIN incorrecto.',
  bloqueado: 'Demasiados intentos fallidos. Esperá unos minutos.',
  sin_pin: 'El PIN de administración no está configurado.',
  sin_conexion: 'No se pudo conectar con el servidor. Probá de nuevo.',
}

async function rpc(funcion: string, params: Record<string, unknown>): Promise<ResultadoAdmin> {
  try {
    const r = await api(`rpc/${funcion}`, { method: 'POST', body: JSON.stringify(params) })
    if (!r.ok) {
      return 'sin_conexion'
    }
    const valor = (await r.json()) as string
    return valor in MENSAJES_ADMIN || valor === 'ok' ? (valor as ResultadoAdmin) : 'sin_conexion'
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
export async function eliminarEntrada(id: string, pin: string): Promise<ResultadoAdmin> {
  if (!RANKING_ONLINE) {
    const ranking = quitarEntrada(parsearRanking(leer(STORAGE_KEY)), id)
    escribir(STORAGE_KEY, ranking)
    actualizar({ entradas: ranking })
    return 'ok'
  }
  // También se quita de la cola local, por si todavía no se había enviado.
  escribir(PENDIENTES_KEY, quitarEntrada(leerPendientes(), id))
  const resultado = await rpc('ranking_admin_borrar', { p_pin: pin.trim(), p_id: id })
  await refrescarRanking()
  return resultado
}

/** Borra todo el ranking (uso del administrador). */
export async function reiniciarRanking(pin: string): Promise<ResultadoAdmin> {
  if (!RANKING_ONLINE) {
    escribir(STORAGE_KEY, [])
    actualizar({ entradas: [] })
    return 'ok'
  }
  escribir(PENDIENTES_KEY, [])
  const resultado = await rpc('ranking_admin_reiniciar', { p_pin: pin.trim() })
  await refrescarRanking()
  return resultado
}

/** true si el admin puede entrar (hay PIN local o se valida en la base). */
export const ADMIN_DISPONIBLE = RANKING_ONLINE || Boolean(PIN_LOCAL)
