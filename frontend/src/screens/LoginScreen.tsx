import { useState, type FormEvent } from 'react'
import { Button } from '../components/Button'
import { useSession } from '../session/SessionContext'
import { limpiarTexto } from '../session/texto'

// Letras (con acentos y ñ), espacios, apóstrofo y guion. Entre 2 y 40 caracteres.
const PATRON_NOMBRE = /^[\p{L}][\p{L}' -]{1,39}$/u

function validar(valor: string, campo: string): string | null {
  const limpio = limpiarTexto(valor)
  if (!limpio) {
    return `Ingresá tu ${campo}.`
  }
  if (!PATRON_NOMBRE.test(limpio)) {
    return `El ${campo} debe tener entre 2 y 40 letras.`
  }
  return null
}

export function LoginScreen() {
  const { iniciarSesion } = useSession()
  const [nombre, setNombre] = useState('')
  const [apellido, setApellido] = useState('')
  const [errores, setErrores] = useState<{ nombre?: string; apellido?: string }>({})

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errorNombre = validar(nombre, 'nombre')
    const errorApellido = validar(apellido, 'apellido')
    if (errorNombre || errorApellido) {
      setErrores({ nombre: errorNombre ?? undefined, apellido: errorApellido ?? undefined })
      return
    }
    iniciarSesion(nombre, apellido)
  }

  return (
    <section className="screen flex w-full flex-col items-center">
      <form
        onSubmit={onSubmit}
        noValidate
        className="panel flex w-full max-w-md flex-col gap-5 p-6 sm:p-8"
      >
        <div className="text-center">
          <p className="eyebrow">Bienvenido</p>
          <h1 className="mt-2 text-[clamp(2rem,6vw,2.8rem)] leading-[0.9]">¿Quién juega?</h1>
          <p className="lead mt-3">Ingresá tu nombre y apellido para empezar.</p>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-chalk">Nombre</span>
          <input
            className="login-input"
            name="nombre"
            autoComplete="given-name"
            autoFocus
            maxLength={40}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            aria-invalid={Boolean(errores.nombre)}
            aria-describedby={errores.nombre ? 'error-nombre' : undefined}
          />
          {errores.nombre ? (
            <span id="error-nombre" className="text-sm text-bad">
              {errores.nombre}
            </span>
          ) : null}
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-chalk">Apellido</span>
          <input
            className="login-input"
            name="apellido"
            autoComplete="family-name"
            maxLength={40}
            value={apellido}
            onChange={(e) => setApellido(e.target.value)}
            aria-invalid={Boolean(errores.apellido)}
            aria-describedby={errores.apellido ? 'error-apellido' : undefined}
          />
          {errores.apellido ? (
            <span id="error-apellido" className="text-sm text-bad">
              {errores.apellido}
            </span>
          ) : null}
        </label>

        <Button type="submit" size="lg" className="mt-1 w-full">
          Ingresar
        </Button>
      </form>
    </section>
  )
}
