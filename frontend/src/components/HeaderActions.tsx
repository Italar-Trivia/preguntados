import { useSyncExternalStore } from 'react'
import { LogOut, Trophy, UserRound, Volume2, VolumeX } from 'lucide-react'
import { useGame } from '../game/GameContext'
import { isMuted, playClick, setMuted, subscribeMuted, unlockAudio } from '../lib/sound'
import { useSession } from '../session/SessionContext'

/** Botones de arriba a la derecha: usuario, ranking, sonido y cerrar sesión. */
export function HeaderActions() {
  const { phase, showRanking } = useGame()
  const { usuario, cerrarSesion } = useSession()
  const muted = useSyncExternalStore(subscribeMuted, isMuted, isMuted)
  // Durante una ronda no se abre el ranking; para salir está el logo (la partida queda guardada).
  const rankingDisabled = phase === 'wheel' || phase === 'question'

  const openRanking = () => {
    unlockAudio()
    playClick()
    showRanking()
  }

  const toggleSound = () => {
    unlockAudio()
    setMuted(!muted)
    if (muted) {
      playClick()
    }
  }

  const logout = () => {
    playClick()
    // La partida en curso queda guardada para cuando vuelva a ingresar.
    cerrarSesion()
  }

  const nombreCompleto = usuario ? `${usuario.nombre} ${usuario.apellido}` : ''

  return (
    // En pantallas angostas los botones bajan a una segunda línea, alineados a la derecha.
    <div className="ml-auto flex min-w-0 items-center gap-2">
      {usuario ? (
        <span className="user-chip" title={`Jugando como ${nombreCompleto}`}>
          <UserRound className="size-4 shrink-0 text-led" aria-hidden="true" />
          <span className="sr-only">Jugando como </span>
          <span className="truncate">{nombreCompleto}</span>
        </span>
      ) : null}
      <button
        type="button"
        className="icon-btn disabled:cursor-not-allowed disabled:opacity-35"
        onClick={openRanking}
        disabled={rankingDisabled}
        aria-label="Ver ranking"
        title={rankingDisabled ? 'Volvé al menú para ver el ranking' : 'Ver ranking'}
      >
        <Trophy className="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-btn"
        onClick={toggleSound}
        aria-label={muted ? 'Activar sonido' : 'Silenciar'}
        aria-pressed={muted}
        title={muted ? 'Activar sonido' : 'Silenciar'}
      >
        {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
      </button>
      {usuario ? (
        <button
          type="button"
          className="icon-btn"
          onClick={logout}
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >
          <LogOut className="size-5" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  )
}
