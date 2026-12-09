import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { limpiarTexto } from './texto'

/** Usuario que inició sesión (solo nombre y apellido, sin contraseña). */
export interface Usuario {
  nombre: string
  apellido: string
  /** Fecha ISO en la que se registró el ingreso. */
  ingreso: string
}

interface SessionContextValue {
  usuario: Usuario | null
  iniciarSesion: (nombre: string, apellido: string) => void
  cerrarSesion: () => void
}

const STORAGE_KEY = 'preguntados:usuario'

const SessionContext = createContext<SessionContextValue | null>(null)

/** Lee el usuario guardado; si el dato está corrupto o no hay storage, devuelve null. */
function leerUsuario(): Usuario | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return null
    }
    const data = JSON.parse(raw) as Partial<Usuario>
    if (typeof data.nombre === 'string' && typeof data.apellido === 'string') {
      return {
        nombre: data.nombre,
        apellido: data.apellido,
        ingreso: typeof data.ingreso === 'string' ? data.ingreso : new Date().toISOString(),
      }
    }
  } catch {
    // Storage bloqueado o JSON inválido: se pide login de nuevo.
  }
  return null
}

function guardarUsuario(usuario: Usuario | null) {
  try {
    if (usuario) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(usuario))
    } else {
      window.localStorage.removeItem(STORAGE_KEY)
    }
  } catch {
    // Sin storage la sesión dura solo mientras la pestaña esté abierta.
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(leerUsuario)

  const iniciarSesion = useCallback((nombre: string, apellido: string) => {
    const nuevo: Usuario = {
      nombre: limpiarTexto(nombre),
      apellido: limpiarTexto(apellido),
      ingreso: new Date().toISOString(),
    }
    guardarUsuario(nuevo)
    setUsuario(nuevo)
  }, [])

  const cerrarSesion = useCallback(() => {
    guardarUsuario(null)
    setUsuario(null)
  }, [])

  const value = useMemo(
    () => ({ usuario, iniciarSesion, cerrarSesion }),
    [usuario, iniciarSesion, cerrarSesion],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

// oxlint-disable-next-line react/only-export-components
export function useSession(): SessionContextValue {
  const context = useContext(SessionContext)
  if (!context) {
    throw new Error('useSession debe usarse dentro de SessionProvider')
  }
  return context
}
