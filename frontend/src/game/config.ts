/**
 * Reglas del juego. Cambiá estos valores y volvé a publicar la app.
 * No hay mínimo para "ganar": el reto es sumar la mayor cantidad de
 * respuestas correctas posible y subir en el ranking.
 */
export const GAME_RULES = {
  /**
   * Cantidad de preguntas por partida, bonus incluidas: 30 de la ruleta + 3
   * bonus (una después de cada 10 normales: rondas 11, 22 y 33).
   */
  totalRounds: 33,
  /** Segundos para responder cada pregunta. */
  questionSeconds: 15,
  /** Cada cuántas preguntas normales aparece una pregunta bonus (0 = sin bonus). */
  bonusEvery: 10,
  /** Categoría de las preguntas bonus: no aparece en la ruleta. */
  bonusCategory: 'Nuestra Empresa',
} as const
