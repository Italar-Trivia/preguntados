import { rutaPublica } from '../lib/rutaPublica'
import { Check, History, Target, Timer, Trophy } from 'lucide-react'
import { Button } from '../components/Button'
import { ErrorBanner } from '../components/ErrorBanner'
import { useGame } from '../game/GameContext'
import type { Category } from '../game/types'
import { playClick, unlockAudio } from '../lib/sound'
import { RANKING_MAX } from '../ranking/ranking'

function CategoryChip({ category }: { category: Category }) {
  return (
    <span className="rule-pill">
      <span
        className="size-2.5 rounded-full"
        style={{ backgroundColor: category.color }}
        aria-hidden="true"
      />
      {category.name}
      <span className="text-muted/70">{category.questionCount}</span>
    </span>
  )
}

export function HomeScreen() {
  const { startGame, showRanking, categories, rules, error, clearError, savedProgress } =
    useGame()
  const noCategories = categories.length === 0

  return (
    <section className="screen flex w-full flex-col items-center gap-5 sm:gap-6">
      <div className="grid w-full max-w-5xl items-center gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
        <div className="text-center lg:text-left">
          <p className="eyebrow">Ruleta de preguntas</p>
          {/* Interlineado amplio: con 0.86 las tildes de las mayúsculas pisaban la línea de arriba. */}
          <h1 className="mt-3 text-[clamp(2.7rem,7.4vw,5.2rem)] leading-[1.12]">
            ¿Probamos cuánto <span className="text-led">sabés</span>?
          </h1>
          <p className="lead mx-auto mt-4 max-w-xl lg:mx-0">
            Girá la ruleta y respondé {rules.totalRounds - Math.floor(rules.totalRounds / (rules.bonusEvery + 1))}{' '}
            preguntas, con una pregunta bonus de {rules.bonusCategory} cada {rules.bonusEvery}. El
            reto: sumar la mayor cantidad de respuestas correctas y llegar a lo más alto del ranking.
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2 lg:justify-start">
            <span className="rule-pill">
              <Target className="size-4 text-led" aria-hidden="true" />
              {rules.totalRounds - Math.floor(rules.totalRounds / (rules.bonusEvery + 1))} preguntas
              + {Math.floor(rules.totalRounds / (rules.bonusEvery + 1))} bonus
            </span>
            <span className="rule-pill">
              <Trophy className="size-4 text-led" aria-hidden="true" />
              Ranking top {RANKING_MAX}
            </span>
            <span className="rule-pill">
              <Timer className="size-4 text-led" aria-hidden="true" />
              {rules.questionSeconds} segundos
            </span>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            <Button
              size="xl"
              onClick={() => {
                unlockAudio()
                playClick()
                startGame()
              }}
              disabled={noCategories}
            >
              {savedProgress ? 'Seguir jugando' : 'Jugar'}
            </Button>
            <Button
              size="md"
              variant="secondary"
              onClick={() => {
                unlockAudio()
                playClick()
                showRanking()
              }}
            >
              <Trophy className="size-5 text-led" aria-hidden="true" />
              Ranking
            </Button>
          </div>

          {savedProgress ? (
            <p className="mt-4 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="rule-pill border-led/50">
                <History className="size-4 text-led" aria-hidden="true" />
                Partida en curso: vas por la pregunta{' '}
                {Math.min(savedProgress.answered + 1, rules.totalRounds)} de {rules.totalRounds}
              </span>
              <span className="rule-pill">
                <Check className="size-4 text-ok" aria-hidden="true" />
                {savedProgress.correct} correctas
              </span>
            </p>
          ) : null}

          {noCategories ? (
            <p className="mt-3 text-sm text-bad">Todavía no hay preguntas cargadas.</p>
          ) : null}

          {error ? (
            <ErrorBanner
              message={error}
              onDismiss={clearError}
              className="mx-auto mt-4 max-w-xl lg:mx-0"
            />
          ) : null}
        </div>

        <div className="relative mx-auto w-full max-w-sm">
          <div className="absolute inset-6 rounded-full bg-led/10 blur-3xl" aria-hidden="true" />
          <img
            src={rutaPublica('/logo.svg')}
            alt="Preguntados"
            className="logo-glow relative mx-auto w-[min(68vw,330px)] animate-float"
            width={320}
            height={270}
          />
        </div>
      </div>

      <div className="flex max-w-4xl flex-wrap items-center justify-center gap-2">
        {categories.map((category) => (
          <CategoryChip key={category.id} category={category} />
        ))}
      </div>

      <p className="text-center text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-muted/60">
        La ruleta elige la categoría
      </p>
    </section>
  )
}
