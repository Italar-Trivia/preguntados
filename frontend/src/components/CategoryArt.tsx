import type { JSX, SVGProps } from 'react'
import { useId } from 'react'
import './categoryArt.css'

export interface CategoryArtProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  categoria: string
  animado?: boolean
}

function Pelota() {
  return (
    <g className="cat-art-salto">
      <g className="cat-art-pelota">
        <circle cx="50" cy="50" r="38" fill="#fffbeb" />
        <path d="M18 62a34 34 0 0 0 63 1c-21 14-44 15-63-1Z" fill="#dbd8f6" stroke="none" />
        <path d="M49 38V23m12 24 18-7M58 59l10 15M42 59 31 74m7-27-17-7" fill="none" strokeWidth="3.5" />
        <path d="m37 46 13-10 14 10-5 16H41Z" fill="#5736ae" />
        <path d="m36 15 14-3 14 3-5 9H41Zm46 15 5 13-1 13-10-8 1-11ZM18 30l-5 13 1 13 10-8-1-11Zm6 48 4-9 13 5 5 14a38 38 0 0 1-22-10Zm52 0-4-9-13 5-5 14a38 38 0 0 0 22-10Z" fill="#7657db" strokeWidth="3" />
        <path d="M29 31q5-6 11-8" fill="none" stroke="#fff" strokeWidth="3" />
      </g>
    </g>
  )
}

function Tractor() {
  return (
    <>
      <g className="cat-art-humo" fill="#fff6d4" strokeWidth="3">
        <circle cx="74" cy="25" r="5" />
        <circle cx="84" cy="15" r="7" />
      </g>
      <g className="cat-art-tractor">
        <path d="M21 54V34q0-5 5-5h21q4 0 6 5l7 22Z" fill="#a0ecf7" />
        <path d="M29 49V37h13l5 12Z" fill="#e6fcff" stroke="none" />
        <path d="M17 29h36" fill="none" stroke="#1d1440" strokeWidth="8" />
        <path d="M70 52V37h5" fill="none" strokeWidth="6" />
        <path d="M14 63q0-10 10-10h31l6-6h21q6 0 6 6v17l-10 6H18Z" fill="#fbb83e" />
        <path d="M53 67h31l-6 8H49Z" fill="#ed792c" stroke="none" />
        <path d="M74 56h10m-12 6h12" strokeWidth="3" />
        <g className="cat-art-rueda">
          <circle cx="29" cy="72" r="16" fill="#44365e" />
          <circle cx="29" cy="72" r="7" fill="#ffdd68" strokeWidth="3" />
          <path d="m21 61 2 3m14 16 2 2" stroke="#bdaed2" strokeWidth="2.5" />
        </g>
        <g className="cat-art-rueda">
          <circle cx="75" cy="78" r="10" fill="#44365e" />
          <path d="m73 76 4 4" stroke="#ffdd68" strokeWidth="4" />
        </g>
      </g>
    </>
  )
}

function Libro() {
  return (
    <>
      <path className="cat-art-destello" d="M75 7q1 8 9 9-8 1-9 9-1-8-9-9 8-1 9-9Z" fill="#ffdd5a" strokeWidth="3" />
      <path d="M10 35q24-10 40 2 16-12 40-2v47q-24-9-40 4-16-13-40-4Z" fill="#42d7c1" />
      <path d="M16 29q19-8 34 5 15-13 34-5v44q-19-7-34 7-15-14-34-7Z" fill="#fff0b8" />
      <path d="M50 35v44m-26-36q8-1 17 4m-17 8q8-1 17 4m18-12q9-5 17-4m-17 16q9-5 17-4" fill="none" strokeWidth="3" />
      <path className="cat-art-pagina" d="M50 34q14-17 30-12v44q-16-2-30 14Z" fill="#fffaf0" />
    </>
  )
}

function Planeta({ recorte }: { recorte: string }) {
  return (
    <>
      <defs>
        <clipPath id={recorte}><circle cx="50" cy="50" r="32" /></clipPath>
      </defs>
      <circle cx="50" cy="50" r="32" fill="#2181ef" />
      <g clipPath={`url(#${recorte})`}>
        <circle cx="43" cy="43" r="31" fill="#59d9ff" stroke="none" />
        <g className="cat-art-continentes" fill="#8be14b" strokeWidth="3">
          <path d="m12 31 18-12 13 3 5 10-10 5-4 10-10 4-9-7Zm23 20 12 2 10 9-7 8-2 12-8 5-2-17-6-10Zm22-28 16-6 15 10 3 16-11-1-7 8-10-3-6 8-7-6 5-11-5-5Zm12 41 9-7 11 5-2 9-12 3Z" />
        </g>
        <path d="M24 39q3-8 10-13" stroke="#f5ffff" strokeWidth="3" fill="none" />
      </g>
      <g className="cat-art-orbita">
        <path d="M80 44c12-2 16 2 11 8-8 10-34 20-56 24C13 80 3 75 10 67l9-7" fill="none" strokeWidth="7" />
        <path d="M80 44c12-2 16 2 11 8-8 10-34 20-56 24C13 80 3 75 10 67l9-7" fill="none" stroke="#fff1a2" strokeWidth="3" />
        <path d="m70 17 9 5 10-6q5-2 5 2l-8 9 2 10-5 1-5-7-6 3-4-4 6-5-8-5Z" fill="#ffb84a" strokeWidth="3" />
      </g>
    </>
  )
}

function Matraz() {
  return (
    <>
      <g className="cat-art-espuma" fill="#c3ff8c" strokeWidth="3">
        <circle cx="49" cy="13" r="6" />
        <circle cx="63" cy="8" r="4" />
        <circle cx="69" cy="27" r="5" />
      </g>
      <path d="M42 27h16v20l21 28q8 13-7 14H28q-15-1-7-14l21-28Z" fill="#bef4ff" />
      <path d="M32 65q10-7 19 0t17 0l9 13q4 8-6 8H29q-10 0-6-8Z" fill="#95e854" strokeWidth="3" />
      <path d="M25 80q19-3 27 0t23 0l-3 5H28Z" fill="#55bb62" stroke="none" />
      <path d="m29 71 10-14" fill="none" stroke="#fff" strokeWidth="4" />
      <rect x="37" y="23" width="26" height="9" rx="4" fill="#ecffff" />
      <g className="cat-art-burbujas" fill="#eaffae" strokeWidth="2.5">
        <circle cx="43" cy="75" r="4" />
        <circle cx="58" cy="70" r="3" />
      </g>
    </>
  )
}

function Musica() {
  return (
    <>
      <g className="cat-art-latido">
        {/* Giro y escala con pivote fijo en el centro: así la guitarra entra entera y no se corre al animarse. */}
        <g style={{ transformBox: 'view-box', transformOrigin: '50px 50px', transform: 'rotate(22deg) scale(0.84)' }}>
          <path d="M50 40c-12 0-18 6-17 13 0 5 4 8 0 12-5 5-7 9-7 15 0 12 10 17 24 17s24-5 24-17c0-6-2-10-7-15-4-4 0-7 0-12 1-7-5-13-17-13Z" fill="#ffab49" />
          <path d="M29 82c6 9 34 12 42-4v2c0 10-8 14-21 14-12 0-19-3-21-12Z" fill="#c45a30" stroke="none" />
          <path d="M39 51q1-4 5-5M33 77q1-4 5-7" fill="none" stroke="#ffe29b" strokeWidth="3" />
          <circle cx="50" cy="62" r="8" fill="#1d1440" stroke="#ffe29b" strokeWidth="2.5" />
          <rect x="44" y="19" width="12" height="36" rx="2" fill="#9c4e37" strokeWidth="3.5" />
          <path d="M45 30h10m-10 8h10m-10 8h10" stroke="#eab676" strokeWidth="1.5" />
          <path d="M39 9h22M39 17h22M39 24h22" strokeWidth="3" />
          <rect x="42" y="4" width="16" height="24" rx="4" fill="#dc713b" strokeWidth="3.5" />
          <rect x="39" y="76" width="22" height="7" rx="2.5" fill="#542b35" strokeWidth="2.5" />
          <path className="cat-art-cuerdas" d="M46 12v67m1.6-62v62m1.6-56v56m1.6-56v56m1.6-62v62m1.6-67v67" fill="none" stroke="#fff2c4" strokeWidth=".65" opacity=".84" />
        </g>
      </g>
      <path className="cat-art-notas" d="M19 20v13c-4-2-9 0-9 4 0 5 10 5 10-1V25l10-3v8c-4-2-9 0-9 4 0 5 10 5 10-1V16Z" fill="#63e2da" strokeWidth="2.5" />
    </>
  )
}

function Maletin() {
  return (
    <g className="cat-art-maletin">
      <path className="cat-art-maletin-fuelle" d="m14 59 9-19h54l9 19Z" fill="#492133" opacity="0" />
      <g className="cat-art-maletin-tapa">
        <path d="M36 42V31q0-7 7-7h14q7 0 7 7v11h-8V32H44v10Z" fill="#e6a368" />
        <path d="M14 60v-9q0-11 11-11h50q11 0 11 11v9Z" fill="#c56a48" />
        <path d="M23 49q1-4 6-4h17" fill="none" stroke="#ffbd83" strokeWidth="3.5" />
      </g>
      <path d="M14 59h72v17q0 11-11 11H25q-11 0-11-11Z" fill="#953f40" />
      <path d="M18 74q2 7 10 7h44q8 0 10-7v3q0 7-8 7H26q-8 0-8-7Z" fill="#71303d" stroke="none" />
      <path d="M25 76h50" stroke="#f3ac76" strokeWidth="2.5" strokeDasharray="3 4" />
      <g fill="#ffcf58" strokeWidth="3">
        <rect x="26" y="54" width="12" height="14" rx="3" />
        <rect x="62" y="54" width="12" height="14" rx="3" />
      </g>
      <g className="cat-art-maletin-premio" opacity="0">
        <g className="cat-art-maletin-destello" fill="#fff098" strokeWidth="2.5">
          <path d="M17 23q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7Z" />
          <path d="M82 8q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9Z" />
          <circle cx="27" cy="13" r="2.5" fill="#ffcf58" />
        </g>
        <g strokeWidth="3">
          <circle cx="51" cy="25" r="17" fill="#ffcf58" />
          <path d="M39 22q4-8 12-8" fill="none" stroke="#fff4b4" />
          <path d="M40 26h10m-5-5v10m10-9 4-4v14" fill="none" />
        </g>
      </g>
    </g>
  )
}

function Pregunta() {
  return (
    <>
      <circle cx="50" cy="50" r="37" fill="#8561e0" />
      <path d="M18 61a34 34 0 0 0 63 2c-17 12-44 14-63-2Z" fill="#6241bd" stroke="none" />
      <g className="cat-art-latido" fill="#ffed9c" strokeWidth="3">
        <path d="M36 37c0-9 7-14 15-14 10 0 16 6 16 14 0 7-4 10-8 13-3 2-4 5-4 8H44c0-7 3-11 7-14 3-2 5-4 5-7 0-2-2-4-5-4s-5 2-5 5Z" />
        <circle cx="49.5" cy="70" r="6" />
      </g>
    </>
  )
}

export function CategoryArt({ categoria, animado = false, ...props }: CategoryArtProps): JSX.Element {
  const recorte = useId()
  const nombre = categoria.normalize('NFD').replace(/\p{M}/gu, '').trim().toLowerCase()
  let dibujo: JSX.Element

  switch (nombre) {
    case 'deportes': dibujo = <Pelota />; break
    case 'agricultura': dibujo = <Tractor />; break
    case 'cultura general': dibujo = <Libro />; break
    case 'paises': dibujo = <Planeta recorte={recorte} />; break
    case 'ciencia': dibujo = <Matraz />; break
    case 'musica': dibujo = <Musica />; break
    case 'nuestra empresa': dibujo = <Maletin />; break
    default: dibujo = <Pregunta />
  }

  return (
    <svg data-categoria={categoria} data-animado={animado} {...props} viewBox="0 0 100 100">
      <g className={animado ? 'cat-art-animado' : undefined} stroke="#1d1440" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        {dibujo}
      </g>
    </svg>
  )
}
