import { describe, expect, it } from 'vitest'
import type { CategoriaFuente } from '../data/preguntas'
import { CATEGORIAS } from '../data/preguntas'
import {
  answerRound,
  bonusProgress,
  buildCatalog,
  isBonusRound,
  createSession,
  finishGame,
  playableCategories,
  restoreSession,
  resumePhase,
  snapshotSession,
  spinRound,
  startQuestionTimer,
  type GameSession,
} from './engine'

describe('guardar y retomar partida', () => {
  const catalog = buildCatalog(CATEGORIAS)
  /** Simula guardar en localStorage (ida y vuelta por JSON). */
  const roundTrip = (session: GameSession) =>
    restoreSession(catalog, RULES, JSON.parse(JSON.stringify(snapshotSession(session))))

  it('retoma con las mismas preguntas respondidas y aciertos', () => {
    const session = play([true, false, true])
    const restored = roundTrip(session)!
    expect(restored.roundsPlayed).toBe(3)
    expect(restored.correctAnswers).toBe(2)
    expect(restored.history).toEqual([true, false, true])
    expect([...restored.usedQuestionIds]).toEqual([...session.usedQuestionIds])
    expect(resumePhase(restored)).toBe('wheel')
  })

  it('si salió con la pregunta en pantalla, vuelve a la misma con el reloj original', () => {
    const session = createSession(catalog, RULES)
    const t0 = Date.now()
    spinRound(session, t0)
    const shown = startQuestionTimer(session, t0)!
    const restored = roundTrip(session)!
    expect(resumePhase(restored)).toBe('question')
    expect(restored.current!.round.question.id).toBe(shown.question.id)
    // Volver a "mostrarla" no da tiempo extra.
    expect(startQuestionTimer(restored, t0 + 30_000)!.expiresAt).toBe(shown.expiresAt)
    // Si volvió tarde, se cuenta como sin responder.
    const late = answerRound(restored, correctId(restored), t0 + 30_000)
    expect(late.timedOut).toBe(true)
    expect(late.correct).toBe(false)
  })

  it('si salió mientras giraba la ruleta, retoma en la ruleta con la misma ronda', () => {
    const session = createSession(catalog, RULES)
    const round = spinRound(session)
    const restored = roundTrip(session)!
    expect(resumePhase(restored)).toBe('wheel')
    expect(spinRound(restored).roundId).toBe(round.roundId)
  })

  it('si ya respondió la última, la partida está para terminar', () => {
    const restored = roundTrip(play([true, true, true, false, true]))!
    expect(resumePhase(restored)).toBe('finished')
    expect(finishGame(restored).correctAnswers).toBe(4)
  })

  it('descarta datos inválidos o de otras reglas', () => {
    expect(restoreSession(catalog, RULES, null)).toBeNull()
    expect(restoreSession(catalog, RULES, { version: 99 })).toBeNull()
    const snap = snapshotSession(play([true]))
    expect(restoreSession(catalog, { ...RULES, totalRounds: 50 }, snap)).toBeNull()
    expect(restoreSession(catalog, RULES, { ...snap, correctAnswers: 5 })).toBeNull()
    expect(restoreSession(catalog, RULES, { ...snap, totalAnswerMs: 'x' })).toBeNull()
    expect(restoreSession(catalog, RULES, { ...snap, history: [1] })).toBeNull()
  })

  it('un guardado con la ronda rota no rompe la carga y vuelve a la ruleta', () => {
    const session = createSession(catalog, RULES)
    spinRound(session)
    startQuestionTimer(session)
    const snap = JSON.parse(JSON.stringify(snapshotSession(session)))
    for (const round of [null, {}, { ...snap.current.round, question: null }]) {
      const restored = restoreSession(catalog, RULES, { ...snap, current: { ...snap.current, round } })
      expect(restored).not.toBeNull()
      expect(restored!.current).toBeNull()
      expect(resumePhase(restored!)).toBe('wheel')
    }
  })

  it('agregar o reordenar preguntas no rompe la partida guardada', () => {
    const session = play([true, false])
    spinRound(session)
    startQuestionTimer(session)
    const snap = JSON.parse(JSON.stringify(snapshotSession(session)))
    // Banco nuevo: preguntas en otro orden y una pregunta agregada al principio.
    const reordenado = CATEGORIAS.map((c) => ({ ...c, preguntas: [...c.preguntas].reverse() }))
    reordenado[0] = {
      ...reordenado[0],
      preguntas: [
        { pregunta: 'Pregunta nueva', opciones: ['a', 'b', 'c', 'd'], dato: 'x' },
        ...reordenado[0].preguntas,
      ],
    }
    const restored = restoreSession(buildCatalog(reordenado), RULES, snap)!
    expect(restored.current).not.toBeNull()
    expect(restored.current!.question.prompt).toBe(session.current!.question.prompt)
    expect([...restored.usedQuestionIds]).toEqual([...session.usedQuestionIds])
    expect(restored.runId).toBe(session.runId)
  })

  it('si vuelve con el tiempo vencido, cuenta el tiempo completo una sola vez', () => {
    const session = createSession(catalog, RULES)
    const t0 = Date.now()
    spinRound(session, t0)
    startQuestionTimer(session, t0)
    const restored = roundTrip(session)!
    const tarde = answerRound(restored, null, t0 + 60_000)
    expect(tarde.timedOut).toBe(true)
    expect(restored.totalAnswerMs).toBe(RULES.questionSeconds * 1000)
    expect(() => answerRound(restored, null, t0 + 61_000)).toThrow()
    expect(restored.totalAnswerMs).toBe(RULES.questionSeconds * 1000)
  })

  it('descarta la ronda guardada si cambiaron las opciones de la pregunta', () => {
    const session = createSession(catalog, RULES)
    spinRound(session)
    startQuestionTimer(session)
    const snap = JSON.parse(JSON.stringify(snapshotSession(session)))
    snap.current.round.question.options[0].label = 'Opción vieja'
    const restored = restoreSession(catalog, RULES, snap)!
    expect(restored.current).toBeNull()
    expect(resumePhase(restored)).toBe('wheel')
  })
})
import { GAME_RULES } from './config'

// Reglas chicas para los tests generales (sin bonus).
const RULES = { totalRounds: 5, questionSeconds: 15, bonusEvery: 0, bonusCategory: '' }

function correctId(session: GameSession): number {
  return session.current!.question.options.find((o) => o.correct)!.id
}

function wrongId(session: GameSession): number {
  return session.current!.question.options.find((o) => !o.correct)!.id
}

/** Juega una partida completa acertando las rondas indicadas. */
function play(hits: boolean[]): GameSession {
  const session = createSession(buildCatalog(CATEGORIAS), RULES)
  const now = Date.now()
  for (const hit of hits) {
    spinRound(session, now)
    answerRound(session, hit ? correctId(session) : wrongId(session), now + 1000)
  }
  return session
}

describe('reglas del juego', () => {
  it('por defecto son 30 preguntas + 3 bonus, de 15 segundos', () => {
    expect(GAME_RULES.totalRounds).toBe(33)
    expect(GAME_RULES.questionSeconds).toBe(15)
    expect(GAME_RULES.bonusEvery).toBe(10)
    expect(GAME_RULES.bonusCategory).toBe('Nuestra Empresa')
  })

  it('el resultado es la cantidad de correctas y el tiempo usado', () => {
    const result = finishGame(play([true, false, true, false, true]))
    expect(result).toEqual({ correctAnswers: 3, totalRounds: 5, totalMs: 5000 })
  })

  it('una partida de 50 se completa aunque haya menos preguntas (repite)', () => {
    const rules = { totalRounds: 50, questionSeconds: 15, bonusEvery: 0, bonusCategory: '' }
    const session = createSession(buildCatalog(CATEGORIAS), rules)
    const now = Date.now()
    for (let i = 0; i < 50; i++) {
      spinRound(session, now)
      answerRound(session, correctId(session), now + 500)
    }
    const result = finishGame(session)
    expect(result.correctAnswers).toBe(50)
    expect(result.totalMs).toBe(25000)
  })

  it('el reloj arranca cuando se muestra la pregunta, no al girar', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    const spinAt = Date.now()
    spinRound(session, spinAt)
    // 4,4 s de animación de ruleta antes de mostrar la pregunta.
    const round = startQuestionTimer(session, spinAt + 4400)!
    expect(Date.parse(round.expiresAt)).toBe(spinAt + 4400 + 15000)
    const answer = answerRound(session, correctId(session), spinAt + 4400 + 2000)
    expect(answer.correct).toBe(true)
    expect(session.totalAnswerMs).toBe(2000)
  })

  it('el reloj no se reinicia si la pregunta ya se había mostrado', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    const t0 = Date.now()
    spinRound(session, t0)
    const first = startQuestionTimer(session, t0)!
    const again = startQuestionTimer(session, t0 + 60_000)!
    expect(again.expiresAt).toBe(first.expiresAt)
  })

  it('un timeout cuenta el tiempo completo', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    const now = Date.now()
    spinRound(session, now)
    answerRound(session, null, now + 2000)
    expect(session.totalAnswerMs).toBe(15000)
  })

  it('marca la última ronda y no deja jugar una sexta', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    let last = false
    for (let i = 0; i < 5; i++) {
      spinRound(session)
      last = answerRound(session, correctId(session)).lastRound
    }
    expect(last).toBe(true)
    expect(() => spinRound(session)).toThrow()
  })
})

describe('rondas', () => {
  it('no repite preguntas dentro de una partida', () => {
    const session = play([true, true, true, true, true])
    expect(session.usedQuestionIds.size).toBe(5)
  })

  it('cuenta como incorrecta la respuesta fuera de tiempo', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    const now = Date.now()
    spinRound(session, now)
    const answer = answerRound(session, correctId(session), now + 20_000)
    expect(answer.timedOut).toBe(true)
    expect(answer.correct).toBe(false)
  })

  it('al llegar a cero ya no se acepta la respuesta (mismo plazo que la pantalla)', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    const now = Date.now()
    spinRound(session, now)
    const answer = answerRound(session, correctId(session), now + RULES.questionSeconds * 1000)
    expect(answer.timedOut).toBe(true)
  })

  it('sin respuesta (null) es timeout', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    spinRound(session)
    const answer = answerRound(session, null)
    expect(answer.timedOut).toBe(true)
    expect(answer.selectedOptionId).toBeNull()
  })

  it('no permite responder dos veces la misma ronda', () => {
    const session = createSession(buildCatalog(CATEGORIAS), RULES)
    spinRound(session)
    answerRound(session, correctId(session))
    expect(() => answerRound(session, correctId(session))).toThrow()
  })

  it('permite repetir si hay menos preguntas que rondas', () => {
    const fuente: CategoriaFuente[] = [
      {
        nombre: 'Única',
        color: '#ffffff',
        preguntas: [{ pregunta: '¿Uno?', opciones: ['Sí', 'No', 'Tal vez', 'Nunca'], dato: '' }],
      },
    ]
    const session = createSession(buildCatalog(fuente), RULES)
    for (let i = 0; i < 5; i++) {
      spinRound(session)
      answerRound(session, correctId(session))
    }
    expect(finishGame(session).correctAnswers).toBe(5)
  })
})

describe('banco de preguntas', () => {
  it('toma la primera opción del archivo como correcta', () => {
    const catalog = buildCatalog(CATEGORIAS)
    const question = catalog[0].questions[0]
    expect(question.options[0].correct).toBe(true)
    expect(question.options.filter((o) => o.correct)).toHaveLength(1)
  })

  it('tiene las 7 categorías definidas', () => {
    expect(CATEGORIAS.map((c) => c.nombre)).toEqual([
      'Deportes',
      'Agricultura',
      'Cultura General',
      'Países',
      'Ciencia',
      'Música',
      'Nuestra Empresa',
    ])
  })

  it('cantidad de preguntas por categoría', () => {
    const conteo = Object.fromEntries(CATEGORIAS.map((c) => [c.nombre, c.preguntas.length]))
    for (const nombre of ['Deportes', 'Cultura General', 'Países', 'Ciencia', 'Música']) {
      expect(conteo[nombre], nombre).toBe(30)
    }
    // 30 + las 4 generales de la Trivia Despedida de Año 2026.
    expect(conteo['Agricultura']).toBe(34)
    // Bonus: alcanzan para no repetir en una partida (3 por partida).
    expect(conteo['Nuestra Empresa']).toBe(5)
  })

  it('no hay preguntas repetidas', () => {
    const textos = CATEGORIAS.flatMap((c) =>
      c.preguntas.map((p) => `${p.pregunta}|${p.imagen ?? ''}`),
    )
    expect(new Set(textos).size).toBe(textos.length)
  })

  it('todas las imágenes existen en /public', () => {
    // Lista de archivos reales dentro de public/preguntas (resuelto por Vite).
    const archivos = new Set(
      Object.keys(import.meta.glob('/public/preguntas/**/*.{svg,jpg,png,webp}')).map((ruta) =>
        ruta.replace(/^\/public/, ''),
      ),
    )
    expect(archivos.size).toBeGreaterThan(0)
    for (const categoria of CATEGORIAS) {
      for (const p of categoria.preguntas) {
        if (p.imagen) {
          expect(archivos.has(p.imagen), p.imagen).toBe(true)
        }
      }
    }
  })

  it('las categorías sin preguntas no entran a la ruleta', () => {
    const playable = playableCategories(buildCatalog(CATEGORIAS)).map((c) => c.name)
    const conPreguntas = CATEGORIAS.filter((c) => c.preguntas.length > 0).map((c) => c.nombre)
    expect(playable).toEqual(conPreguntas)
  })

  it('todas las preguntas tienen 4 opciones distintas', () => {
    for (const categoria of CATEGORIAS) {
      for (const p of categoria.preguntas) {
        expect(new Set(p.opciones).size, p.pregunta).toBe(4)
      }
    }
  })
})

describe('preguntas bonus', () => {
  const catalog = buildCatalog(CATEGORIAS)

  /** Juega una partida completa con las reglas reales y devuelve las rondas. */
  const jugarCompleta = (aciertaTodo = true) => {
    const session = createSession(catalog, GAME_RULES)
    const rondas = []
    let t = 1_000_000
    while (session.roundsPlayed < GAME_RULES.totalRounds) {
      const round = spinRound(session, t)
      startQuestionTimer(session, t)
      rondas.push(round)
      answerRound(session, aciertaTodo ? correctId(session) : wrongId(session), t + 1000)
      t += 5000
    }
    return { session, rondas }
  }

  it('la ruleta no incluye la categoría bonus', () => {
    const nombres = playableCategories(catalog, GAME_RULES.bonusCategory).map((c) => c.name)
    expect(nombres).not.toContain('Nuestra Empresa')
    expect(nombres).toHaveLength(6)
  })

  it('las rondas 11, 22 y 33 son bonus de la empresa, y solo esas', () => {
    for (let i = 0; i < 20; i++) {
      const { rondas } = jugarCompleta()
      const bonus = rondas.filter((r) => r.bonus).map((r) => r.roundNumber)
      expect(bonus).toEqual([11, 22, 33])
      for (const r of rondas) {
        expect(r.category.name === 'Nuestra Empresa', `ronda ${r.roundNumber}`).toBe(r.bonus === true)
      }
      // Las 3 bonus son distintas entre sí.
      const ids = rondas.filter((r) => r.bonus).map((r) => r.question.id)
      expect(new Set(ids).size).toBe(3)
    }
  })

  it('el máximo es 33 correctas y cada bonus suma 1', () => {
    expect(finishGame(jugarCompleta(true).session).correctAnswers).toBe(33)
    expect(finishGame(jugarCompleta(true).session).totalRounds).toBe(33)
    expect(finishGame(jugarCompleta(false).session).correctAnswers).toBe(0)
  })

  it('isBonusRound y bonusProgress cuentan de a 10', () => {
    expect([10, 11, 12, 22, 33].map((n) => isBonusRound(n, GAME_RULES))).toEqual([
      false, true, false, true, true,
    ])
    expect(bonusProgress(0, GAME_RULES)).toEqual({ hechas: 0, faltan: 10 })
    expect(bonusProgress(7, GAME_RULES)).toEqual({ hechas: 7, faltan: 3 })
    expect(bonusProgress(10, GAME_RULES)).toEqual({ hechas: 10, faltan: 0 })
    expect(bonusProgress(11, GAME_RULES)).toEqual({ hechas: 0, faltan: 10 })
    expect(bonusProgress(32, GAME_RULES)).toEqual({ hechas: 10, faltan: 0 })
    expect(bonusProgress(33, GAME_RULES)).toBeNull()
  })

  it('una partida guardada en una bonus se retoma en la misma bonus', () => {
    const session = createSession(catalog, GAME_RULES)
    let t = 1_000_000
    for (let i = 0; i < 10; i++) {
      spinRound(session, t)
      startQuestionTimer(session, t)
      answerRound(session, correctId(session), t + 1000)
      t += 5000
    }
    const bonus = spinRound(session, t)
    startQuestionTimer(session, t)
    expect(bonus.bonus).toBe(true)
    const restored = restoreSession(
      catalog,
      GAME_RULES,
      JSON.parse(JSON.stringify(snapshotSession(session))),
    )!
    expect(resumePhase(restored)).toBe('question')
    expect(restored.current!.round.question.id).toBe(bonus.question.id)
    expect(restored.current!.round.bonus).toBe(true)
  })
})
