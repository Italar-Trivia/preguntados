import { useEffect, useRef, useState } from 'react'
import { RotateCcw, Trophy } from 'lucide-react'
import { Button } from '../components/Button'
import { Confetti } from '../components/Confetti'
import { ProgressDots } from '../components/ProgressDots'
import { WinBanner } from '../components/WinBanner'
import { isBonusRound } from '../game/engine'
import { useGame } from '../game/GameContext'
import { playLose, playWin } from '../lib/sound'
import { formatearTiempo, RANKING_MAX, type ResultadoRegistro } from '../ranking/ranking'

const CONFETTI_BURSTS = 3
const CONFETTI_EVERY_MS = 4500

/** Título y mensaje según el porcentaje de respuestas correctas. No hay "ganar" o "perder". */
function mensajeResultado(correctas: number, total: number) {
  const pct = total > 0 ? correctas / total : 0
  if (pct >= 0.8) {
    return { titulo: '¡Excelente!', texto: 'Sabés de todo. ¡Difícil superarte!', festejo: true }
  }
  if (pct >= 0.6) {
    return { titulo: '¡Muy bien!', texto: 'Gran partida, estás cerca de la cima.', festejo: true }
  }
  if (pct >= 0.4) {
    return { titulo: '¡Bien hecho!', texto: 'Buen puntaje. La próxima podés sumar más.', festejo: true }
  }
  return { titulo: '¡Buen intento!', texto: 'Cada partida suma. ¡Probá de nuevo!', festejo: false }
}

/** Mensaje sobre el ranking según cómo resultó el guardado de la partida. */
function textoRanking(pendiente: boolean, registro: ResultadoRegistro | null): string {
  if (pendiente || !registro) {
    return 'Guardando tu partida en el ranking…'
  }
  if (registro.estado === 'error') {
    return 'No se pudo guardar tu partida en el ranking'
  }
  if (registro.estado === 'pendiente') {
    return registro.posicion
      ? `Puesto provisorio: ${registro.posicion} (se envía al volver la conexión)`
      : 'Sin conexión: tu partida se envía al ranking al volver la conexión'
  }
  if (registro.posicion) {
    return `Quedaste en el puesto ${registro.posicion} del ranking`
  }
  return registro.posicionConocida
    ? `No entraste al top ${RANKING_MAX} esta vez`
    : 'Partida guardada; no se pudo calcular tu puesto'
}

export function ResultScreen() {
  const { result, results, rules, goHome, showRanking, rankingResult, rankingPending } = useGame()
  const [burst, setBurst] = useState(0)
  const soundPlayedRef = useRef(false)
  const mensaje = result ? mensajeResultado(result.correctAnswers, result.totalRounds) : null
  const festejo = Boolean(mensaje?.festejo)

  useEffect(() => {
    // El ref evita que el doble efecto de StrictMode repita el sonido.
    if (!result || soundPlayedRef.current) {
      return
    }
    soundPlayedRef.current = true
    if (festejo) {
      playWin()
    } else {
      playLose()
    }
  }, [result, festejo])

  useEffect(() => {
    // Varias tandas de papelitos cuando el puntaje es bueno.
    if (!festejo) {
      return
    }
    const interval = window.setInterval(() => {
      setBurst((current) => {
        if (current + 1 >= CONFETTI_BURSTS) {
          window.clearInterval(interval)
        }
        return Math.min(current + 1, CONFETTI_BURSTS - 1)
      })
    }, CONFETTI_EVERY_MS)
    return () => window.clearInterval(interval)
  }, [festejo])

  if (!result || !mensaje) {
    return null
  }

  return (
    <section className="screen flex w-full max-w-2xl flex-col items-center gap-6 text-center">
      {festejo ? <Confetti key={burst} active /> : null}
      <WinBanner
        title={mensaje.titulo}
        correctAnswers={result.correctAnswers}
        totalRounds={result.totalRounds}
      />
      <p className="lead -mt-2">{mensaje.texto}</p>
      <ProgressDots
        results={results}
        total={result.totalRounds}
        isBonus={(index) => isBonusRound(index + 1, rules)}
      />

      <div className="flex flex-col items-center gap-4">
        <p className="rule-pill text-base" aria-live="polite">
          <Trophy className="size-5 text-led" aria-hidden="true" />
          {textoRanking(rankingPending, rankingResult)}
          <span className="text-muted">· {formatearTiempo(result.totalMs)}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button size="lg" onClick={goHome}>
            <RotateCcw className="size-5" aria-hidden="true" />
            Jugar de nuevo
          </Button>
          <Button size="lg" variant="secondary" onClick={showRanking}>
            <Trophy className="size-5 text-led" aria-hidden="true" />
            Ver ranking
          </Button>
        </div>
      </div>
    </section>
  )
}
