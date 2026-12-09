/**
 * Reloj del juego en milisegundos (misma escala que Date.now()), pero que
 * NUNCA va hacia atrás: si alguien atrasa el reloj del sistema durante una
 * partida, el juego lo ignora y no gana tiempo extra.
 *
 * - Usa performance.now(), que es monotónico, anclado a la hora real.
 * - Si el reloj del sistema se adelanta (por ejemplo, el equipo estuvo
 *   suspendido), lo sigue, para que el tiempo de la pregunta no se "congele".
 */
let offset = Date.now() - performance.now()
let ultimo = 0

export function ahora(): number {
  const pared = Date.now()
  let t = offset + performance.now()
  if (pared > t) {
    offset += pared - t
    t = pared
  }
  if (t < ultimo) {
    t = ultimo
  }
  ultimo = t
  return t
}
