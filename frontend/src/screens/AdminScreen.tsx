import { useEffect, useState, useSyncExternalStore, type FormEvent } from 'react'
import { ArrowLeft, Lock, LogOut, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '../components/Button'
import { useGame } from '../game/GameContext'
import {
  ADMIN_DISPONIBLE,
  eliminarEntrada,
  formatearTiempo,
  MENSAJES_ADMIN,
  obtenerEstadoRanking,
  RANKING_ONLINE,
  reiniciarRanking,
  suscribirRanking,
  verificarPin,
  type ResultadoAdmin,
} from '../ranking/ranking'

/** Intentos fallidos permitidos (en esta pantalla) antes de bloquear el formulario un rato. */
const MAX_INTENTOS = 5
const BLOQUEO_MS = 30_000

const fechaHora = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

function PinForm({ onOk }: { onOk: (pin: string) => void }) {
  const { showRanking } = useGame()
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fallos, setFallos] = useState(0)
  const [bloqueadoHasta, setBloqueadoHasta] = useState(0)
  const [ahora, setAhora] = useState(() => Date.now())
  const [verificando, setVerificando] = useState(false)

  const bloqueado = bloqueadoHasta > ahora

  // Refresca la cuenta regresiva mientras el formulario está bloqueado.
  useEffect(() => {
    if (!bloqueado) {
      return
    }
    const id = window.setInterval(() => setAhora(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [bloqueado])

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (bloqueado || verificando) {
      return
    }
    setVerificando(true)
    const resultado = await verificarPin(pin)
    setVerificando(false)

    if (resultado === 'ok') {
      onOk(pin.trim())
      return
    }
    setPin('')
    if (resultado !== 'incorrecto') {
      setError(MENSAJES_ADMIN[resultado])
      return
    }
    const nuevosFallos = fallos + 1
    if (nuevosFallos >= MAX_INTENTOS) {
      setBloqueadoHasta(Date.now() + BLOQUEO_MS)
      setAhora(Date.now())
      setFallos(0)
      setError('Demasiados intentos. Esperá 30 segundos.')
    } else {
      setFallos(nuevosFallos)
      setError(`PIN incorrecto. Te quedan ${MAX_INTENTOS - nuevosFallos} intentos.`)
    }
  }

  if (!ADMIN_DISPONIBLE) {
    return (
      <div className="panel flex w-full max-w-md flex-col items-center gap-4 p-6 text-center sm:p-8">
        <Lock className="size-10 text-muted" aria-hidden="true" />
        <p className="text-chalk">El panel de administración no está configurado.</p>
        <p className="text-sm text-muted">
          Definí <code className="text-led">VITE_ADMIN_PIN</code> en{' '}
          <code className="text-led">frontend/.env.local</code> y reiniciá el servidor.
        </p>
        <Button variant="secondary" onClick={showRanking}>
          <ArrowLeft className="size-5" aria-hidden="true" />
          Volver
        </Button>
      </div>
    )
  }

  const segundos = Math.ceil((bloqueadoHasta - ahora) / 1000)

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="panel flex w-full max-w-sm flex-col gap-4 p-6 sm:p-8"
    >
      <div className="text-center">
        <Lock className="mx-auto size-9 text-led" aria-hidden="true" />
        <h1 className="mt-2 text-[clamp(1.8rem,5vw,2.4rem)] leading-none">Administración</h1>
        <p className="mt-2 text-sm text-muted">Ingresá el PIN para gestionar el ranking.</p>
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold text-chalk">PIN</span>
        <input
          className="login-input text-center tracking-[0.4em]"
          type="password"
          name="pin"
          inputMode="numeric"
          autoComplete="off"
          autoFocus
          value={pin}
          disabled={bloqueado || verificando}
          onChange={(e) => setPin(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'error-pin' : undefined}
        />
      </label>

      {error ? (
        <p id="error-pin" className="text-center text-sm text-bad" role="alert">
          {bloqueado ? `Demasiados intentos. Esperá ${segundos} s.` : error}
        </p>
      ) : null}

      <Button type="submit" size="md" disabled={bloqueado || verificando || !pin}>
        {verificando ? 'Verificando…' : 'Entrar'}
      </Button>
      <Button variant="ghost" size="md" onClick={showRanking}>
        <ArrowLeft className="size-5" aria-hidden="true" />
        Volver al ranking
      </Button>
    </form>
  )
}

function PanelAdmin({ pin, onSalir }: { pin: string; onSalir: () => void }) {
  const { entradas: ranking, cargando } = useSyncExternalStore(
    suscribirRanking,
    obtenerEstadoRanking,
    obtenerEstadoRanking,
  )
  // Confirmación en dos pasos: id de la fila a borrar, o 'todo'.
  const [confirmando, setConfirmando] = useState<string | null>(null)
  const [trabajando, setTrabajando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const ejecutar = async (accion: () => Promise<ResultadoAdmin>) => {
    setTrabajando(true)
    setError(null)
    const resultado = await accion()
    setTrabajando(false)
    setConfirmando(null)
    if (resultado !== 'ok') {
      setError(MENSAJES_ADMIN[resultado])
    }
  }

  return (
    <section className="screen flex w-full max-w-3xl flex-col items-center gap-4">
      <div className="text-center">
        <p className="eyebrow flex items-center justify-center gap-1.5">
          <ShieldCheck className="size-4" aria-hidden="true" /> Modo administrador
        </p>
        <h1 className="mt-1 text-[clamp(2rem,6vw,3.2rem)] leading-none">Gestionar ranking</h1>
        <p className="mt-2 text-sm text-muted">
          {cargando
            ? 'Cargando…'
            : `${ranking.length} ${ranking.length === 1 ? 'partida' : 'partidas'} en el top`}
          {RANKING_ONLINE ? ' · ranking compartido online' : ' · ranking local de este navegador'}
        </p>
      </div>

      {error ? (
        <p className="text-center text-sm text-bad" role="alert">
          {error}
        </p>
      ) : null}

      <div className="panel w-full overflow-hidden">
        {ranking.length === 0 ? (
          <p className="p-8 text-center text-muted">
            {cargando ? 'Cargando ranking…' : 'El ranking está vacío.'}
          </p>
        ) : (
          <div className="max-h-[55vh] overflow-y-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="sticky top-0 bg-night/95 text-xs uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th scope="col" className="px-3 py-3 text-center">#</th>
                  <th scope="col" className="px-3 py-3">Jugador</th>
                  <th scope="col" className="px-3 py-3 text-right">Correctas</th>
                  <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell">Tiempo</th>
                  <th scope="col" className="hidden px-3 py-3 text-right md:table-cell">Fecha</th>
                  <th scope="col" className="px-3 py-3 text-right">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((entrada, index) => {
                  const nombre = `${entrada.nombre} ${entrada.apellido}`
                  const pidiendo = confirmando === entrada.id
                  return (
                    <tr key={entrada.id} className="border-t border-line">
                      <td className="px-3 py-2 text-center font-bold text-muted">{index + 1}</td>
                      <td className="px-3 py-2 font-semibold text-chalk">{nombre}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-ok">
                        {entrada.aciertos}
                        <span className="text-muted">/{entrada.total}</span>
                      </td>
                      <td className="hidden px-3 py-2 text-right tabular-nums text-muted sm:table-cell">
                        {formatearTiempo(entrada.tiempoMs)}
                      </td>
                      <td className="hidden px-3 py-2 text-right tabular-nums text-muted md:table-cell">
                        {fechaHora.format(new Date(entrada.fecha))}
                      </td>
                      <td className="px-3 py-2 text-right">
                        {pidiendo ? (
                          <span className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={trabajando}
                              className="rounded-lg bg-bad px-2.5 py-1.5 text-xs font-bold uppercase text-white disabled:opacity-60"
                              onClick={() => void ejecutar(() => eliminarEntrada(entrada.id, pin))}
                            >
                              {trabajando ? 'Borrando…' : 'Borrar'}
                            </button>
                            <button
                              type="button"
                              className="rounded-lg px-2 py-1.5 text-xs font-bold uppercase text-muted hover:text-chalk"
                              onClick={() => setConfirmando(null)}
                            >
                              Cancelar
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="icon-btn size-9 hover:border-bad hover:text-bad"
                            onClick={() => setConfirmando(entrada.id)}
                            aria-label={`Borrar la partida de ${nombre}`}
                            title="Borrar esta partida"
                          >
                            <Trash2 className="size-4" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        {confirmando === 'todo' ? (
          <div
            className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-bad/50 bg-bad/10 p-3"
            role="alert"
          >
            <span className="text-sm font-semibold text-chalk">
              ¿Borrar TODO el ranking? No se puede deshacer.
            </span>
            <button
              type="button"
              disabled={trabajando}
              className="rounded-lg bg-bad px-3 py-2 text-sm font-bold uppercase text-white disabled:opacity-60"
              onClick={() => void ejecutar(() => reiniciarRanking(pin))}
            >
              {trabajando ? 'Borrando…' : 'Sí, borrar todo'}
            </button>
            <button
              type="button"
              className="rounded-lg px-3 py-2 text-sm font-bold uppercase text-muted hover:text-chalk"
              onClick={() => setConfirmando(null)}
            >
              Cancelar
            </button>
          </div>
        ) : (
          <Button
            variant="secondary"
            size="md"
            disabled={ranking.length === 0}
            onClick={() => setConfirmando('todo')}
            className="border-bad/60! text-bad!"
          >
            <Trash2 className="size-5" aria-hidden="true" />
            Reiniciar ranking
          </Button>
        )}
        <Button variant="ghost" size="md" onClick={onSalir}>
          <LogOut className="size-5" aria-hidden="true" />
          Salir del admin
        </Button>
      </div>
    </section>
  )
}

export function AdminScreen() {
  const { showRanking } = useGame()
  // El acceso dura mientras se esté en esta pantalla; al salir hay que volver a poner el PIN.
  // Con Supabase, cada acción vuelve a validar el PIN en el servidor.
  const [pin, setPin] = useState<string | null>(null)

  if (pin === null) {
    return (
      <section className="screen flex w-full flex-col items-center">
        <PinForm onOk={setPin} />
      </section>
    )
  }

  return <PanelAdmin pin={pin} onSalir={showRanking} />
}
