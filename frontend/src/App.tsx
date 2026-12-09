import { GameProvider } from './game/GameContext'
import { GameView } from './game/GameView'
import { SessionProvider, useSession } from './session/SessionContext'

/** Monta el juego del jugador actual: al cambiar de usuario se reinicia y carga su partida. */
function GameForUser() {
  const { usuario } = useSession()
  const key = usuario ? `${usuario.nombre}|${usuario.apellido}|${usuario.ingreso}` : 'anon'
  return (
    <GameProvider key={key} usuario={usuario}>
      <GameView />
    </GameProvider>
  )
}

export default function App() {
  return (
    <SessionProvider>
      <GameForUser />
    </SessionProvider>
  )
}
