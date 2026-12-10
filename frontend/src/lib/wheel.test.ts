import { describe, expect, it } from 'vitest'
import {
  computeTargetRotation,
  indexAtRotation,
  labelLines,
  polarPoint,
  segmentAngle,
} from './wheel'

describe('segmentAngle', () => {
  it('reparte la circunferencia entre los segmentos', () => {
    expect(segmentAngle(5)).toBe(72)
    expect(segmentAngle(4)).toBe(90)
  })

  it('no divide por cero', () => {
    expect(segmentAngle(0)).toBe(360)
  })
})

describe('computeTargetRotation', () => {
  it.each([0, 1, 2, 3, 4])('deja el segmento %i debajo del puntero', (index) => {
    const rotation = computeTargetRotation(0, index, 5)
    expect(indexAtRotation(rotation, 5)).toBe(index)
  })

  it('respeta el desplazamiento dentro del segmento', () => {
    for (const index of [0, 1, 2, 3, 4]) {
      const rotation = computeTargetRotation(0, index, 5, 3, 0.7)
      expect(indexAtRotation(rotation, 5)).toBe(index)
    }
  })

  it('siempre suma al menos una vuelta completa', () => {
    const rotation = computeTargetRotation(720, 0, 5, 0)
    expect(rotation).toBeGreaterThan(720)
  })

  it('funciona con rotaciones negativas', () => {
    const rotation = computeTargetRotation(-200, 3, 5)
    expect(indexAtRotation(rotation, 5)).toBe(3)
  })

  it('no se mueve si no hay categorías', () => {
    expect(computeTargetRotation(123, 2, 0)).toBe(123)
  })
})

describe('la ruleta frena dentro del gajo dibujado', () => {
  // Geometría del dibujo (Wheel.tsx): el gajo i está centrado en i * segmento.
  const distanciaAlCentro = (rotation: number, index: number, count: number) => {
    const segmento = segmentAngle(count)
    const bajoPuntero = ((-rotation % 360) + 360) % 360
    const diferencia = Math.abs(bajoPuntero - index * segmento) % 360
    return Math.min(diferencia, 360 - diferencia)
  }

  it.each([3, 5, 6, 7, 8])('con %i categorías, en miles de giros', (count) => {
    const segmento = segmentAngle(count)
    let rotation = 0
    for (let giro = 0; giro < 3000; giro += 1) {
      const index = Math.floor(Math.random() * count)
      const offset = 0.2 + Math.random() * 0.6
      rotation = computeTargetRotation(rotation, index, count, 5, offset)
      // Queda dentro del gajo y con margen respecto de las líneas.
      expect(distanciaAlCentro(rotation, index, count)).toBeLessThanOrEqual(segmento * 0.3 + 1e-6)
      expect(indexAtRotation(rotation, count)).toBe(index)
    }
  })

  it('aun con desplazamientos extremos no cruza al gajo vecino', () => {
    for (const offset of [-1, 0, 0.999, 1, 2]) {
      for (let index = 0; index < 6; index += 1) {
        const rotation = computeTargetRotation(0, index, 6, 4, offset)
        expect(distanciaAlCentro(rotation, index, 6)).toBeLessThan(30)
      }
    }
  })
})

describe('indexAtRotation', () => {
  it('calcula el segmento en el puntero', () => {
    expect(indexAtRotation(0, 5)).toBe(0)
    expect(indexAtRotation(-72, 5)).toBe(1)
    expect(indexAtRotation(360 - 72 * 4, 5)).toBe(4)
  })

  it('normaliza rotaciones vueltas', () => {
    expect(indexAtRotation(360 * 12, 5)).toBe(0)
    expect(indexAtRotation(-360 * 3 - 72, 5)).toBe(1)
  })

  it('usa segmentos centrados, igual que el dibujo', () => {
    // El segmento 0 va de -36° a 36°: a ambos lados del cero sigue siendo el 0.
    expect(indexAtRotation(0.0001, 5)).toBe(0)
    expect(indexAtRotation(-0.0001, 5)).toBe(0)
    expect(indexAtRotation(-35.9, 5)).toBe(0)
    expect(indexAtRotation(-36.1, 5)).toBe(1)
    expect(indexAtRotation(35.9, 5)).toBe(0)
    expect(indexAtRotation(36.1, 5)).toBe(4)
  })
})

describe('polarPoint', () => {
  it('ubica el cero arriba', () => {
    expect(polarPoint(0, 100)).toEqual({ x: 0, y: -100 })
  })

  it('avanza en sentido horario', () => {
    const point = polarPoint(90, 100)
    expect(point.x).toBeCloseTo(100)
    expect(point.y).toBeCloseTo(0)
  })
})

describe('labelLines', () => {
  it('deja las etiquetas cortas en una línea', () => {
    expect(labelLines('Selección')).toEqual(['Selección'])
    expect(labelLines('Mundiales')).toEqual(['Mundiales'])
  })

  it('parte etiquetas largas en dos líneas equilibradas', () => {
    expect(labelLines('Clubes del mundo')).toEqual(['Clubes', 'del mundo'])
  })
})
