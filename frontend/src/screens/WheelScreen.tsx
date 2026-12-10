import { useEffect, useRef, useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button } from '../components/Button'
import { ErrorBanner } from '../components/ErrorBanner'
import { ProgressDots } from '../components/ProgressDots'
import { ScoreCounter } from '../components/ScoreCounter'
import { WHEEL_SPIN_MS, Wheel } from '../components/Wheel'
import { useGame } from '../game/GameContext'
import type { Category } from '../game/types'
import { playCategorySound, playSpinStart, playTick, unlockAudio } from '../lib/sound'
import { useReducedMotion } from '../lib/useReducedMotion'
import { computeTargetRotation, indexAtRotation } from '../lib/wheel'

/** Pausa para mostrar la categoría que salió antes de pasar a la pregunta. */
/** Tiempo que se muestra la categoría animada antes de pasar a la pregunta. */
const REVEAL_MS = 2300

/** Ángulo actual (grados) de un elemento rotado con CSS, leído de su matriz. */
function currentAngle(element: Element): number | null {
  const transform = window.getComputedStyle(element).transform
  if (!transform || transform === 'none') {
    return null
  }
  const match = transform.match(/matrix\(([^)]+)\)/)
  if (!match) {
    return null
  }
  const [a, b] = match[1].split(',').map(Number)
  return (Math.atan2(b, a) * 180) / Math.PI
}

export function WheelScreen() {
  const { categories, rules, results, spin, beginRound, error, clearError } = useGame()
  const reducedMotion = useReducedMotion()
  const [rotation, setRotation] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [landed, setLanded] = useState<Category | null>(null)
  const rotationRef = useRef(0)
  const timeoutsRef = useRef<number[]>([])
  const frameRef = useRef<number | null>(null)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    const timeouts = timeoutsRef.current
    return () => {
      mountedRef.current = false
      timeouts.forEach((id) => window.clearTimeout(id))
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current)
      }
    }
  }, [])

  const roundNumber = results.length + 1
  const totalRounds = rules.totalRounds
  const busy = spinning || landed !== null

  /** Hace "tic" cada vez que un gajo pasa por debajo del puntero. */
  const startTicking = (count: number) => {
    const rotor = document.querySelector('.wheel-rotor')
    if (!rotor) {
      return
    }
    let lastIndex: number | null = null
    const step = () => {
      const angle = currentAngle(rotor)
      if (angle !== null) {
        const index = indexAtRotation(angle, count)
        if (lastIndex !== null && index !== lastIndex) {
          playTick()
        }
        lastIndex = index
      }
      frameRef.current = window.requestAnimationFrame(step)
    }
    frameRef.current = window.requestAnimationFrame(step)
  }

  const stopTicking = () => {
    if (frameRef.current !== null) {
      window.cancelAnimationFrame(frameRef.current)
      frameRef.current = null
    }
  }

  const later = (fn: () => void, ms: number) => {
    timeoutsRef.current.push(
      window.setTimeout(() => {
        if (mountedRef.current) {
          fn()
        }
      }, ms),
    )
  }

  const handleSpin = () => {
    if (busy || !categories.length) {
      return
    }

    unlockAudio()
    clearError()
    const nextRound = spin()
    if (!nextRound) {
      return
    }
    setSpinning(true)
    playSpinStart()

    const foundIndex = categories.findIndex((category) => category.id === nextRound.category.id)
    const index = foundIndex >= 0 ? foundIndex : 0
    // Frena en algún punto entre el 20 % y el 80 % del gajo, nunca sobre una línea.
    const offset = 0.2 + Math.random() * 0.6
    // La categoría ya está elegida; acá solo calculamos dónde frenar la ruleta.
    const nextRotation = computeTargetRotation(
      rotationRef.current,
      index,
      categories.length,
      5,
      offset,
    )

    rotationRef.current = nextRotation
    setRotation(nextRotation)

    const spinMs = reducedMotion ? 120 : WHEEL_SPIN_MS
    if (!reducedMotion) {
      startTicking(categories.length)
    }

    later(() => {
      stopTicking()
      setSpinning(false)
      setLanded(nextRound.category)
      playCategorySound(nextRound.category.name)
    }, spinMs + 60)

    later(() => beginRound(nextRound), spinMs + 60 + REVEAL_MS)
  }

  return (
    <section className="screen flex w-full flex-col items-center gap-4 sm:gap-5">
      <div className="flex w-full max-w-xl flex-col items-center gap-2">
        <ProgressDots results={results} total={totalRounds} active={roundNumber - 1} />
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted">
          Ronda {roundNumber} de {totalRounds}
        </p>
        <ScoreCounter results={results} total={totalRounds} />
      </div>

      <Wheel
        categories={categories}
        rotation={rotation}
        spinning={spinning}
        roundNumber={roundNumber}
        totalRounds={totalRounds}
        onSpin={handleSpin}
        canSpin={!busy && categories.length > 0}
        revealed={landed}
      />

      <div className="flex min-h-28 w-full max-w-md flex-col items-center gap-3">
        {landed ? (
          <div className="flex flex-col items-center gap-2" aria-live="assertive">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-muted">Salió</p>
            <span
              className="category-badge category-reveal text-[clamp(1.4rem,4.5vw,2rem)]"
              style={{ backgroundColor: landed.color }}
            >
              {landed.name}
            </span>
          </div>
        ) : (
          <>
            <Button
              size="lg"
              onClick={handleSpin}
              loading={spinning}
              disabled={!categories.length}
              className="min-w-52"
            >
              {spinning ? 'Girando…' : 'Girar'}
              {!spinning ? <ChevronRight className="size-6" aria-hidden="true" /> : null}
            </Button>
            <p className="text-center text-sm text-muted">
              La ruleta elige la categoría. Después tenés {rules.questionSeconds} segundos para
              responder.
            </p>
          </>
        )}
        {error ? <ErrorBanner message={error} onDismiss={clearError} /> : null}
      </div>
    </section>
  )
}
