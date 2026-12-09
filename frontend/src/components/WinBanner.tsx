import type { CSSProperties } from 'react'
import { Sparkle, Trophy } from 'lucide-react'

interface WinBannerProps {
  /** Título del cartel (se muestra en mayúsculas, letra por letra). */
  title: string
  correctAnswers: number
  totalRounds: number
}

// Destellos alrededor del cartel: posición (%) y retardo de la animación.
const SPARKS = [
  { top: '6%', left: '8%', size: 28, delay: 0 },
  { top: '14%', left: '86%', size: 34, delay: 0.4 },
  { top: '72%', left: '4%', size: 24, delay: 0.8 },
  { top: '80%', left: '90%', size: 30, delay: 0.2 },
  { top: '-4%', left: '52%', size: 20, delay: 1.1 },
  { top: '92%', left: '46%', size: 22, delay: 0.6 },
]

/** Cartel animado de fin de partida: rayos girando, cartel que entra rebotando y letras saltarinas. */
export function WinBanner({ title, correctAnswers, totalRounds }: WinBannerProps) {
  const TITLE = title.toUpperCase()
  return (
    <div className="win-stage" role="status" aria-live="polite">
      <div className="win-rays" aria-hidden="true" />

      {SPARKS.map((spark) => (
        <Sparkle
          key={`${spark.top}-${spark.left}`}
          className="win-spark"
          style={{
            top: spark.top,
            left: spark.left,
            width: spark.size,
            height: spark.size,
            animationDelay: `${spark.delay}s`,
          }}
          fill="currentColor"
          aria-hidden="true"
        />
      ))}

      <div className="win-sign">
        <span className="win-badge" aria-hidden="true">
          <Trophy className="size-9 sm:size-11" strokeWidth={2.4} />
        </span>
        <h1 className="win-title" aria-label={TITLE}>
          {Array.from(TITLE).map((letter, index) => (
            <span
              key={index}
              className="win-letter"
              style={{ '--i': index } as CSSProperties}
              aria-hidden="true"
            >
              {/* Espacio duro: un espacio común colapsa dentro de un inline-block. */}
              {letter === ' ' ? ' ' : letter}
            </span>
          ))}
        </h1>
        <p className="win-ribbon">
          {correctAnswers} de {totalRounds} correctas
        </p>
      </div>
    </div>
  )
}
