import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { CATEGORIAS } from '../data/preguntas'
import { registrarPartida } from '../ranking/ranking'
import type { Usuario } from '../session/SessionContext'
import { GAME_RULES } from './config'
import {
  answerRound,
  buildCatalog,
  createSession,
  finishGame as finishSession,
  playableCategories,
  restoreSession,
  resumePhase,
  snapshotSession,
  spinRound,
  startQuestionTimer,
  type GameSession,
} from './engine'
import { borrarPartida, cargarPartida, claveJugador, guardarPartida } from './savedRun'
import type { AnswerResult, Category, GameResult, Round } from './types'

export type GamePhase = 'home' | 'wheel' | 'question' | 'result' | 'ranking' | 'admin'

/** Resumen de la partida guardada para mostrar en el inicio. */
export interface SavedProgress {
  answered: number
  correct: number
}

interface GameContextValue {
  phase: GamePhase
  categories: Category[]
  rules: typeof GAME_RULES
  round: Round | null
  answer: AnswerResult | null
  result: GameResult | null
  results: boolean[]
  error: string | null
  /** Puesto obtenido en el ranking por la última partida (null si no entró). */
  rankingPosition: number | null
  /** true mientras se guarda la partida en el ranking y se calcula el puesto. */
  rankingPending: boolean
  /** Partida en curso que se puede retomar (null si no hay). */
  savedProgress: SavedProgress | null
  /** Empieza una partida nueva o retoma la que quedó guardada. */
  startGame: () => void
  showRanking: () => void
  showAdmin: () => void
  spin: () => Round | null
  beginRound: (round: Round) => void
  answerQuestion: (optionId: number | null) => void
  finishGame: () => void
  goToWheel: () => void
  /** Vuelve al menú SIN descartar la partida en curso. */
  goHome: () => void
  clearError: () => void
}

const GameContext = createContext<GameContextValue | null>(null)

// El catálogo se arma una sola vez al cargar la app.
const CATALOG = buildCatalog(CATEGORIAS)
const CATEGORIES = playableCategories(CATALOG)

function messageOf(caught: unknown): string {
  return caught instanceof Error ? caught.message : 'Ocurrió un error inesperado.'
}

function progressOf(session: GameSession | null): SavedProgress | null {
  return session ? { answered: session.roundsPlayed, correct: session.correctAnswers } : null
}

interface GameProviderProps {
  /** Jugador actual. El provider se monta de nuevo (key) cuando cambia. */
  usuario: Usuario | null
  children: ReactNode
}

export function GameProvider({ usuario, children }: GameProviderProps) {
  const clave = usuario ? claveJugador(usuario.nombre, usuario.apellido) : null

  // Al montar se carga la partida guardada de este jugador (si hay).
  const [initialSession] = useState(() =>
    clave ? restoreSession(CATALOG, GAME_RULES, cargarPartida(clave)) : null,
  )
  const sessionRef = useRef<GameSession | null>(initialSession)

  const [phase, setPhase] = useState<GamePhase>('home')
  const [round, setRound] = useState<Round | null>(null)
  const [answer, setAnswer] = useState<AnswerResult | null>(null)
  const [result, setResult] = useState<GameResult | null>(null)
  const [results, setResults] = useState<boolean[]>(() => initialSession?.history ?? [])
  const [error, setError] = useState<string | null>(null)
  const [rankingPosition, setRankingPosition] = useState<number | null>(null)
  const [rankingPending, setRankingPending] = useState(false)
  /** Contador de partidas terminadas, para ignorar respuestas viejas del ranking. */
  const partidaRef = useRef(0)
  const [savedProgress, setSavedProgress] = useState<SavedProgress | null>(() =>
    progressOf(initialSession),
  )

  /** Guarda el estado actual de la partida en el navegador. */
  const persist = useCallback(() => {
    const session = sessionRef.current
    if (!clave || !session) {
      return
    }
    guardarPartida(clave, snapshotSession(session))
    setSavedProgress(progressOf(session))
  }, [clave])

  const clearError = useCallback(() => setError(null), [])

  const finishGame = useCallback(() => {
    const session = sessionRef.current
    if (!session) {
      return
    }
    const finalResult = finishSession(session)
    // Se descarta la sesión para que la partida no se registre dos veces.
    sessionRef.current = null
    if (clave) {
      borrarPartida(clave)
    }
    setSavedProgress(null)

    setRankingPosition(null)
    setResult(finalResult)
    if (usuario) {
      // El ranking puede estar en un servidor: la posición llega cuando responde.
      // (Si no hay conexión, la partida queda en cola y se envía después.)
      const partida = ++partidaRef.current
      setRankingPending(true)
      void registrarPartida({
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        aciertos: finalResult.correctAnswers,
        total: finalResult.totalRounds,
        tiempoMs: finalResult.totalMs,
      }).then((posicion) => {
        // Solo si el jugador no empezó otra partida mientras tanto.
        if (partidaRef.current === partida) {
          setRankingPosition(posicion)
          setRankingPending(false)
        }
      })
    }
    setPhase('result')
  }, [clave, usuario])

  const startGame = useCallback(() => {
    setAnswer(null)
    setResult(null)
    setError(null)
    setRankingPosition(null)
    // Descarta la posición de la partida anterior si todavía no había llegado.
    partidaRef.current++
    setRankingPending(false)

    const existing = sessionRef.current
    if (existing) {
      // Retoma la partida donde quedó.
      setResults([...existing.history])
      const next = resumePhase(existing)
      if (next === 'finished') {
        finishGame()
      } else if (next === 'question' && existing.current) {
        setRound(existing.current.round)
        setPhase('question')
      } else {
        setRound(null)
        setPhase('wheel')
      }
      return
    }

    try {
      sessionRef.current = createSession(CATALOG, GAME_RULES)
      setRound(null)
      setResults([])
      setPhase('wheel')
      persist()
    } catch (caught) {
      setError(messageOf(caught))
    }
  }, [finishGame, persist])

  const spin = useCallback((): Round | null => {
    const session = sessionRef.current
    if (!session) {
      return null
    }
    try {
      const next = spinRound(session)
      persist()
      return next
    } catch (caught) {
      setError(messageOf(caught))
      return null
    }
  }, [persist])

  const beginRound = useCallback(
    (nextRound: Round) => {
      const session = sessionRef.current
      // El reloj arranca recién ahora, cuando la pregunta aparece en pantalla.
      const timed = session ? startQuestionTimer(session) : null
      persist()
      setRound(timed && timed.roundId === nextRound.roundId ? timed : nextRound)
      setAnswer(null)
      setError(null)
      setPhase('question')
    },
    [persist],
  )

  const answerQuestion = useCallback(
    (optionId: number | null) => {
      const session = sessionRef.current
      // Si la ronda ya tiene respuesta, se ignoran clics extra.
      if (!session || !session.current || session.current.answered) {
        return
      }
      const response = answerRound(session, optionId)
      persist()
      setAnswer(response)
      setResults([...session.history])
    },
    [persist],
  )

  const showRanking = useCallback(() => {
    setError(null)
    setPhase('ranking')
  }, [])

  const showAdmin = useCallback(() => {
    setError(null)
    setPhase('admin')
  }, [])

  const goToWheel = useCallback(() => {
    setError(null)
    setPhase('wheel')
  }, [])

  const goHome = useCallback(() => {
    // La partida en curso queda guardada; solo se limpia lo de pantalla.
    setRound(null)
    setAnswer(null)
    setResult(null)
    setError(null)
    setRankingPosition(null)
    setPhase('home')
  }, [])

  const value = useMemo<GameContextValue>(
    () => ({
      phase,
      categories: CATEGORIES,
      rules: GAME_RULES,
      round,
      answer,
      result,
      results,
      error,
      rankingPosition,
      rankingPending,
      savedProgress,
      startGame,
      showRanking,
      showAdmin,
      spin,
      beginRound,
      answerQuestion,
      finishGame,
      goToWheel,
      goHome,
      clearError,
    }),
    [
      phase,
      round,
      answer,
      result,
      results,
      error,
      rankingPosition,
      rankingPending,
      savedProgress,
      startGame,
      showRanking,
      showAdmin,
      spin,
      beginRound,
      answerQuestion,
      finishGame,
      goToWheel,
      goHome,
      clearError,
    ],
  )

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

// El hook convive con el provider para mantener el contexto en un solo archivo.
// oxlint-disable-next-line react/only-export-components
export function useGame(): GameContextValue {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error('useGame debe usarse dentro de GameProvider')
  }
  return context
}
