/**
 * Ranking de las mejores partidas, guardado en el navegador (localStorage).
 * Orden: más aciertos primero; a igual aciertos, menos tiempo total;
 * a igual tiempo, la partida más antigua conserva el lugar.
 */

export const RANKING_MAX = 50
const STORAGE_KEY = 'preguntados:ranking'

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
  const ordenado = [...ranking, entrada].sort(compararEntradas).slice(0, max)
  const index = ordenado.findIndex((e) => e.id === entrada.id)
  return { ranking: ordenado, posicion: index >= 0 ? index + 1 : null }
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
  if (!raw) {
    return []
  }
  try {
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) {
      return []
    }
    return data.filter(esEntradaValida).sort(compararEntradas).slice(0, RANKING_MAX)
  } catch {
    return []
  }
}

/* ---------------------------------------------------------- almacenamiento */

const EMPTY: RankingEntry[] = []
let cache: RankingEntry[] | null = null
const listeners = new Set<() => void>()

function leerStorage(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

/** Ranking actual (referencia estable mientras no cambie, apto para useSyncExternalStore). */
export function obtenerRanking(): RankingEntry[] {
  if (cache === null) {
    cache = parsearRanking(leerStorage())
  }
  return cache.length ? cache : EMPTY
}

export function suscribirRanking(listener: () => void): () => void {
  listeners.add(listener)
  // Si otra pestaña modifica el ranking, se refresca.
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function generarId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

/** Persiste el ranking y avisa a los suscriptores. */
function persistir(ranking: RankingEntry[]) {
  cache = ranking
  try {
    if (ranking.length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ranking))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Sin storage el ranking vive solo mientras la pestaña esté abierta.
  }
  listeners.forEach((listener) => listener())
}

/** Guarda una partida terminada y devuelve la posición obtenida (o null). */
export function registrarPartida(datos: Omit<RankingEntry, 'id' | 'fecha'>): number | null {
  // Se relee el storage por si otra pestaña guardó partidas.
  const actual = parsearRanking(leerStorage())
  const entrada: RankingEntry = { ...datos, id: generarId(), fecha: new Date().toISOString() }
  const { ranking, posicion } = insertarEnRanking(actual, entrada)
  persistir(ranking)
  return posicion
}

/** Quita una partida del ranking (uso del administrador). */
export function eliminarEntrada(id: string) {
  persistir(quitarEntrada(parsearRanking(leerStorage()), id))
}

/** Borra todo el ranking (uso del administrador). */
export function reiniciarRanking() {
  persistir([])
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
