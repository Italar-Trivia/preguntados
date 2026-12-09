import { describe, expect, it, vi } from 'vitest'
import { ahora } from './reloj'

describe('reloj del juego', () => {
  it('no retrocede aunque se atrase el reloj del sistema', () => {
    const antes = ahora()
    vi.spyOn(Date, 'now').mockReturnValue(antes - 60 * 60 * 1000)
    expect(ahora()).toBeGreaterThanOrEqual(antes)
    vi.restoreAllMocks()
  })

  it('sigue al reloj del sistema si se adelanta (por ejemplo, tras suspender)', () => {
    const futuro = ahora() + 10 * 60 * 1000
    vi.spyOn(Date, 'now').mockReturnValue(futuro)
    expect(ahora()).toBeGreaterThanOrEqual(futuro)
    vi.restoreAllMocks()
  })
})
