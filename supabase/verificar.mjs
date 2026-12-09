#!/usr/bin/env node
/**
 * Prueba de integración contra la base REAL de Supabase: verifica permisos,
 * reglas de datos, límites y funciones del admin. Deja la base como estaba
 * (borra las partidas de prueba con el PIN).
 *
 * Uso (PowerShell):
 *   $env:SUPABASE_URL='https://xxxx.supabase.co'
 *   $env:SUPABASE_ANON_KEY='sb_publishable_...'
 *   $env:ADMIN_PIN='...'
 *   node supabase/verificar.mjs
 *
 * OJO: suma 2 intentos fallidos de PIN (de 10 permitidos por IP cada 10 min).
 */
import { randomUUID } from 'node:crypto'

const URL_BASE = (process.env.SUPABASE_URL ?? '').replace(/\/+$/, '')
const KEY = process.env.SUPABASE_ANON_KEY ?? ''
const PIN = process.env.ADMIN_PIN ?? ''
if (!URL_BASE || !KEY || !PIN) {
  console.error('Faltan SUPABASE_URL, SUPABASE_ANON_KEY o ADMIN_PIN.')
  process.exit(2)
}

async function api(ruta, init = {}) {
  const r = await fetch(`${URL_BASE}/rest/v1/${ruta}`, {
    ...init,
    headers: { apikey: KEY, 'Content-Type': 'application/json', ...init.headers },
  })
  const texto = await r.text()
  let cuerpo = null
  try {
    cuerpo = texto ? JSON.parse(texto) : null
  } catch {
    cuerpo = texto
  }
  return { status: r.status, cuerpo }
}

const rpc = (f, params) => api(`rpc/${f}`, { method: 'POST', body: JSON.stringify(params) })
const alta = (fila) =>
  api('ranking', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify(fila) })

const sufijo = Math.random().toString(36).slice(2, 8)
const partida = (extra = {}) => ({
  id: randomUUID(),
  nombre: 'Prueba',
  apellido: `Verificacion ${sufijo}`,
  aciertos: 10,
  total: 30,
  tiempo_ms: 120000,
  ...extra,
})

let fallas = 0
function chequear(nombre, ok, detalle) {
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${nombre}${ok ? '' : ` → ${JSON.stringify(detalle)}`}`)
  if (!ok) fallas++
}

const creadas = []

// Lectura pública.
let r = await api('ranking?select=id&limit=1')
chequear('se puede leer el ranking', r.status === 200, r)

// No se puede leer el PIN ni los intentos.
r = await api('ranking_admin?select=*')
chequear('no se puede leer el hash del PIN', r.status >= 400, r)
r = await api('ranking_admin_intentos?select=*')
chequear('no se pueden leer los intentos', r.status >= 400, r)

// Alta válida.
const valida = partida()
r = await alta(valida)
chequear('se puede registrar una partida válida', r.status === 201, r)
if (r.status === 201) creadas.push(valida.id)

// Reintento con el mismo id → 409 23505.
r = await alta(valida)
chequear('reenviar el mismo id da 409/23505', r.status === 409 && r.cuerpo?.code === '23505', r)

// La fecha la pone el servidor (no se puede enviar).
r = await alta(partida({ fecha: '2000-01-01T00:00:00Z' }))
chequear('no se puede enviar la fecha oficial', r.status >= 400, r)

// Datos imposibles → 400 23514.
for (const [nombre, extra] of [
  ['más aciertos que preguntas', { aciertos: 31 }],
  ['total distinto de 30', { total: 100, aciertos: 50, tiempo_ms: 100000 }],
  ['tiempo cero', { tiempo_ms: 0 }],
  ['tiempo mayor a 15 s por pregunta', { tiempo_ms: 30 * 15000 + 1 }],
  ['nombre vacío', { nombre: '  ' }],
]) {
  r = await alta(partida({ apellido: `Otro ${nombre} ${sufijo}`, ...extra }))
  chequear(`rechaza: ${nombre}`, r.status === 400 && r.cuerpo?.code === '23514', r)
}

// Mismo jugador dos veces en menos de un minuto → 429.
r = await alta(partida())
chequear('frena al mismo jugador en menos de 1 minuto (429)', r.status === 429, r)

// No se puede modificar ni borrar directo.
r = await api(`ranking?id=eq.${valida.id}`, { method: 'PATCH', body: JSON.stringify({ aciertos: 30 }) })
chequear('no se puede modificar un puntaje', r.status >= 400, r)
r = await api(`ranking?id=eq.${valida.id}`, { method: 'DELETE' })
const sigue = await api(`ranking?select=id&id=eq.${valida.id}`)
chequear('no se puede borrar directo', Array.isArray(sigue.cuerpo) && sigue.cuerpo.length === 1, r)

// Funciones internas no expuestas.
r = await rpc('ranking_admin_validar', { p_pin: PIN })
chequear('la función interna de validación no está expuesta', r.status >= 400, r)

// PIN.
r = await rpc('ranking_admin_verificar', { p_pin: 'abc' })
chequear('PIN con formato inválido = incorrecto', r.cuerpo === 'incorrecto', r)
r = await rpc('ranking_admin_borrar', { p_pin: '000000000', p_id: valida.id })
const noBorro = await api(`ranking?select=id&id=eq.${valida.id}`)
chequear(
  'PIN incorrecto no borra',
  r.cuerpo === 'incorrecto' && Array.isArray(noBorro.cuerpo) && noBorro.cuerpo.length === 1,
  r,
)
r = await rpc('ranking_admin_verificar', { p_pin: PIN })
chequear('PIN correcto = ok', r.cuerpo === 'ok', r)

// Limpieza con el PIN.
for (const id of creadas) {
  r = await rpc('ranking_admin_borrar', { p_pin: PIN, p_id: id })
  chequear('el admin borra la partida de prueba', r.cuerpo === 'ok', r)
}
const quedan = await api(`ranking?select=id&apellido=like.*${sufijo}*`)
chequear('no quedaron partidas de prueba', Array.isArray(quedan.cuerpo) && quedan.cuerpo.length === 0, quedan)

console.log(fallas ? `\n${fallas} verificación(es) fallaron.` : '\nTodo en orden.')
process.exit(fallas ? 1 : 0)
