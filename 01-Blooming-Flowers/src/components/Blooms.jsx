// Flower heads. Each one is drawn around (0,0) = where the stem ends,
// and opens on its own once `at` seconds have passed.

const d = (sec) => ({ animationDelay: `${sec}s` })

// a petal pointing up from (0,0)
const petal = (len, w, round = 0.9) =>
  `M0 0 C ${w} ${-len * 0.22}, ${w * round} ${-len * 0.88}, 0 ${-len} ` +
  `C ${-w * round} ${-len * 0.88}, ${-w} ${-len * 0.22}, 0 0Z`

const ring = (n, offset = 0) => Array.from({ length: n }, (_, i) => offset + (i * 360) / n)

function Halo({ id, color, r, at }) {
  return (
    <>
      <defs>
        <radialGradient id={`halo-${id}`}>
          <stop offset="0" stopColor={color} stopOpacity="0.5" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="halo" r={r} fill={`url(#halo-${id})`} style={d(at + 0.6)} />
    </>
  )
}

/* ✿ Cosmos — the star-shaped flower */
export function Cosmos({ id, s, c, at }) {
  const [light, mid, deep] = c
  return (
    <g>
      <Halo id={id} color={mid} r={s * 1.5} at={at} />
      <defs>
        <radialGradient id={`cos-${id}`} cx="0" cy="0" r={s} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={light} />
        </radialGradient>
      </defs>
      {ring(8).map((r, i) => (
        <g key={i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s, s * 0.42)} fill={`url(#cos-${id})`} style={d(at + i * 0.06)} />
        </g>
      ))}
      {ring(8, 22.5).map((r, i) => (
        <g key={'i' + i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s * 0.6, s * 0.28)} fill={light} fillOpacity="0.75" style={d(at + 0.4 + i * 0.05)} />
        </g>
      ))}
      <circle className="pop" r={s * 0.18} fill="#fff4b8" style={d(at + 0.8)} />
    </g>
  )
}

/* 🌹 Rose — round petals with a spiral heart */
export function Rose({ id, s, c, at }) {
  const [light, mid, deep] = c
  const spiral = []
  for (let t = 0; t <= Math.PI * 5; t += 0.25) {
    const r = s * 0.42 * (1 - t / (Math.PI * 5.4))
    spiral.push(`${(Math.cos(t) * r).toFixed(1)},${(Math.sin(t) * r).toFixed(1)}`)
  }
  return (
    <g>
      <Halo id={id} color={mid} r={s * 1.5} at={at} />
      {ring(5).map((r, i) => (
        <g key={i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s, s * 0.66, 1.05)} fill={mid} stroke={deep} strokeOpacity="0.5" style={d(at + i * 0.07)} />
        </g>
      ))}
      {ring(5, 36).map((r, i) => (
        <g key={'b' + i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s * 0.74, s * 0.5, 1.05)} fill={light} fillOpacity="0.55" stroke={deep} strokeOpacity="0.35" style={d(at + 0.35 + i * 0.06)} />
        </g>
      ))}
      <g className="pop" style={d(at + 0.75)}>
        <circle r={s * 0.45} fill={deep} />
        <polyline points={spiral.join(' ')} fill="none" stroke={light} strokeOpacity="0.8" strokeWidth={s * 0.07} strokeLinecap="round" />
      </g>
    </g>
  )
}

/* 🌷 Tulip — a closed cup, seen from the side */
export function Tulip({ id, s, c, at }) {
  const [light, mid, deep] = c
  const shape = (h, w) => `M0 0 C ${w * 1.25} ${-h * 0.12}, ${w * 1.1} ${-h * 0.72}, 0 ${-h} C ${-w * 1.1} ${-h * 0.72}, ${-w * 1.25} ${-h * 0.12}, 0 0Z`
  return (
    <g>
      <Halo id={id} color={mid} r={s * 1.3} at={at} />
      <defs>
        <linearGradient id={`tul-${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.6" stopColor={mid} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
      </defs>
      <g transform="rotate(-24)">
        <path className="petal" d={shape(s * 1.15, s * 0.42)} fill={deep} style={d(at)} />
      </g>
      <g transform="rotate(24)">
        <path className="petal" d={shape(s * 1.15, s * 0.42)} fill={deep} style={d(at + 0.1)} />
      </g>
      <path className="petal" d={shape(s * 1.25, s * 0.48)} fill={`url(#tul-${id})`} stroke={light} strokeOpacity="0.4" style={d(at + 0.25)} />
      <path className="pop" d={`M0 ${-s * 0.15} L0 ${-s * 0.95}`} stroke={light} strokeOpacity="0.45" strokeWidth="1.5" style={d(at + 0.8)} />
    </g>
  )
}

/* 🌼 Daisy — lots of thin white petals */
export function Daisy({ id, s, at }) {
  return (
    <g>
      <Halo id={id} color="#ffffff" r={s * 1.4} at={at} />
      {ring(18).map((r, i) => (
        <g key={i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s, s * 0.15, 0.8)} fill="#fbf8ff" stroke="#d9ccff" strokeOpacity="0.6" style={d(at + i * 0.025)} />
        </g>
      ))}
      {ring(18, 10).map((r, i) => (
        <g key={'b' + i} transform={`rotate(${r})`}>
          <path className="petal" d={petal(s * 0.8, s * 0.12, 0.8)} fill="#ffffff" fillOpacity="0.85" style={d(at + 0.3 + i * 0.02)} />
        </g>
      ))}
      <g className="pop" style={d(at + 0.7)}>
        <circle r={s * 0.3} fill="#ffc93c" />
        {ring(10).map((r, i) => (
          <circle key={i} cx={Math.cos((r * Math.PI) / 180) * s * 0.17} cy={Math.sin((r * Math.PI) / 180) * s * 0.17} r="1.8" fill="#c9620f" />
        ))}
      </g>
    </g>
  )
}

/* 🌻 Sunflower — golden pointed petals around a seed head */
export function Sunflower({ id, s, at }) {
  const seeds = Array.from({ length: 70 }, (_, i) => {
    const a = i * 2.39996
    const r = s * 0.052 * Math.sqrt(i)
    return [Math.cos(a) * r, Math.sin(a) * r]
  })
  const pointed = (len, w) => `M0 0 C ${w} ${-len * 0.3}, ${w * 0.55} ${-len * 0.8}, 0 ${-len} C ${-w * 0.55} ${-len * 0.8}, ${-w} ${-len * 0.3}, 0 0Z`
  return (
    <g>
      <Halo id={id} color="#ffc93c" r={s * 1.5} at={at} />
      {ring(20, 9).map((r, i) => (
        <g key={'b' + i} transform={`rotate(${r})`}>
          <path className="petal" d={pointed(s * 0.9, s * 0.2)} fill="#f08a12" style={d(at + i * 0.03)} />
        </g>
      ))}
      {ring(20).map((r, i) => (
        <g key={i} transform={`rotate(${r})`}>
          <path className="petal" d={pointed(s, s * 0.21)} fill="#ffcf33" stroke="#fff2a8" strokeOpacity="0.5" style={d(at + 0.2 + i * 0.03)} />
        </g>
      ))}
      <g className="pop" style={d(at + 0.8)}>
        <circle r={s * 0.46} fill="#4a2508" />
        {seeds.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.6" fill={i % 3 ? '#2a1404' : '#8a5a1c'} />
        ))}
      </g>
    </g>
  )
}

/* ⚜ Lily — six long pointed petals with stamens */
export function Lily({ id, s, c, at }) {
  const [light, mid, deep] = c
  const shape = (len, w) => `M0 0 C ${w} ${-len * 0.25}, ${w * 0.7} ${-len * 0.75}, 0 ${-len} C ${-w * 0.7} ${-len * 0.75}, ${-w} ${-len * 0.25}, 0 0Z`
  return (
    <g>
      <Halo id={id} color={mid} r={s * 1.4} at={at} />
      <defs>
        <linearGradient id={`lil-${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={deep} />
          <stop offset="0.45" stopColor={mid} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
      </defs>
      {[ring(3, 0), ring(3, 60)].map((angles, layer) =>
        angles.map((r, i) => (
          <g key={`${layer}-${i}`} transform={`rotate(${r})`}>
            <g className="petal" style={d(at + layer * 0.35 + i * 0.08)}>
              <path d={shape(s * (layer ? 0.92 : 1), s * 0.28)} fill={`url(#lil-${id})`} stroke={light} strokeOpacity="0.5" />
              <path d={`M0 ${-s * 0.12} L0 ${-s * 0.7}`} stroke={deep} strokeOpacity="0.5" strokeWidth="1.5" />
              <circle cx={s * 0.06} cy={-s * 0.28} r="1.6" fill={deep} />
              <circle cx={-s * 0.07} cy={-s * 0.38} r="1.4" fill={deep} />
            </g>
          </g>
        )),
      )}
      {ring(6, 30).map((r, i) => (
        <g key={'s' + i} transform={`rotate(${r})`} className="pop" style={d(at + 1 + i * 0.05)}>
          <path d={`M0 0 L0 ${-s * 0.55}`} stroke="#fff3c4" strokeWidth="1.2" />
          <ellipse cy={-s * 0.57} rx="2.2" ry="4" fill="#e8742a" />
        </g>
      ))}
    </g>
  )
}

/* 💜 Lavender — a spike of tiny buds */
export function Lavender({ s, c, at }) {
  const [light, mid, deep] = c
  return (
    <g>
      <path className="pop" d={`M0 0 L0 ${-s * 1.55}`} stroke="#3ee8a0" strokeWidth="2" style={d(at)} />
      {Array.from({ length: 11 }, (_, i) => {
        const side = i % 2 ? 1 : -1
        const y = -s * (0.15 + i * 0.13)
        const k = 1 - i * 0.05
        return (
          <ellipse
            key={i}
            className="pop"
            cx={side * s * 0.1 * k}
            cy={y}
            rx={s * 0.12 * k}
            ry={s * 0.17 * k}
            fill={i % 3 === 0 ? light : i % 3 === 1 ? mid : deep}
            style={d(at + 0.1 + i * 0.08)}
          />
        )
      })}
    </g>
  )
}

/* ✧ Baby's breath — tiny white filler sprigs */
export function Breath({ s, at }) {
  const twigs = [
    [-0.6, -0.7], [-0.25, -1], [0.2, -0.95], [0.6, -0.65], [0, -0.55], [-0.45, -0.3], [0.45, -0.32],
  ]
  return (
    <g>
      {twigs.map(([x, y], i) => (
        <g key={i} className="pop" style={d(at + i * 0.07)}>
          <path d={`M0 0 Q${x * s * 0.3} ${y * s * 0.5} ${x * s} ${y * s}`} stroke="#9ef0c4" strokeOpacity="0.7" strokeWidth="1" fill="none" />
          <circle cx={x * s} cy={y * s} r="3.4" fill="#ffffff" />
          <circle cx={x * s + 4} cy={y * s + 3} r="2.4" fill="#fdf2ff" />
          <circle cx={x * s - 3} cy={y * s + 4} r="2" fill="#ffffff" />
        </g>
      ))}
    </g>
  )
}
