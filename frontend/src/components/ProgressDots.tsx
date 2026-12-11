import { Check, X } from 'lucide-react'
import { cn } from '../lib/cn'

interface ProgressDotsProps {
  results: boolean[]
  total: number
  active?: number
  /** Marca las posiciones que son preguntas bonus (en dorado). */
  isBonus?: (index: number) => boolean
}

/** A partir de esta cantidad se usa una barra segmentada en vez de círculos. */
const MAX_DOTS = 12

export function ProgressDots({ results, total, active, isBonus }: ProgressDotsProps) {
  const correct = results.filter(Boolean).length
  const label = `${correct} aciertos de ${total} preguntas`

  if (total > MAX_DOTS) {
    return (
      <div className="flex w-full max-w-xl gap-[2px]" role="img" aria-label={label}>
        {Array.from({ length: total }, (_, index) => {
          const answered = index < results.length
          const isActive = !answered && index === active
          const bonus = isBonus?.(index) ?? false
          return (
            <span
              key={index}
              className={cn(
                'h-2.5 flex-1 rounded-sm transition-colors',
                // Las bonus se ven más altas y con borde dorado.
                bonus && 'h-3.5 -mt-0.5 outline outline-2 outline-[#ffc94a]',
                answered && results[index] && 'bg-ok',
                answered && !results[index] && 'bg-bad',
                isActive && 'animate-pulse-soft bg-led',
                !answered && !isActive && (bonus ? 'bg-[#ffc94a]/45' : 'bg-chalk/20'),
              )}
            />
          )
        })}
      </div>
    )
  }

  return (
    <div
      className="flex items-center justify-center gap-2.5"
      role="img"
      aria-label={label}
    >
      {Array.from({ length: total }, (_, index) => {
        const answered = index < results.length
        const isCorrect = answered && results[index]
        const isActive = !answered && index === active

        return (
          <span
            key={index}
            className={cn(
              'grid size-5 place-items-center rounded-full border-2 transition-colors sm:size-6',
              isCorrect && 'border-ok bg-ok text-night',
              answered && !isCorrect && 'border-bad bg-bad text-white',
              isActive && 'animate-pulse-soft border-led bg-led/20 text-led',
              !answered && !isActive && 'border-chalk/40 bg-transparent text-transparent',
            )}
          >
            {isCorrect ? <Check className="size-3.5" strokeWidth={3} aria-hidden="true" /> : null}
            {answered && !isCorrect ? (
              <X className="size-3.5" strokeWidth={3} aria-hidden="true" />
            ) : null}
          </span>
        )
      })}
    </div>
  )
}
