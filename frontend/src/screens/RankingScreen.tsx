import { useSyncExternalStore } from 'react'
import { Home, Settings, Trophy } from 'lucide-react'
import { Button } from '../components/Button'
import { useGame } from '../game/GameContext'
import { cn } from '../lib/cn'
import {
  formatearTiempo,
  obtenerEstadoRanking,
  RANKING_MAX,
  suscribirRanking,
} from '../ranking/ranking'

const fechaCorta = new Intl.DateTimeFormat('es-AR', {
  day: '2-digit',
  month: '2-digit',
  year: '2-digit',
})

const MEDALLAS = ['text-led', 'text-[#d9dde3]', 'text-[#d48a4a]']

export function RankingScreen() {
  const { goHome, showAdmin, rankingResult, result } = useGame()
  const { entradas: ranking, cargando, error, pendientes } = useSyncExternalStore(
    suscribirRanking,
    obtenerEstadoRanking,
    obtenerEstadoRanking,
  )
  // Se resalta la fila de la partida recién jugada.
  const resaltada = result && rankingResult ? rankingResult.id : null

  return (
    <section className="screen flex w-full max-w-3xl flex-col items-center gap-4">
      <div className="text-center">
        <p className="eyebrow">Top {RANKING_MAX}</p>
        <h1 className="mt-1 flex items-center justify-center gap-3 text-[clamp(2.2rem,6vw,3.6rem)] leading-none">
          <Trophy className="size-9 text-led" aria-hidden="true" />
          Ranking
        </h1>
      </div>

      <div className="panel w-full overflow-hidden">
        {cargando ? (
          <p className="p-8 text-center text-muted" role="status">
            Cargando ranking…
          </p>
        ) : ranking.length === 0 ? (
          <p className="p-8 text-center text-muted">
            Todavía no hay partidas registradas. ¡Sé el primero!
          </p>
        ) : (
          <div className="max-h-[60vh] overflow-y-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="sticky top-0 bg-night/95 text-xs uppercase tracking-[0.14em] text-muted">
                <tr>
                  <th scope="col" className="px-3 py-3 text-center sm:px-4">#</th>
                  <th scope="col" className="px-3 py-3 sm:px-4">Jugador</th>
                  <th scope="col" className="px-3 py-3 text-right sm:px-4">Correctas</th>
                  <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-4">
                    Tiempo
                  </th>
                  <th scope="col" className="hidden px-3 py-3 text-right sm:table-cell sm:px-4">
                    Fecha
                  </th>
                </tr>
              </thead>
              <tbody>
                {ranking.map((entrada, index) => (
                  <tr
                    key={entrada.id}
                    className={cn(
                      'border-t border-line',
                      entrada.id === resaltada && 'bg-led/15',
                    )}
                    aria-current={entrada.id === resaltada ? 'true' : undefined}
                  >
                    <td
                      className={cn(
                        'px-3 py-2.5 text-center font-display text-lg font-black sm:px-4',
                        MEDALLAS[index] ?? 'text-muted',
                      )}
                    >
                      {index + 1}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-chalk sm:px-4">
                      {entrada.nombre} {entrada.apellido}
                      {/* En celular no entran las columnas de tiempo y fecha: van debajo del nombre. */}
                      <span className="mt-0.5 block text-xs font-normal tabular-nums text-muted sm:hidden">
                        {formatearTiempo(entrada.tiempoMs)} · {fechaCorta.format(new Date(entrada.fecha))}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-bold tabular-nums text-ok sm:px-4">
                      {entrada.aciertos}
                      <span className="font-normal text-muted">/{entrada.total}</span>
                    </td>
                    <td className="hidden px-3 py-2.5 text-right tabular-nums text-muted sm:table-cell sm:px-4">
                      {formatearTiempo(entrada.tiempoMs)}
                    </td>
                    <td className="hidden px-3 py-2.5 text-right tabular-nums text-muted sm:table-cell sm:px-4">
                      {fechaCorta.format(new Date(entrada.fecha))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {error ? (
        <p className="text-center text-sm text-bad" role="alert">
          {error}
        </p>
      ) : null}
      {pendientes > 0 ? (
        <p className="text-center text-xs text-muted">
          {pendientes === 1
            ? '1 partida de este dispositivo se está enviando al ranking.'
            : `${pendientes} partidas de este dispositivo se están enviando al ranking.`}
        </p>
      ) : null}

      <p className="text-center text-xs text-muted/80">
        Ordenado por respuestas correctas · a igual puntaje gana quien respondió más rápido
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button size="md" variant="secondary" onClick={goHome}>
          <Home className="size-5" aria-hidden="true" />
          Volver al inicio
        </Button>
        <Button size="md" variant="ghost" onClick={showAdmin}>
          <Settings className="size-5" aria-hidden="true" />
          Administrar
        </Button>
      </div>
    </section>
  )
}
