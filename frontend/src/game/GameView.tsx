import { AppShell } from '../components/AppShell'
import { HeaderActions } from '../components/HeaderActions'
import { useWakeLock } from '../lib/useWakeLock'
import { AdminScreen } from '../screens/AdminScreen'
import { HomeScreen } from '../screens/HomeScreen'
import { LoginScreen } from '../screens/LoginScreen'
import { QuestionScreen } from '../screens/QuestionScreen'
import { RankingScreen } from '../screens/RankingScreen'
import { ResultScreen } from '../screens/ResultScreen'
import { WheelScreen } from '../screens/WheelScreen'
import { useSession } from '../session/SessionContext'
import { useGame } from './GameContext'

export function GameView() {
  const { phase, round, result, goHome } = useGame()
  const { usuario } = useSession()
  useWakeLock()

  // Sin sesión iniciada se muestra solo el login.
  if (!usuario) {
    return (
      <AppShell>
        <LoginScreen />
      </AppShell>
    )
  }

  let content = <HomeScreen />

  if (phase === 'wheel') {
    content = <WheelScreen />
  } else if (phase === 'question' && round) {
    content = <QuestionScreen key={round.roundId} />
  } else if (phase === 'result' && result) {
    content = <ResultScreen />
  } else if (phase === 'ranking') {
    content = <RankingScreen />
  } else if (phase === 'admin') {
    content = <AdminScreen />
  }

  return (
    <AppShell actions={<HeaderActions />} onHome={goHome}>
      {content}
    </AppShell>
  )
}
