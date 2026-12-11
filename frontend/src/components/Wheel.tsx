import { useId } from 'react'
import { labelLines, polarPoint, segmentAngle } from '../lib/wheel'
import { CategoryArt } from './CategoryArt'

interface WheelCategory {
  id: number
  name: string
  color: string
}

interface WheelProps {
  categories: WheelCategory[]
  rotation: number
  spinning: boolean
  roundNumber: number
  totalRounds: number
  /** Si se pasa, tocar el centro de la ruleta también la hace girar. */
  onSpin?: () => void
  /** false mientras no se puede girar (por ejemplo, durante un giro). */
  canSpin?: boolean
  /** Categoría que salió: se muestra grande y animada, tapando la ruleta. */
  revealed?: WheelCategory | null
  /** true si lo revelado es una pregunta bonus (cambia el cartel). */
  revealedBonus?: boolean
}

const RADIUS = 96
/** Distancia del centro a la que se ubica cada etiqueta (ícono + nombre). */
const LABEL_RADIUS = 60
const ICON_SIZE = 24

/** Duración del giro de la ruleta (ms). */
// oxlint-disable-next-line react/only-export-components
export const WHEEL_SPIN_MS = 3200
const SPIN_EASING = 'cubic-bezier(0.15, 0.6, 0.1, 1)'

const labelSize = (lines: string[]) => {
  const longest = Math.max(...lines.map((line) => line.length))
  if (longest > 12) {
    return 7.2
  }
  if (longest > 9) {
    return 8.4
  }
  return 9.6
}

export function Wheel({
  categories,
  rotation,
  spinning,
  roundNumber,
  totalRounds,
  onSpin,
  canSpin = true,
  revealed = null,
  revealedBonus = false,
}: WheelProps) {
  const gradientId = `wheel-shade-${useId().replace(/:/g, '')}`
  const segment = segmentAngle(categories.length)
  const transition = spinning ? `transform ${WHEEL_SPIN_MS}ms ${SPIN_EASING}` : 'none'

  const segments = categories.map((category, index) => {
    const start = index * segment - segment / 2
    const end = start + segment
    const from = polarPoint(start, RADIUS)
    const to = polarPoint(end, RADIUS)
    const largeArc = segment > 180 ? 1 : 0

    return {
      category,
      path: `M 0 0 L ${from.x} ${from.y} A ${RADIUS} ${RADIUS} 0 ${largeArc} 1 ${to.x} ${to.y} Z`,
      label: polarPoint(index * segment, LABEL_RADIUS),
      lines: labelLines(category.name.toUpperCase()),
    }
  })

  return (
    <div className="wheel-shell">
      <div
        className="wheel-rotor"
        role="img"
        aria-label={`Ruleta de categorías: ${categories.map((category) => category.name).join(', ')}`}
        style={{ transform: `rotate(${rotation}deg)`, transition }}
      >
        <svg viewBox="-110 -110 220 220" className="size-full" aria-hidden="true">
          <defs>
            <radialGradient id={gradientId} cx="50%" cy="50%" r="50%">
              <stop offset="52%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
            </radialGradient>
          </defs>

          <circle r={RADIUS} fill="#07130e" />

          {segments.map(({ category, path }) => (
            <path
              key={category.id}
              d={path}
              fill={category.color}
              stroke="#07130e"
              strokeWidth={2.4}
              strokeLinejoin="round"
            />
          ))}

          <circle r={RADIUS} fill={`url(#${gradientId})`} />

          {segments.map(({ category, label, lines }) => {
            const fontSize = labelSize(lines)
            const lineHeight = fontSize + 1
            // Bloque ícono + texto centrado en (0, 0) para que gire sobre su centro.
            const alto = ICON_SIZE + 2 + lines.length * lineHeight
            const top = -alto / 2

            return (
              <g key={category.id} transform={`translate(${label.x} ${label.y})`}>
                {/*
                  Contragiro: el bloque gira lo mismo que la ruleta pero al revés, con la
                  misma duración y curva. Así los nombres quedan siempre derechos,
                  durante y después del giro, sin importar dónde frene.
                */}
                <g
                  className="wheel-label"
                  style={{ transform: `rotate(${-rotation}deg)`, transition }}
                >
                  <CategoryArt
                    categoria={category.name}
                    x={-ICON_SIZE / 2}
                    y={top}
                    width={ICON_SIZE}
                    height={ICON_SIZE}
                  />
                  {lines.map((line, lineIndex) => (
                    <text
                      key={`${line}-${lineIndex}`}
                      x={0}
                      y={top + ICON_SIZE + 2 + lineIndex * lineHeight + lineHeight / 2}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#07130e"
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontWeight: 900,
                        fontSize,
                        letterSpacing: '0.02em',
                      }}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              </g>
            )
          })}

          <circle r={RADIUS} fill="none" stroke="#07130e" strokeWidth={3} />
          <circle r={RADIUS - 1.5} fill="none" stroke="#eef5ec" strokeOpacity={0.18} strokeWidth={0.8} />
        </svg>
      </div>

      <div className="wheel-pointer" aria-hidden="true" />
      {onSpin ? (
        <button
          type="button"
          className="wheel-hub wheel-hub-button"
          onClick={onSpin}
          disabled={!canSpin}
          aria-label={`Girar la ruleta (ronda ${roundNumber} de ${totalRounds})`}
        >
          {roundNumber}/{totalRounds}
        </button>
      ) : (
        <div className="wheel-hub" aria-hidden="true">
          {roundNumber}/{totalRounds}
        </div>
      )}

      {revealed ? (
        // La categoría que salió ocupa toda la ruleta, con su ilustración animada.
        <div
          key={revealed.id}
          className={revealedBonus ? 'wheel-reveal wheel-reveal--bonus' : 'wheel-reveal'}
          style={{ ['--reveal-color' as string]: revealed.color }}
          aria-hidden="true"
        >
          <CategoryArt categoria={revealed.name} animado className="wheel-reveal-art" />
          {revealedBonus ? <span className="wheel-reveal-bonus">¡Bonus!</span> : null}
          <span className="wheel-reveal-name">{revealed.name}</span>
        </div>
      ) : null}
    </div>
  )
}
