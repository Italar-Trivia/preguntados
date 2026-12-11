/**
 * Motor del juego que corre 100 % en el navegador (sin backend).
 * Elige categoría y pregunta al azar, sin repetir preguntas dentro de la
 * misma partida, controla el tiempo y cuenta los aciertos.
 */
import type { CategoriaFuente } from '../data/preguntas'
import { ahora } from '../lib/reloj'
import type { AnswerResult, Category, GameResult, Round } from './types'

export interface Rules {
  totalRounds: number
  questionSeconds: number
  /** Cada cuántas preguntas normales aparece una bonus (0 = sin bonus). */
  bonusEvery: number
  /** Nombre de la categoría de las preguntas bonus (no va en la ruleta). */
  bonusCategory: string
}

/** true si la ronda (1, 2, 3…) es una pregunta bonus: la 11, la 22, la 33… */
export function isBonusRound(roundNumber: number, rules: Rules): boolean {
  return rules.bonusEvery > 0 && roundNumber > 0 && roundNumber % (rules.bonusEvery + 1) === 0
}

/**
 * Avance hacia la próxima pregunta bonus, para el contador.
 * `hechas`: preguntas normales ya respondidas en el tramo actual (0 a bonusEvery).
 * `faltan`: preguntas normales que quedan antes del bonus (0 = la próxima es bonus).
 * null si ya no quedan bonus en la partida.
 */
export function bonusProgress(
  roundsPlayed: number,
  rules: Rules,
): { hechas: number; faltan: number } | null {
  if (rules.bonusEvery <= 0) {
    return null
  }
  const tramo = rules.bonusEvery + 1
  const proximoBonus = (Math.floor(roundsPlayed / tramo) + 1) * tramo
  if (proximoBonus > rules.totalRounds) {
    return null
  }
  const hechas = roundsPlayed % tramo
  return { hechas, faltan: rules.bonusEvery - hechas }
}

interface CatalogOption {
  id: number
  label: string
  correct: boolean
}

interface CatalogQuestion {
  id: number
  categoryId: number
  prompt: string
  fact: string
  image?: string
  imageAlt?: string
  options: CatalogOption[]
}

export interface CatalogCategory extends Category {
  questions: CatalogQuestion[]
}


export type RandomFn = () => number

/** Hash FNV-1a de 32 bits (positivo): da IDs estables a partir del contenido. */
function hashTexto(texto: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return (h >>> 0) || 1
}

/**
 * Convierte el archivo de preguntas en un catálogo con IDs.
 * Los IDs salen del CONTENIDO (categoría, texto e imagen), no del orden: así
 * agregar o mover preguntas no rompe las partidas guardadas.
 */
export function buildCatalog(source: CategoriaFuente[]): CatalogCategory[] {
  const usados = new Set<number>()
  const idUnico = (clave: string) => {
    const id = hashTexto(clave)
    if (usados.has(id)) {
      throw new Error(`ID repetido en el banco de preguntas (${clave}). ¿Hay una pregunta duplicada?`)
    }
    usados.add(id)
    return id
  }

  return source.map((categoria, index) => {
    const id = index + 1
    const questions = categoria.preguntas.map((p) => {
      if (p.opciones.length < 2) {
        throw new Error(`La pregunta "${p.pregunta}" necesita al menos 2 opciones.`)
      }
      const clave = `${categoria.nombre}|${p.pregunta}|${p.imagen ?? ''}`
      return {
        id: idUnico(clave),
        categoryId: id,
        prompt: p.pregunta,
        fact: p.dato,
        image: p.imagen,
        imageAlt: p.imagenAlt,
        // La primera opción del archivo es la correcta.
        options: p.opciones.map((label, i) => ({
          id: idUnico(`${clave}#${label}`),
          label,
          correct: i === 0,
        })),
      }
    })
    return {
      id,
      name: categoria.nombre,
      color: categoria.color,
      questionCount: questions.length,
      questions,
    }
  })
}

/** Categorías de la ruleta: con preguntas y sin la categoría bonus. */
export function playableCategories(catalog: CatalogCategory[], bonusCategory = ''): Category[] {
  return catalog
    .filter((category) => category.questions.length > 0 && category.name !== bonusCategory)
    .map(({ id, name, color, questionCount }) => ({ id, name, color, questionCount }))
}

function shuffle<T>(items: T[], random: RandomFn): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pick<T>(items: T[], random: RandomFn): T {
  return items[Math.floor(random() * items.length)]
}

export interface GameSession {
  /** Identificador único y estable de la partida (se usa también en el ranking). */
  runId: string
  rules: Rules
  /** Categorías de la ruleta (sin la bonus). */
  catalog: CatalogCategory[]
  /** Categoría de las preguntas bonus (null si no tiene preguntas). */
  bonus: CatalogCategory | null
  categories: Category[]
  usedQuestionIds: Set<number>
  roundsPlayed: number
  correctAnswers: number
  /** Suma del tiempo usado en cada respuesta (ms). */
  totalAnswerMs: number
  /** Resultado de cada pregunta respondida (true = correcta), en orden. */
  history: boolean[]
  current: {
    round: Round
    question: CatalogQuestion
    answered: boolean
    /** true cuando la pregunta ya se mostró y su reloj está corriendo. */
    timerStarted: boolean
  } | null
  random: RandomFn
}

export function createSession(
  catalog: CatalogCategory[],
  rules: Rules,
  random: RandomFn = Math.random,
): GameSession {
  const categories = playableCategories(catalog, rules.bonusCategory)
  if (categories.length === 0) {
    throw new Error('Todavía no hay preguntas cargadas.')
  }
  const bonus = catalog.find(
    (category) => category.name === rules.bonusCategory && category.questions.length > 0,
  )
  return {
    runId: nuevoId(random),
    rules,
    catalog: catalog.filter(
      (category) => category.questions.length > 0 && category.name !== rules.bonusCategory,
    ),
    bonus: bonus ?? null,
    categories,
    usedQuestionIds: new Set(),
    roundsPlayed: 0,
    correctAnswers: 0,
    totalAnswerMs: 0,
    history: [],
    current: null,
    random,
  }
}

/** UUID v4 (formato que exige la base del ranking). */
function nuevoId(random: RandomFn): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(random() * 16)
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/** Gira la ruleta: elige categoría y pregunta para la próxima ronda. */
export function spinRound(session: GameSession, now: number = ahora()): Round {
  if (session.roundsPlayed >= session.rules.totalRounds) {
    throw new Error('La partida ya terminó.')
  }
  if (session.current && !session.current.answered) {
    return session.current.round
  }

  const roundNumber = session.roundsPlayed + 1
  // Las rondas bonus salen de la categoría bonus (si no tiene preguntas, se juega normal).
  const esBonus = isBonusRound(roundNumber, session.rules) && session.bonus !== null
  const libres = (category: CatalogCategory) =>
    category.questions.filter((q) => !session.usedQuestionIds.has(q.id))

  let category: CatalogCategory
  let candidatas: CatalogQuestion[]
  if (esBonus) {
    category = session.bonus!
    candidatas = libres(category)
    // Si ya salieron todas las bonus, se permite repetirlas.
    if (candidatas.length === 0) {
      candidatas = category.questions
    }
  } else {
    let available = session.catalog.filter((c) => libres(c).length > 0)
    if (available.length === 0) {
      // Si hay menos preguntas que rondas, se permite repetir (solo las normales).
      for (const c of session.catalog) {
        c.questions.forEach((q) => session.usedQuestionIds.delete(q.id))
      }
      available = session.catalog
    }
    category = pick(available, session.random)
    candidatas = libres(category)
  }
  const question = pick(candidatas, session.random)
  session.usedQuestionIds.add(question.id)

  const round: Round = {
    roundId: `r${roundNumber}-${question.id}`,
    roundNumber,
    totalRounds: session.rules.totalRounds,
    category: {
      id: category.id,
      name: category.name,
      color: category.color,
      questionCount: category.questionCount,
    },
    ...(esBonus ? { bonus: true } : {}),
    question: {
      id: question.id,
      prompt: question.prompt,
      ...(question.image ? { image: question.image, imageAlt: question.imageAlt } : {}),
      options: shuffle(question.options, session.random).map(({ id, label }) => ({ id, label })),
    },
    expiresAt: new Date(now + session.rules.questionSeconds * 1000).toISOString(),
  }

  session.current = { round, question, answered: false, timerStarted: false }
  return round
}

/**
 * Arranca el reloj de la pregunta cuando realmente se muestra (después de la
 * animación de la ruleta), para que el jugador tenga el tiempo completo.
 */
export function startQuestionTimer(session: GameSession, now: number = ahora()): Round | null {
  const current = session.current
  if (!current || current.answered) {
    return null
  }
  // Si la pregunta ya se había mostrado, el reloj NO se reinicia (evita trampas
  // saliendo al menú y volviendo para tener tiempo extra).
  if (current.timerStarted) {
    return current.round
  }
  current.timerStarted = true
  current.round = {
    ...current.round,
    expiresAt: new Date(now + session.rules.questionSeconds * 1000).toISOString(),
  }
  return current.round
}

/** Registra la respuesta (o `null` si se acabó el tiempo). */
export function answerRound(
  session: GameSession,
  optionId: number | null,
  now: number = ahora(),
): AnswerResult {
  const current = session.current
  if (!current || current.answered) {
    throw new Error('No hay una pregunta pendiente de respuesta.')
  }

  const correctOption = current.question.options.find((option) => option.correct)!
  // Mismo plazo que usa la pantalla para el envío automático: al llegar a
  // cero se terminó el tiempo, sin margen extra (todo corre en el navegador).
  const expired = now >= Date.parse(current.round.expiresAt)
  const timedOut = optionId === null || expired
  const correct = !timedOut && optionId === correctOption.id

  // Tiempo usado: desde que apareció la pregunta hasta la respuesta (tope: el límite).
  const limitMs = session.rules.questionSeconds * 1000
  const startedAt = Date.parse(current.round.expiresAt) - limitMs
  const usedMs = timedOut ? limitMs : Math.min(limitMs, Math.max(0, now - startedAt))
  session.totalAnswerMs += usedMs

  current.answered = true
  session.roundsPlayed++
  if (correct) {
    session.correctAnswers++
  }
  session.history.push(correct)

  return {
    roundId: current.round.roundId,
    correct,
    timedOut,
    selectedOptionId: timedOut ? null : optionId,
    correctOptionId: correctOption.id,
    correctOptionLabel: correctOption.label,
    fact: current.question.fact,
    correctAnswers: session.correctAnswers,
    roundsPlayed: session.roundsPlayed,
    totalRounds: session.rules.totalRounds,
    lastRound: session.roundsPlayed >= session.rules.totalRounds,
  }
}

/* ------------------------------------------------- guardar / retomar partida */

/** Versión serializable de una partida en curso (para guardarla en el navegador). */
export interface SessionSnapshot {
  /** 2: IDs de preguntas estables (por contenido). */
  version: 2
  runId: string
  rules: Rules
  usedQuestionIds: number[]
  roundsPlayed: number
  correctAnswers: number
  totalAnswerMs: number
  history: boolean[]
  current: {
    round: Round
    questionId: number
    answered: boolean
    timerStarted: boolean
  } | null
}

export function snapshotSession(session: GameSession): SessionSnapshot {
  const current = session.current
  return {
    version: 2,
    rules: { ...session.rules },
    usedQuestionIds: [...session.usedQuestionIds],
    roundsPlayed: session.roundsPlayed,
    correctAnswers: session.correctAnswers,
    totalAnswerMs: session.totalAnswerMs,
    history: [...session.history],
    runId: session.runId,
    current: current
      ? {
          round: current.round,
          questionId: current.question.id,
          answered: current.answered,
          timerStarted: current.timerStarted,
        }
      : null,
  }
}

function mismasReglas(a: Rules, b: Rules): boolean {
  return (
    a.totalRounds === b.totalRounds &&
    a.questionSeconds === b.questionSeconds &&
    a.bonusEvery === b.bonusEvery &&
    a.bonusCategory === b.bonusCategory
  )
}

const esEntero = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0

/** Comprueba que la ronda guardada muestre exactamente la pregunta actual del catálogo. */
function rondaCoincide(round: unknown, question: CatalogQuestion): round is Round {
  if (!round || typeof round !== 'object') {
    return false
  }
  const r = round as Round
  if (
    typeof r.roundId !== 'string' ||
    !esEntero(r.roundNumber) ||
    !r.category ||
    typeof r.category.name !== 'string' ||
    typeof r.expiresAt !== 'string' ||
    Number.isNaN(Date.parse(r.expiresAt)) ||
    !r.question ||
    r.question.prompt !== question.prompt ||
    (r.question.image ?? '') !== (question.image ?? '') ||
    !Array.isArray(r.question.options) ||
    r.question.options.length !== question.options.length
  ) {
    return false
  }
  // Mismas opciones (id y texto), aunque estén en otro orden.
  return r.question.options.every((opcion) =>
    question.options.some((o) => o.id === opcion?.id && o.label === opcion?.label),
  )
}

/**
 * Reconstruye una partida guardada. Devuelve null si el dato no sirve
 * (formato viejo, reglas distintas, datos incompletos o inconsistentes).
 */
export function restoreSession(
  catalog: CatalogCategory[],
  rules: Rules,
  snapshot: unknown,
  random: RandomFn = Math.random,
): GameSession | null {
  try {
    return restaurar(catalog, rules, snapshot, random)
  } catch {
    // Un guardado roto nunca debe impedir que cargue la app.
    return null
  }
}

function restaurar(
  catalog: CatalogCategory[],
  rules: Rules,
  snapshot: unknown,
  random: RandomFn,
): GameSession | null {
  if (!snapshot || typeof snapshot !== 'object') {
    return null
  }
  const snap = snapshot as SessionSnapshot
  if (
    snap.version !== 2 ||
    !snap.rules ||
    !mismasReglas(snap.rules, rules) ||
    !Array.isArray(snap.history) ||
    !snap.history.every((h) => typeof h === 'boolean') ||
    !Array.isArray(snap.usedQuestionIds) ||
    !snap.usedQuestionIds.every(esEntero) ||
    !esEntero(snap.roundsPlayed) ||
    !esEntero(snap.correctAnswers) ||
    typeof snap.totalAnswerMs !== 'number' ||
    !Number.isFinite(snap.totalAnswerMs) ||
    snap.totalAnswerMs < 0 ||
    snap.history.length !== snap.roundsPlayed ||
    snap.history.filter(Boolean).length !== snap.correctAnswers ||
    snap.roundsPlayed > rules.totalRounds
  ) {
    return null
  }

  let session: GameSession
  try {
    session = createSession(catalog, rules, random)
  } catch {
    return null
  }
  session.usedQuestionIds = new Set(snap.usedQuestionIds)
  session.roundsPlayed = snap.roundsPlayed
  session.correctAnswers = snap.correctAnswers
  session.totalAnswerMs = snap.totalAnswerMs
  session.history = [...snap.history]
  // Partidas guardadas sin id válido reciben uno nuevo.
  if (typeof snap.runId === 'string' && UUID.test(snap.runId)) {
    session.runId = snap.runId
  }

  const current = snap.current
  if (current && typeof current === 'object') {
    // Se busca la pregunta y se verifica que siga siendo idéntica
    // (por si cambió el archivo de preguntas entre medio). Si cambió,
    // se descarta esa ronda y el jugador vuelve a girar la ruleta.
    const question = [...session.catalog, ...(session.bonus ? [session.bonus] : [])]
      .flatMap((category) => category.questions)
      .find((q) => q.id === current.questionId)
    if (question && rondaCoincide(current.round, question)) {
      session.current = {
        round: current.round,
        question,
        answered: current.answered === true,
        timerStarted: current.timerStarted === true,
      }
    }
  }
  return session
}

/** Pantalla en la que hay que retomar una partida guardada. */
export function resumePhase(session: GameSession): 'wheel' | 'question' | 'finished' {
  if (session.roundsPlayed >= session.rules.totalRounds) {
    return 'finished'
  }
  const current = session.current
  // Pregunta ya mostrada y sin responder: se vuelve a ella con el reloj que siguió corriendo.
  if (current && !current.answered && current.timerStarted) {
    return 'question'
  }
  return 'wheel'
}

export function finishGame(session: GameSession): GameResult {
  return {
    correctAnswers: session.correctAnswers,
    totalRounds: session.rules.totalRounds,
    totalMs: session.totalAnswerMs,
  }
}
