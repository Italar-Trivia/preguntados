/**
 * Fondo ilustrado de campo al atardecer: cielo, sol, lomas, surcos en
 * perspectiva, camino de tierra, molino, alambrado y árboles.
 * Es decorativo (aria-hidden) y se ancla abajo para que en pantallas
 * verticales se vea siempre el horizonte y el campo.
 */

const VANISH_X = 800
const VANISH_Y = 634

// Surcos: triángulos finos que convergen al punto de fuga.
const FURROWS = Array.from({ length: 44 }, (_, i) => -1600 + i * 110)

// Postes del alambrado, achicándose hacia el horizonte.
const POSTS = Array.from({ length: 13 }, (_, i) => {
  const t = i / 12
  return {
    x: t * 700,
    y: 724 - 62 * t,
    h: 42 - 30 * t,
    w: 7 - 4.5 * t,
  }
})

const STARS = [
  [120, 60, 1.6],
  [310, 140, 1.2],
  [520, 48, 1.4],
  [700, 120, 1],
  [930, 70, 1.5],
  [1110, 150, 1.1],
  [1290, 46, 1.3],
  [1470, 110, 1.6],
  [1560, 30, 1],
  [40, 200, 1],
  [860, 210, 0.9],
  [1380, 230, 1],
] as const

const BIRDS = [
  [1010, 380, 1],
  [1046, 360, 0.8],
  [1078, 392, 0.7],
  [430, 300, 0.9],
] as const

export function CampoBackdrop() {
  return (
    <svg
      className="campo-art"
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="campo-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b1530" />
          <stop offset="38%" stopColor="#262b52" />
          <stop offset="62%" stopColor="#7a4660" />
          <stop offset="82%" stopColor="#d9804a" />
          <stop offset="100%" stopColor="#f4bf68" />
        </linearGradient>
        <radialGradient id="campo-sun-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ffe3a3" stopOpacity="0.85" />
          <stop offset="35%" stopColor="#ffb766" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#ff9a4d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="campo-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3c5a2a" />
          <stop offset="45%" stopColor="#24391a" />
          <stop offset="100%" stopColor="#101b0c" />
        </linearGradient>
        <linearGradient id="campo-wheat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d9a84e" />
          <stop offset="100%" stopColor="#6e4f1d" />
        </linearGradient>
        <linearGradient id="campo-road" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b98d5f" />
          <stop offset="100%" stopColor="#4a3220" />
        </linearGradient>
        <clipPath id="campo-field-clip">
          <path d="M0 652 C 400 636, 1200 636, 1600 652 L1600 1000 L0 1000 Z" />
        </clipPath>
      </defs>

      {/* Cielo y estrellas */}
      <rect width="1600" height="700" fill="url(#campo-sky)" />
      <g fill="#fff8e6">
        {STARS.map(([x, y, r]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r={r} opacity={0.7} />
        ))}
      </g>

      {/* Sol */}
      <circle cx="1180" cy="600" r="300" fill="url(#campo-sun-glow)" />
      <circle cx="1180" cy="602" r="62" fill="#ffe1a0" />

      {/* Pájaros */}
      <g fill="none" stroke="#1b1426" strokeWidth="3" strokeLinecap="round" opacity="0.7">
        {BIRDS.map(([x, y, s]) => (
          <path
            key={`${x}-${y}`}
            d="M0 0 q 9 -9 18 0 q 9 -9 18 0"
            transform={`translate(${x} ${y}) scale(${s})`}
          />
        ))}
      </g>

      {/* Lomas lejanas */}
      <path
        d="M0 604 C 200 574, 420 588, 620 598 S 1000 572, 1220 592 S 1500 578, 1600 590 L1600 660 L0 660 Z"
        fill="#5a4258"
        opacity="0.85"
      />
      <path
        d="M0 628 C 260 602, 520 618, 760 624 S 1220 602, 1600 618 L1600 690 L0 690 Z"
        fill="#2f3b2c"
      />

      {/* Monte de árboles junto al sol */}
      <g fill="#1a2418">
        <circle cx="1330" cy="604" r="22" />
        <circle cx="1362" cy="594" r="30" />
        <circle cx="1398" cy="602" r="24" />
        <circle cx="1430" cy="596" r="28" />
        <circle cx="1462" cy="606" r="20" />
        <rect x="1300" y="604" width="190" height="22" />
      </g>

      {/* Campo con lotes y surcos */}
      <path d="M0 652 C 400 636, 1200 636, 1600 652 L1600 1000 L0 1000 Z" fill="url(#campo-field)" />
      <g clipPath="url(#campo-field-clip)">
        <polygon
          points={`${VANISH_X},${VANISH_Y} -900,1000 120,1000`}
          fill="url(#campo-wheat)"
          opacity="0.75"
        />
        <polygon
          points={`${VANISH_X},${VANISH_Y} 1900,1000 2600,1000`}
          fill="url(#campo-wheat)"
          opacity="0.45"
        />
        <g fill="#000000" opacity="0.2">
          {FURROWS.map((x) => (
            <polygon key={x} points={`${VANISH_X},${VANISH_Y} ${x},1000 ${x + 48},1000`} />
          ))}
        </g>
        {/* Camino de tierra */}
        <polygon
          points={`${VANISH_X - 4},${VANISH_Y} ${VANISH_X + 4},${VANISH_Y} 1290,1000 990,1000`}
          fill="url(#campo-road)"
          opacity="0.85"
        />
        <polygon
          points={`${VANISH_X},${VANISH_Y} ${VANISH_X + 2},${VANISH_Y} 1150,1000 1130,1000`}
          fill="#d8b384"
          opacity="0.25"
        />
      </g>

      {/* Ombú solitario (a la derecha, fuera de la columna de texto) */}
      <g fill="#121b10" transform="translate(960 6)">
        <path d="M556 660 L566 600 L576 600 L588 660 Z" />
        <ellipse cx="572" cy="586" rx="58" ry="30" />
        <ellipse cx="540" cy="596" rx="30" ry="18" />
        <ellipse cx="606" cy="594" rx="32" ry="20" />
        <ellipse cx="574" cy="566" rx="38" ry="20" />
      </g>

      {/* Molino y tanque australiano (pegados al borde izquierdo) */}
      <g fill="#0b130b" stroke="#0b130b" transform="translate(-150 0)">
        <rect x="300" y="626" width="90" height="26" rx="4" stroke="none" />
        <ellipse cx="345" cy="626" rx="45" ry="6" stroke="none" />
        <g strokeWidth="4" strokeLinecap="round" fill="none">
          <line x1="226" y1="652" x2="254" y2="474" />
          <line x1="290" y1="652" x2="266" y2="474" />
          <line x1="232" y1="612" x2="284" y2="612" />
          <line x1="238" y1="570" x2="278" y2="570" />
          <line x1="244" y1="526" x2="272" y2="526" />
          <line x1="232" y1="612" x2="278" y2="570" />
          <line x1="284" y1="612" x2="238" y2="570" />
          <line x1="238" y1="570" x2="272" y2="526" />
          <line x1="278" y1="570" x2="244" y2="526" />
        </g>
        <polygon points="262,462 340,452 340,474 262,470" stroke="none" />
        <g transform="translate(260 464)">
          <circle r="42" fill="none" strokeWidth="3" />
          <circle r="22" fill="none" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d="M-3 -18 L-7 -44 L7 -44 L3 -18 Z"
              stroke="none"
              transform={`rotate(${i * 30})`}
            />
          ))}
          <circle r="6" stroke="none" />
        </g>
      </g>

      {/* Alambrado */}
      <g>
        <line x1="0" y1="690" x2="700" y2="653" stroke="#0a120a" strokeWidth="1.6" opacity="0.8" />
        <line x1="0" y1="705" x2="700" y2="657" stroke="#0a120a" strokeWidth="1.6" opacity="0.8" />
        <g fill="#0a120a">
          {POSTS.map((p) => (
            <rect key={p.x} x={p.x - p.w / 2} y={p.y - p.h} width={p.w} height={p.h} rx="1" />
          ))}
        </g>
      </g>
    </svg>
  )
}
