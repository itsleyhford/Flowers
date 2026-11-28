import { Breath, Cosmos, Daisy, Lavender, Lily, Rose, Sunflower, Tulip } from './Blooms.jsx'

const HEADS = { rose: Rose, tulip: Tulip, daisy: Daisy, sunflower: Sunflower, lily: Lily, cosmos: Cosmos, lavender: Lavender, breath: Breath }

const C = {
  roseRed: ['#ffd0dc', '#ff3d6e', '#9e0b34'],
  rosePink: ['#ffe0f0', '#ff6fb5', '#a8105e'],
  rosePeach: ['#ffe8d9', '#ff9e7a', '#c2452b'],
  tulipCoral: ['#ffe1d6', '#ff7a59', '#b8321c'],
  tulipViolet: ['#efe2ff', '#a66bff', '#5b1fb3'],
  tulipGold: ['#fff5cc', '#ffd23f', '#d98a0b'],
  lily: ['#ffffff', '#ffb3d6', '#ff4f9a'],
  cyan: ['#e0fcff', '#3fe3ff', '#0a6390'],
  violet: ['#f1e6ff', '#b67cff', '#5a1fb8'],
  lavender: ['#e9dcff', '#9b6bff', '#5a2db0'],
  periwinkle: ['#e3e8ff', '#7c8cff', '#3a3fb3'],
}

// head position (x, y), kind, size, colours — listed in the order the stems grow
const FLOWERS = [
  { type: 'lavender', x: 345, y: 315, s: 62, c: C.lavender },
  { type: 'lavender', x: 855, y: 318, s: 62, c: C.periwinkle },
  { type: 'breath', x: 415, y: 235, s: 42 },
  { type: 'breath', x: 790, y: 240, s: 42 },
  { type: 'cosmos', x: 520, y: 205, s: 42, c: C.cyan },
  { type: 'cosmos', x: 690, y: 200, s: 42, c: C.violet },
  { type: 'sunflower', x: 440, y: 315, s: 50 },
  { type: 'lily', x: 765, y: 312, s: 58, c: C.lily },
  { type: 'rose', x: 600, y: 255, s: 50, c: C.roseRed },
  { type: 'rose', x: 528, y: 318, s: 34, c: C.rosePeach },
  { type: 'tulip', x: 676, y: 330, s: 34, c: C.tulipGold },
  { type: 'tulip', x: 395, y: 400, s: 42, c: C.tulipCoral },
  { type: 'tulip', x: 805, y: 400, s: 42, c: C.tulipViolet },
  { type: 'daisy', x: 512, y: 405, s: 38 },
  { type: 'daisy', x: 692, y: 410, s: 36 },
  { type: 'rose', x: 600, y: 390, s: 40, c: C.rosePink },
]

const TIE = [600, 605] // where the ribbon ties the stems
const BASE_Y = 790
const STEM_TIME = 2.2

// big leaves fanning out from behind the flowers
const LEAVES = [
  { a: -158, len: 250 }, { a: -138, len: 300 }, { a: -112, len: 280 },
  { a: -68, len: 280 }, { a: -42, len: 300 }, { a: -22, len: 250 },
]
const leafShape = (l) => `M0 0 C ${l * 0.3} ${-l * 0.17}, ${l * 0.72} ${-l * 0.15}, ${l} 0 C ${l * 0.72} ${l * 0.15}, ${l * 0.3} ${l * 0.17}, 0 0Z`

function stemFor(f, i) {
  const dx = f.x - TIE[0]
  const base = [TIE[0] + dx * 0.07, BASE_Y]
  const tie = [TIE[0] + dx * 0.035, TIE[1]]
  const ctrl = [TIE[0] + dx * 0.25, TIE[1] + (f.y - TIE[1]) * 0.55]
  const tilt = ((Math.atan2(f.x - ctrl[0], -(f.y - ctrl[1])) * 180) / Math.PI) * 0.4 // lean a little, not all the way
  const delay = 1 + i * 0.14
  return { d: `M${base} L${tie} Q${ctrl} ${f.x},${f.y}`, tilt, delay, bloomAt: delay + STEM_TIME - 0.2 }
}

export default function Bouquet() {
  const stems = FLOWERS.map(stemFor)
  const order = FLOWERS.map((f, i) => i).sort((a, b) => FLOWERS[a].y - FLOWERS[b].y) // back rows first
  const bowAt = stems.at(-1).bloomAt + 0.6

  return (
    <g className="bouquet" style={{ transformOrigin: `600px ${BASE_Y}px` }}>
      <defs>
        <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd6ec" stopOpacity="0.28" />
          <stop offset="1" stopColor="#c9a7ff" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="paper-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3f2" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ff9fd0" stopOpacity="0.8" />
        </linearGradient>
        <linearGradient id="leaf" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0e7a4e" />
          <stop offset="1" stopColor="#2fe39a" />
        </linearGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9fd0" />
          <stop offset="1" stopColor="#ff3f93" />
        </linearGradient>
      </defs>

      {/* wrapping paper — back sheet */}
      <path
        className="wrap"
        d="M565,612 L345,300 Q600,215 855,300 L635,612 Z"
        fill="url(#paper)"
        stroke="#ffc4e4"
        strokeOpacity="0.7"
        strokeWidth="2"
        filter="url(#glow)"
        style={{ animationDelay: '0.2s' }}
      />

      {/* leaves */}
      <g filter="url(#glow)">
        {LEAVES.map((l, i) => (
          <g key={i} transform={`translate(${TIE[0]} ${TIE[1] - 20}) rotate(${l.a})`}>
            <g className="leaf" style={{ animationDelay: `${0.8 + i * 0.12}s` }}>
              <path d={leafShape(l.len)} fill="url(#leaf)" fillOpacity="0.85" />
              <path d={`M0 0 L${l.len * 0.95} 0`} stroke="#8dffd0" strokeOpacity="0.6" strokeWidth="1.2" />
            </g>
          </g>
        ))}
      </g>

      {/* stems */}
      <g filter="url(#glow)">
        {stems.map((st, i) => (
          <path
            key={i}
            className="stem"
            d={st.d}
            pathLength="1"
            fill="none"
            stroke="#4dffb0"
            strokeWidth={FLOWERS[i].type === 'breath' ? 1.6 : 3}
            strokeLinecap="round"
            style={{ animationDelay: `${st.delay}s`, animationDuration: `${STEM_TIME}s` }}
          />
        ))}
      </g>

      {/* wrapping paper — front flaps */}
      <g className="wrap" style={{ animationDelay: '0.5s' }}>
        <path d="M600,616 L405,450 Q500,500 610,480 Z" fill="url(#paper-front)" stroke="#ffe3f2" strokeOpacity="0.8" />
        <path d="M600,616 L795,450 Q700,505 590,482 Z" fill="url(#paper-front)" stroke="#ffe3f2" strokeOpacity="0.8" />
      </g>

      {/* flower heads */}
      <g filter="url(#glow)">
        {order.map((i) => {
          const f = FLOWERS[i]
          const Head = HEADS[f.type]
          return (
            <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${stems[i].tilt})`}>
              <Head id={i} s={f.s} c={f.c} at={stems[i].bloomAt} />
            </g>
          )
        })}
      </g>

      {/* ribbon bow */}
      <g transform={`translate(${TIE[0]} ${TIE[1]})`} filter="url(#glow)">
        <rect className="pop" x="-30" y="-12" width="60" height="24" rx="7" fill="url(#ribbon)" style={{ animationDelay: `${bowAt}s` }} />
        <path className="tail" d="M-8 6 C -20 40, -12 70, -40 118 L -24 110 L -16 124 C 0 82, -6 42, 6 10 Z" fill="url(#ribbon)" style={{ animationDelay: `${bowAt + 0.3}s` }} />
        <path className="tail" d="M8 6 C 22 42, 14 72, 44 112 L 28 108 L 22 122 C 4 80, 8 42, -4 10 Z" fill="url(#ribbon)" style={{ animationDelay: `${bowAt + 0.35}s` }} />
        {[1, -1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path
              className="loop"
              d="M0 0 C -28 -48, -98 -44, -90 -6 C -84 26, -30 20, 0 0 Z"
              fill="url(#ribbon)"
              stroke="#ffd6ec"
              strokeOpacity="0.7"
              style={{ animationDelay: `${bowAt + 0.1}s` }}
            />
          </g>
        ))}
        <ellipse className="pop" rx="14" ry="12" fill="#ff5fa8" stroke="#ffd6ec" strokeOpacity="0.8" style={{ animationDelay: `${bowAt + 0.4}s` }} />
      </g>
    </g>
  )
}
