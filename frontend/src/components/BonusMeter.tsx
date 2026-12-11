import { cn } from '../lib/cn'
import { CategoryArt } from './CategoryArt'

interface BonusMeterProps {
  /** Avance hacia el próximo bonus (ver bonusProgress en engine.ts). null = ya no quedan. */
  progreso: { hechas: number; faltan: number } | null
  /** Preguntas normales entre bonus (tamaño del anillo). */
  cada: number
  /** Nombre de la categoría bonus (para el dibujo del maletín). */
  categoria: string
  className?: string
}

const RADIO = 21
const GROSOR = 5

/**
 * Contador tipo "corona": un anillo de `cada` gajos que se van llenando con cada
 * pregunta normal respondida, con el maletín en el centro. Al completarse, la
 * próxima pregunta es bonus.
 */
export function BonusMeter({ progreso, cada, categoria, className }: BonusMeterProps) {
  if (!progreso || cada <= 0) {
    return null
  }
  const { hechas, faltan } = progreso
  const listo = faltan === 0
  const paso = 360 / cada
  const hueco = 10 // grados de separación entre gajos

  const arco = (indice: number) => {
    const desde = ((indice * paso + hueco / 2 - 90) * Math.PI) / 180
    const hasta = (((indice + 1) * paso - hueco / 2 - 90) * Math.PI) / 180
    const x1 = 25 + RADIO * Math.cos(desde)
    const y1 = 25 + RADIO * Math.sin(desde)
    const x2 = 25 + RADIO * Math.cos(hasta)
    const y2 = 25 + RADIO * Math.sin(hasta)
    return `M ${x1} ${y1} A ${RADIO} ${RADIO} 0 0 1 ${x2} ${y2}`
  }

  const texto = listo
    ? '¡Pregunta bonus!'
    : faltan === 1
      ? 'Bonus en 1 pregunta'
      : `Bonus en ${faltan} preguntas`

  return (
    <div
      className={cn('bonus-meter', listo && 'bonus-meter--listo', className)}
      role="img"
      aria-label={listo ? 'La próxima es una pregunta bonus: vale 1 punto extra' : `${texto}. Vale 1 punto extra`}
    >
      <svg viewBox="0 0 50 50" className="bonus-meter-anillo" aria-hidden="true">
        {Array.from({ length: cada }, (_, indice) => (
          <path
            key={indice}
            d={arco(indice)}
            fill="none"
            strokeWidth={GROSOR}
            strokeLinecap="butt"
            className={indice < hechas ? 'bonus-meter-gajo--lleno' : 'bonus-meter-gajo'}
          />
        ))}
        <CategoryArt categoria={categoria} x={12} y={12} width={26} height={26} />
      </svg>
      <span className="bonus-meter-texto">
        {texto}
        <small>+1 punto</small>
      </span>
    </div>
  )
}
