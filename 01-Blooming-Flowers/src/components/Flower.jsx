// One glowing flower: the stem draws itself, the leaves unfold, then the petals bloom.

export const PALETTES = {
  pink: ['#ffe3f1', '#ff5fae', '#a3105f'],
  violet: ['#f1e6ff', '#a970ff', '#4f1aa8'],
  cyan: ['#e0fcff', '#3fe3ff', '#0a6390'],
  gold: ['#fff7d6', '#ffc93c', '#c9620f'],
  coral: ['#ffe9df', '#ff7a59', '#a3291a'],
}

const GROUND = 800
const STEM_TIME = 2.2 // seconds for a stem to finish growing

// a point on a quadratic curve, plus the curve's direction there
function onCurve(p0, p1, p2, t) {
  const a = (1 - t) ** 2
  const b = 2 * (1 - t) * t
  const c = t ** 2
  const x = a * p0[0] + b * p1[0] + c * p2[0]
  const y = a * p0[1] + b * p1[1] + c * p2[1]
  const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0])
  const dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])
  return { x, y, angle: (Math.atan2(dy, dx) * 180) / Math.PI }
}

const petalShape = (len, w) =>
  `M0 0 C ${w} ${-len * 0.25}, ${w * 0.9} ${-len * 0.85}, 0 ${-len} ` +
  `C ${-w * 0.9} ${-len * 0.85}, ${-w} ${-len * 0.25}, 0 0Z`

const LEAF = 'M0 0 C 18 -14, 46 -14, 64 0 C 46 12, 18 12, 0 0Z'

export default function Flower({ id, x, h, curve, tip, petals, len, w, palette, delay }) {
  const [light, mid, deep] = PALETTES[palette]
  const p0 = [x, GROUND]
  const p1 = [x + curve, GROUND - h * 0.5]
  const p2 = [x + tip, GROUND - h]
  const bloomAt = delay + STEM_TIME - 0.25
  const s = (sec) => ({ animationDelay: `${sec}s` })

  const leaves = [
    { t: 0.3, side: 1, size: 1 },
    { t: 0.5, side: -1, size: 0.85 },
  ]

  return (
    <g
      className="flower"
      style={{ transformOrigin: `${x}px ${GROUND}px`, '--sway': `${4.5 + (id % 4)}s`, animationDelay: `${-id * 0.7}s` }}
    >
      <defs>
        <radialGradient id={`petal-${id}`} cx="0" cy="0" r={len} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={light} />
        </radialGradient>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0" stopColor={mid} stopOpacity="0.55" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* stem */}
      <path
        className="stem"
        d={`M${p0} Q${p1} ${p2}`}
        pathLength="1"
        fill="none"
        stroke="#4dffb0"
        strokeWidth="3.5"
        strokeLinecap="round"
        filter="url(#glow)"
        style={{ ...s(delay), animationDuration: `${STEM_TIME}s` }}
      />

      {/* leaves */}
      {leaves.map((leaf, i) => {
        const pt = onCurve(p0, p1, p2, leaf.t)
        const rot = pt.angle + (leaf.side > 0 ? 60 : 120)
        return (
          <g key={i} transform={`translate(${pt.x} ${pt.y}) rotate(${rot}) scale(${leaf.size} ${leaf.side})`}>
            <path
              className="leaf"
              d={LEAF}
              fill="#1fd18a"
              fillOpacity="0.85"
              stroke="#8dffd0"
              strokeWidth="1"
              filter="url(#glow)"
              style={s(delay + STEM_TIME * leaf.t)}
            />
          </g>
        )
      })}

      {/* flower head */}
      <g transform={`translate(${p2[0]} ${p2[1]})`}>
        <circle className="halo" r={len * 1.6} fill={`url(#halo-${id})`} style={s(bloomAt + 0.6)} />
        <g filter="url(#glow)">
          {Array.from({ length: petals }, (_, i) => (
            <g key={'o' + i} transform={`rotate(${(i * 360) / petals})`}>
              <path className="petal" d={petalShape(len, w)} fill={`url(#petal-${id})`} style={s(bloomAt + i * 0.07)} />
            </g>
          ))}
          {Array.from({ length: petals }, (_, i) => (
            <g key={'i' + i} transform={`rotate(${((i + 0.5) * 360) / petals})`}>
              <path
                className="petal"
                d={petalShape(len * 0.62, w * 0.7)}
                fill={light}
                fillOpacity="0.75"
                style={s(bloomAt + 0.45 + i * 0.06)}
              />
            </g>
          ))}
          <circle className="pop" r={w * 0.42} fill="#fff4b8" style={s(bloomAt + 0.8)} />
          {Array.from({ length: 7 }, (_, i) => {
            const a = (i / 7) * Math.PI * 2
            return (
              <circle
                key={'d' + i}
                className="pop"
                cx={Math.cos(a) * w * 0.25}
                cy={Math.sin(a) * w * 0.25}
                r="2"
                fill={deep}
                style={s(bloomAt + 1 + i * 0.04)}
              />
            )
          })}
        </g>
      </g>
    </g>
  )
}
