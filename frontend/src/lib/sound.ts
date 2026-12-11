/**
 * Efectos de sonido sintetizados con Web Audio API.
 * No usa archivos de audio: cada sonido se genera en el momento, así que la
 * app sigue siendo 100 % estática y liviana.
 *
 * Los navegadores solo permiten reproducir audio después de una interacción
 * del usuario: por eso `unlockAudio()` se llama desde los clics (Jugar, Girar).
 */

const STORAGE_KEY = 'preguntados.sonido'

let ctx: AudioContext | null = null
let master: GainNode | null = null
let noiseBuffer: AudioBuffer | null = null
let muted = readMuted()
const listeners = new Set<() => void>()

function readMuted(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'off'
  } catch {
    return false
  }
}

/* ------------------------------------------------------- estado de silencio */

export function isMuted(): boolean {
  return muted
}

export function setMuted(value: boolean): void {
  muted = value
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? 'off' : 'on')
  } catch {
    // Sin localStorage (modo privado): el estado vale solo para esta visita.
  }
  if (master && ctx) {
    master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.02)
  }
  listeners.forEach((listener) => listener())
}

export function subscribeMuted(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/* ------------------------------------------------------------ inicialización */

/** Crea/reanuda el contexto de audio. Llamar dentro de un clic del usuario. */
export function unlockAudio(): void {
  if (typeof window === 'undefined') {
    return
  }
  if (!ctx) {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtor) {
      return
    }
    ctx = new AudioCtor()
    master = ctx.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') {
    void ctx.resume()
  }
}

function ready(): AudioContext | null {
  if (!ctx || !master || muted || ctx.state !== 'running') {
    return null
  }
  return ctx
}

/* ---------------------------------------------------------------- primitivas */

interface ToneOptions {
  freq: number
  type?: OscillatorType
  /** Segundos desde ahora. */
  at?: number
  dur?: number
  vol?: number
  slideTo?: number
  attack?: number
  /** Filtro pasa-bajos opcional (Hz). */
  lowpass?: number
}

function tone({
  freq,
  type = 'sine',
  at = 0,
  dur = 0.15,
  vol = 0.25,
  slideTo,
  attack = 0.005,
  lowpass,
}: ToneOptions): void {
  const audio = ready()
  if (!audio || !master) {
    return
  }
  const start = audio.currentTime + at
  const osc = audio.createOscillator()
  const gain = audio.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, start)
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur)
  }

  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(vol, start + attack)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)

  let node: AudioNode = osc
  if (lowpass) {
    const filter = audio.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = lowpass
    osc.connect(filter)
    node = filter
  }
  node.connect(gain)
  gain.connect(master)

  osc.start(start)
  osc.stop(start + dur + 0.05)
}

function noise({
  at = 0,
  dur = 0.4,
  vol = 0.2,
  from = 400,
  to = 3000,
  q = 1.2,
}: {
  at?: number
  dur?: number
  vol?: number
  from?: number
  to?: number
  q?: number
}): void {
  const audio = ready()
  if (!audio || !master) {
    return
  }
  if (!noiseBuffer) {
    noiseBuffer = audio.createBuffer(1, audio.sampleRate, audio.sampleRate)
    const data = noiseBuffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) {
      data[i] = Math.random() * 2 - 1
    }
  }
  const start = audio.currentTime + at
  const source = audio.createBufferSource()
  source.buffer = noiseBuffer
  const filter = audio.createBiquadFilter()
  filter.type = 'bandpass'
  filter.Q.value = q
  filter.frequency.setValueAtTime(from, start)
  filter.frequency.exponentialRampToValueAtTime(to, start + dur)
  const gain = audio.createGain()
  gain.gain.setValueAtTime(0.0001, start)
  gain.gain.exponentialRampToValueAtTime(vol, start + dur * 0.3)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(master)
  source.start(start)
  source.stop(start + dur + 0.05)
}

/* ------------------------------------------------------------------- efectos */

/** Clic suave de botón. */
export function playClick(): void {
  tone({ freq: 660, type: 'triangle', dur: 0.08, vol: 0.18, slideTo: 990 })
}

/** Arranque de la ruleta: un "whoosh". */
export function playSpinStart(): void {
  noise({ dur: 0.55, vol: 0.22, from: 300, to: 2600 })
  tone({ freq: 220, type: 'triangle', dur: 0.35, vol: 0.12, slideTo: 520 })
}

/** Tic de la ruleta al pasar por cada gajo. */
export function playTick(): void {
  tone({ freq: 2100, type: 'square', dur: 0.025, vol: 0.07, lowpass: 3800 })
  tone({ freq: 900, type: 'triangle', dur: 0.03, vol: 0.08 })
}

/** Salió una categoría: arpegio brillante ascendente. */
export function playCategory(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5]
  notes.forEach((freq, i) => {
    tone({ freq, type: 'triangle', at: i * 0.075, dur: 0.22, vol: 0.2 })
    tone({ freq: freq * 2, type: 'sine', at: i * 0.075, dur: 0.18, vol: 0.06 })
  })
  tone({ freq: 1567.98, type: 'sine', at: 0.32, dur: 0.5, vol: 0.12 })
}

function cuerdaPulsada(freq: number, at: number, volumen: number): void {
  tone({ freq, at, type: 'triangle', dur: 1.1, vol: volumen, attack: 0.003 })
  tone({ freq, at, type: 'sawtooth', lowpass: 1800, dur: 0.24, vol: volumen * 0.55, attack: 0.002 })
}

/** Sonido característico de la categoría que salió (≈1-1,8 s). */
export function playCategorySound(categoria: string): void {
  if (!ready()) {
    return
  }

  const nombre = categoria.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
  switch (nombre) {
    case 'deportes':
      // Trino del silbato y rebotes cada vez más juntos.
      for (const [i, freq] of [1510, 1770, 1530, 1810, 1560, 1840].entries()) {
        tone({ freq, at: i * 0.064, dur: 0.09, vol: 0.105, slideTo: freq * 1.06 })
      }
      for (const [i, at] of [0.56, 0.82, 1.01, 1.15].entries()) {
        tone({ freq: 165, slideTo: 60, type: 'triangle', at, dur: 0.12, vol: 0.16 - i * 0.025 })
      }
      break
    case 'agricultura':
      for (const [i, at] of [0, 0.22, 0.41, 0.57, 0.71, 0.83, 0.94].entries()) {
        tone({ freq: 63 + i * 4, type: 'sawtooth', lowpass: 410, at, dur: 0.17, vol: 0.16 })
        noise({ at, dur: 0.14, vol: 0.15, from: 450, to: 170, q: 0.8 })
      }
      tone({ freq: 285, type: 'sawtooth', lowpass: 1050, at: 1.08, dur: 0.34, vol: 0.16, attack: 0.025 })
      tone({ freq: 359, type: 'triangle', at: 1.08, dur: 0.29, vol: 0.06 })
      break
    case 'cultura general':
      for (const [i, at] of [0, 0.18, 0.39, 0.62].entries()) {
        noise({ at, dur: 0.21, vol: 0.23, from: 3300 - i * 250, to: 800, q: 0.65 })
      }
      tone({ freq: 1046.5, at: 0.87, dur: 0.62, vol: 0.17 })
      tone({ freq: 2093, at: 0.87, dur: 0.24, vol: 0.035 })
      break
    case 'paises':
      noise({ dur: 0.43, vol: 0.20, from: 300, to: 2300, q: 0.65 })
      noise({ at: 0.24, dur: 0.59, vol: 0.22, from: 2300, to: 320, q: 0.65 })
      for (const [i, freq] of [587.33, 739.99, 880].entries()) {
        tone({ freq, type: 'triangle', at: 0.69 + i * 0.13, dur: 0.44, vol: 0.12 })
      }
      break
    case 'ciencia':
      for (const [i, at] of [0, 0.22, 0.39, 0.56, 0.70, 0.82, 0.94].entries()) {
        const freq = 165 + i * 37 + Math.random() * 100
        tone({ freq, slideTo: freq * 2.15, at, dur: 0.18, vol: 0.11, attack: 0.016 })
      }
      tone({ freq: 490, slideTo: 92, at: 1.09, dur: 0.18, vol: 0.17 })
      noise({ at: 1.09, dur: 0.19, vol: 0.13, from: 1500, to: 260 })
      break
    case 'musica': {
      // Mi menor abierto, de la sexta cuerda a la primera, con un segundo rasgueo suave.
      const cuerdas = [82.41, 123.47, 164.81, 196, 246.94, 329.63]
      cuerdas.forEach((freq, i) => {
        cuerdaPulsada(freq, i * 0.018, 0.064)
        cuerdaPulsada(freq, 0.48 + (5 - i) * 0.023, 0.047)
      })
      break
    }
    case 'nuestra empresa':
      for (const [i, at] of [0.48, 0.59].entries()) {
        noise({ at, dur: 0.045, vol: 0.095, from: 3600, to: 1400 })
        tone({ freq: 650 + i * 100, slideTo: 300, type: 'triangle', at, dur: 0.065, vol: 0.11, attack: 0.002 })
      }
      for (const [i, freq] of [523.25, 659.25, 783.99, 1046.5].entries()) {
        const at = 0.71 + i * 0.095
        tone({ freq, type: 'triangle', at, dur: 0.32, vol: 0.135 })
        tone({ freq: freq * 2.01, at, dur: 0.22, vol: 0.04 })
      }
      for (const [i, freq] of [1318.51, 1567.98, 2093].entries()) {
        tone({ freq, at: 1.12 + i * 0.07, dur: 0.36, vol: 0.05 })
      }
      break
    default:
      playCategory()
  }
}

/** Respuesta correcta: "ding-ding" de campanita. */
export function playCorrect(): void {
  const bell = (freq: number, at: number) => {
    tone({ freq, type: 'sine', at, dur: 0.6, vol: 0.28 })
    tone({ freq: freq * 2.01, type: 'sine', at, dur: 0.35, vol: 0.08 })
    tone({ freq: freq * 3, type: 'triangle', at, dur: 0.15, vol: 0.04 })
  }
  bell(987.77, 0)
  bell(1318.51, 0.13)
}

/** Respuesta incorrecta: chicharra grave. */
export function playWrong(): void {
  tone({ freq: 170, type: 'sawtooth', dur: 0.5, vol: 0.18, slideTo: 120, lowpass: 1400 })
  tone({ freq: 176, type: 'square', dur: 0.5, vol: 0.1, slideTo: 124, lowpass: 900 })
}

/** Se acabó el tiempo: tres notas que bajan. */
export function playTimeout(): void {
  ;[587.33, 466.16, 349.23].forEach((freq, i) => {
    tone({ freq, type: 'square', at: i * 0.16, dur: 0.18, vol: 0.12, lowpass: 2000 })
  })
}

/** Reloj en los últimos segundos. `urgent` = último segundo. */
export function playClock(urgent = false): void {
  tone({ freq: urgent ? 1500 : 1100, type: 'square', dur: 0.04, vol: 0.09, lowpass: 2500 })
  tone({ freq: urgent ? 750 : 550, type: 'sine', dur: 0.06, vol: 0.1 })
}

/** ¡Ganaste!: fanfarria. */
export function playWin(): void {
  const lead: [number, number, number][] = [
    [523.25, 0, 0.14],
    [659.25, 0.14, 0.14],
    [783.99, 0.28, 0.14],
    [1046.5, 0.42, 0.3],
    [783.99, 0.74, 0.12],
    [1046.5, 0.88, 0.7],
  ]
  lead.forEach(([freq, at, dur]) => {
    tone({ freq, type: 'square', at, dur, vol: 0.1, lowpass: 3200 })
    tone({ freq, type: 'triangle', at, dur: dur + 0.05, vol: 0.18 })
  })
  // Acorde final.
  ;[523.25, 659.25, 783.99].forEach((freq) => {
    tone({ freq, type: 'triangle', at: 0.88, dur: 0.9, vol: 0.1 })
  })
  noise({ at: 0.86, dur: 0.6, vol: 0.06, from: 4000, to: 9000, q: 0.7 })
}

/** Perdiste: "wah-wah" triste. */
export function playLose(): void {
  const notes: [number, number][] = [
    [392, 0],
    [369.99, 0.32],
    [349.23, 0.64],
  ]
  notes.forEach(([freq, at]) => {
    tone({ freq, type: 'sawtooth', at, dur: 0.3, vol: 0.12, lowpass: 900 })
  })
  tone({ freq: 329.63, type: 'sawtooth', at: 0.96, dur: 0.8, vol: 0.12, slideTo: 300, lowpass: 800 })
}
