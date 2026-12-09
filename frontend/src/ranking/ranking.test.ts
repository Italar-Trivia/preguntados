import { describe, expect, it } from 'vitest'
import {
  formatearTiempo,
  insertarEnRanking,
  parsearRanking,
  quitarEntrada,
  RANKING_MAX,
  type RankingEntry,
} from './ranking'

function entrada(id: string, aciertos: number, tiempoMs: number, fecha = '2026-01-01'): RankingEntry {
  return { id, nombre: 'Ana', apellido: 'Gómez', aciertos, total: 50, tiempoMs, fecha }
}

describe('ranking', () => {
  it('ordena por aciertos y desempata por menor tiempo', () => {
    const base = [entrada('a', 40, 300000), entrada('b', 40, 200000)]
    const { ranking, posicion } = insertarEnRanking(base, entrada('c', 45, 500000))
    expect(ranking.map((e) => e.id)).toEqual(['c', 'b', 'a'])
    expect(posicion).toBe(1)
  })

  it('a igual aciertos y tiempo, la partida más antigua queda arriba', () => {
    const base = [entrada('viejo', 30, 1000, '2026-01-01')]
    const { ranking, posicion } = insertarEnRanking(base, entrada('nuevo', 30, 1000, '2026-02-01'))
    expect(ranking.map((e) => e.id)).toEqual(['viejo', 'nuevo'])
    expect(posicion).toBe(2)
  })

  it('guarda solo los primeros 50', () => {
    const base = Array.from({ length: RANKING_MAX }, (_, i) => entrada(`e${i}`, 20 + (i % 10), 1000))
    const peor = insertarEnRanking(base, entrada('peor', 1, 1000))
    expect(peor.ranking).toHaveLength(RANKING_MAX)
    expect(peor.posicion).toBeNull()

    const mejor = insertarEnRanking(base, entrada('mejor', 50, 1000))
    expect(mejor.ranking).toHaveLength(RANKING_MAX)
    expect(mejor.posicion).toBe(1)
  })

  it('ignora datos corruptos del storage', () => {
    expect(parsearRanking(null)).toEqual([])
    expect(parsearRanking('no es json')).toEqual([])
    expect(parsearRanking('{"a":1}')).toEqual([])
    const raw = JSON.stringify([
      entrada('ok', 10, 1000),
      { id: 'mal' },
      entrada('fecha-rota', 10, 1000, 'no es fecha'),
    ])
    expect(parsearRanking(raw).map((e) => e.id)).toEqual(['ok'])
  })

  it('quita una entrada por id sin tocar las demás', () => {
    const base = [entrada('a', 40, 1000), entrada('b', 30, 1000), entrada('c', 20, 1000)]
    expect(quitarEntrada(base, 'b').map((e) => e.id)).toEqual(['a', 'c'])
    expect(quitarEntrada(base, 'inexistente')).toHaveLength(3)
  })

  it('formatea el tiempo', () => {
    expect(formatearTiempo(42000)).toBe('42 s')
    expect(formatearTiempo(125000)).toBe('2:05')
  })
})
