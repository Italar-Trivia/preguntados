/**
 * Reglas del juego. Cambiá estos valores y volvé a publicar la app.
 * No hay mínimo para "ganar": el reto es sumar la mayor cantidad de
 * respuestas correctas posible y subir en el ranking.
 */
export const GAME_RULES = {
  /** Cantidad de preguntas por partida. */
  totalRounds: 30,
  /** Segundos para responder cada pregunta. */
  questionSeconds: 15,
} as const
