/**
 * Partida en curso guardada en el navegador (localStorage), una por jugador,
 * para poder volver al menú (o recargar) y retomarla donde quedó.
 */
import type { SessionSnapshot } from './engine'

const STORAGE_KEY = 'preguntados:partidas'

type Guardadas = Record<string, SessionSnapshot>

/** Clave del jugador: nombre y apellido sin distinguir mayúsculas. */
export function claveJugador(nombre: string, apellido: string): string {
  return `${nombre}|${apellido}`.toLocaleLowerCase('es-AR')
}

function leerTodas(): Guardadas {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const data: unknown = raw ? JSON.parse(raw) : null
    return data && typeof data === 'object' && !Array.isArray(data) ? (data as Guardadas) : {}
  } catch {
    return {}
  }
}

function escribirTodas(guardadas: Guardadas) {
  try {
    if (Object.keys(guardadas).length) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(guardadas))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Sin storage la partida solo se conserva mientras la pestaña esté abierta.
  }
}

export function cargarPartida(clave: string): unknown {
  return leerTodas()[clave] ?? null
}

export function guardarPartida(clave: string, snapshot: SessionSnapshot) {
  escribirTodas({ ...leerTodas(), [clave]: snapshot })
}

export function borrarPartida(clave: string) {
  const guardadas = leerTodas()
  if (clave in guardadas) {
    delete guardadas[clave]
    escribirTodas(guardadas)
  }
}
