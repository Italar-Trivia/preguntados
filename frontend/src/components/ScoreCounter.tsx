import { Check, X } from 'lucide-react'

interface ScoreCounterProps {
  /** Resultado de cada pregunta respondida (true = acierto). */
  results: boolean[]
  total: number
}

/** Marcador en vivo: aciertos, errores y preguntas respondidas. */
export function ScoreCounter({ results, total }: ScoreCounterProps) {
  const aciertos = results.filter(Boolean).length
  const errores = results.length - aciertos

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2"
      aria-live="polite"
      aria-label={`${aciertos} correctas, ${errores} incorrectas, ${results.length} de ${total} respondidas`}
    >
      <span className="chip border-ok/50 text-ok">
        <Check className="size-4" strokeWidth={3} aria-hidden="true" />
        {aciertos} correctas
      </span>
      <span className="chip border-bad/40 text-[#ffb3b5]">
        <X className="size-4" strokeWidth={3} aria-hidden="true" />
        {errores}
      </span>
      <span className="chip text-muted">
        {results.length}/{total}
      </span>
    </div>
  )
}
