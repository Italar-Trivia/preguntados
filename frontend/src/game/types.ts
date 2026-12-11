export interface Category {
  id: number
  name: string
  color: string
  questionCount: number
}

export interface Option {
  id: number
  label: string
}

/** Ronda en juego: la pregunta se muestra sin indicar cuál es la correcta. */
export interface Round {
  roundId: string
  roundNumber: number
  totalRounds: number
  category: Category
  /** true si es una pregunta bonus (no sale de la ruleta). */
  bonus?: boolean
  question: {
    id: number
    prompt: string
    /** Imagen opcional (ruta dentro de /public), por ejemplo una bandera. */
    image?: string
    /** Texto alternativo de la imagen (no debe revelar la respuesta). */
    imageAlt?: string
    options: Option[]
  }
  expiresAt: string
}

export interface AnswerResult {
  roundId: string
  correct: boolean
  timedOut: boolean
  selectedOptionId: number | null
  correctOptionId: number
  correctOptionLabel: string
  fact: string
  correctAnswers: number
  roundsPlayed: number
  totalRounds: number
  lastRound: boolean
}

export interface GameResult {
  correctAnswers: number
  totalRounds: number
  /** Tiempo total usado para responder (ms). Sirve para desempatar en el ranking. */
  totalMs: number
}
