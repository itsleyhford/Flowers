// More natural-looking flowers: many layered petals with small random differences,
// notched tips, fine veins and textured centres (gerbera, aster, dahlia, chamomile, buds).

const d = (sec) => ({ animationDelay: `${sec}s` })

// small seeded random generator, so every flower looks the same on each reload
function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// a petal pointing up from (0,0); a = left/right asymmetry
function petalPath(l, w, a, notch) {
  const wl = w * a
  const wr = w * (2 - a)
  if (notch) {
    return `M0 0 C ${wr * 0.5} ${-l * 0.06}, ${wr} ${-l * 0.45}, ${wr * 0.82} ${-l * 0.9} Q ${wr * 0.45} ${-l * 1.03}, 0 ${-l * 0.95} Q ${-wl * 0.45} ${-l * 1.03}, ${-wl * 0.82} ${-l * 0.9} C ${-wl} ${-l * 0.45}, ${-wl * 0.5} ${-l * 0.06}, 0 0Z`
  }
  return `M0 0 C ${wr * 0.6} ${-l * 0.1}, ${wr} ${-l * 0.55}, ${wr * 0.55} ${-l * 0.9} Q 0 ${-l * 1.06}, ${-wl * 0.55} ${-l * 0.9} C ${-wl} ${-l * 0.55}, ${-wl * 0.6} ${-l * 0.1}, 0 0Z`
}

function Disc({ s, r, disc, pollen, ring, at }) {
  const dots = Array.from({ length: 46 }, (_, i) => {
    const a = i * 2.39996
    const rr = s * r * 0.92 * Math.sqrt(i / 46)
    return [Math.cos(a) * rr, Math.sin(a) * rr]
  })
  return (
    <g className="pop" style={d(at)}>
      <circle r={s * r * 1.12} fill={ring} opacity="0.9" />
      <circle r={s * r} fill={disc} />
      {dots.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={s * 0.018 + (i % 3) * 0.3} fill={i % 4 ? pollen : '#fff6c2'} opacity={0.6 + (i % 3) * 0.15} />
      ))}
    </g>
  )
}

const PRESETS = {
  // big flat flower with notched petals and a fringe ring (like the pink/orange ones in the photo)
  gerbera: {
    notch: true,
    rings: [
      { n: 22, len: 1, w: 0.16, off: 0, veins: true },
      { n: 22, len: 0.84, w: 0.14, off: 0.5, dark: true },
      { n: 34, len: 0.42, w: 0.06, off: 0.25, dark: true },
    ],
    center: { r: 0.24, disc: '#3a170c', pollen: '#ffb21f', ring: '#f2a531' },
  },
  // lots of thin petals (like the purple/blue asters)
  aster: {
    notch: false,
    rings: [
      { n: 30, len: 1, w: 0.085, off: 0, veins: false },
      { n: 30, len: 0.86, w: 0.08, off: 0.5, dark: true },
      { n: 24, len: 0.6, w: 0.07, off: 0.25, dark: true },
    ],
    center: { r: 0.26, disc: '#e8a10c', pollen: '#ffd23f', ring: '#c97a06' },
  },
}

export function RayFlower({ id, s, c, at, kind = 'gerbera' }) {
  const [tip, mid, base] = c
  const preset = PRESETS[kind]
  const rand = rng(id * 7919 + 13)
  return (
    <g>
      <defs>
        <linearGradient id={`rf-${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={base} />
          <stop offset="0.4" stopColor={mid} />
          <stop offset="1" stopColor={tip} />
        </linearGradient>
        <linearGradient id={`rfd-${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={base} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
        <radialGradient id={`rfh-${id}`}>
          <stop offset="0" stopColor={mid} stopOpacity="0.35" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="halo" r={s * 1.45} fill={`url(#rfh-${id})`} style={d(at + 0.8)} />
      {preset.rings.map((ring, ri) =>
        Array.from({ length: ring.n }, (_, i) => {
          const angle = ((i + ring.off) * 360) / ring.n + (rand() - 0.5) * 7
          const l = s * ring.len * (0.92 + rand() * 0.14)
          const w = s * ring.w * (0.88 + rand() * 0.24)
          const a = 0.88 + rand() * 0.24
          return (
            <g key={`${ri}-${i}`} transform={`rotate(${angle.toFixed(1)})`}>
              <g className="petal" style={d(at + ri * 0.35 + i * 0.012)}>
                <path d={petalPath(l, w, a, preset.notch)} fill={`url(#${ring.dark ? 'rfd' : 'rf'}-${id})`} stroke={base} strokeOpacity="0.3" strokeWidth="0.6" />
                {ring.veins && (
                  <path
                    d={`M0 ${-l * 0.12} L0 ${-l * 0.86} M${w * 0.15} ${-l * 0.2} L${w * 0.42} ${-l * 0.8} M${-w * 0.15} ${-l * 0.2} L${-w * 0.42} ${-l * 0.8}`}
                    stroke={tip}
                    strokeOpacity="0.4"
                    strokeWidth="0.6"
                    fill="none"
                  />
                )}
              </g>
            </g>
          )
        }),
      )}
      <Disc s={s} {...preset.center} at={at + 1} />
    </g>
  )
}

/* Dahlia — rings of cupped, pointed petals getting smaller towards the middle */
export function Dahlia({ id, s, c, at }) {
  const [tip, mid, base] = c
  const rand = rng(id * 104729 + 7)
  const rings = Array.from({ length: 6 }, (_, k) => ({ n: Math.round(16 - k * 1.4), len: 1 - k * 0.14, off: k * 0.37 }))
  const cup = (l, w) => `M0 0 C ${w * 0.9} ${-l * 0.15}, ${w * 1.05} ${-l * 0.7}, 0 ${-l} C ${-w * 1.05} ${-l * 0.7}, ${-w * 0.9} ${-l * 0.15}, 0 0Z`
  return (
    <g>
      <defs>
        <linearGradient id={`dh-${id}`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor={base} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={tip} />
        </linearGradient>
        <radialGradient id={`dhh-${id}`}>
          <stop offset="0" stopColor={mid} stopOpacity="0.35" />
          <stop offset="1" stopColor={mid} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="halo" r={s * 1.4} fill={`url(#dhh-${id})`} style={d(at + 0.8)} />
      {rings.map((ring, k) =>
        Array.from({ length: ring.n }, (_, i) => {
          const angle = ((i + ring.off) * 360) / ring.n + (rand() - 0.5) * 6
          const l = s * ring.len * (0.94 + rand() * 0.1)
          const w = l * 0.3
          return (
            <g key={`${k}-${i}`} transform={`rotate(${angle.toFixed(1)})`}>
              <g className="petal" style={d(at + k * 0.22 + i * 0.015)}>
                <path d={cup(l, w)} fill={`url(#dh-${id})`} stroke={base} strokeOpacity="0.45" strokeWidth="0.7" />
                <path d={`M0 ${-l * 0.1} L0 ${-l * 0.8}`} stroke={base} strokeOpacity="0.4" strokeWidth="0.8" />
              </g>
            </g>
          )
        }),
      )}
      <g className="pop" style={d(at + 1.4)}>
        <circle r={s * 0.12} fill="#e9b52a" />
        {Array.from({ length: 10 }, (_, i) => (
          <circle key={i} cx={Math.cos(i * 2.4) * s * 0.06} cy={Math.sin(i * 2.4) * s * 0.06} r="1.2" fill="#8a4b06" />
        ))}
      </g>
    </g>
  )
}

/* Chamomile — a cluster of tiny white daisies on thin branches */
export function Chamomile({ id, s, at }) {
  const rand = rng(id * 31 + 5)
  const heads = Array.from({ length: 7 }, (_, i) => {
    const a = (-150 + i * 20 + (rand() - 0.5) * 12) * (Math.PI / 180)
    const r = s * (0.55 + rand() * 0.5)
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, k: 0.7 + rand() * 0.5 }
  })
  return (
    <g>
      {heads.map((h, i) => (
        <g key={i} className="pop" style={d(at + i * 0.07)}>
          <path d={`M0 0 Q${h.x * 0.2} ${h.y * 0.6} ${h.x} ${h.y}`} stroke="#7fd9a6" strokeOpacity="0.7" strokeWidth="1" fill="none" />
          <g transform={`translate(${h.x} ${h.y}) scale(${h.k})`}>
            {Array.from({ length: 11 }, (_, p) => (
              <ellipse key={p} cx="0" cy="-5.5" rx="1.7" ry="4.2" fill="#ffffff" transform={`rotate(${p * 32.7})`} />
            ))}
            <circle r="3.4" fill="#ffcc2e" />
            <circle r="1.6" fill="#f0a500" />
          </g>
        </g>
      ))}
    </g>
  )
}

/* Bud — a closed flower peeking out of green sepals */
export function Bud({ s, c, at }) {
  const [tip, mid] = c
  return (
    <g className="pop" style={d(at)}>
      <path d={`M0 0 C ${s * 0.5} ${-s * 0.2}, ${s * 0.45} ${-s * 0.9}, 0 ${-s * 1.05} C ${-s * 0.45} ${-s * 0.9}, ${-s * 0.5} ${-s * 0.2}, 0 0Z`} fill={mid} />
      <path d={`M0 ${-s * 0.75} C ${s * 0.2} ${-s * 0.85}, ${s * 0.15} ${-s * 1.0}, 0 ${-s * 1.05} C ${-s * 0.15} ${-s * 1.0}, ${-s * 0.2} ${-s * 0.85}, 0 ${-s * 0.75}Z`} fill={tip} />
      <path d={`M0 0 C ${s * 0.55} ${-s * 0.1}, ${s * 0.5} ${-s * 0.55}, ${s * 0.3} ${-s * 0.7} C ${s * 0.15} ${-s * 0.45}, ${-s * 0.15} ${-s * 0.45}, ${-s * 0.3} ${-s * 0.7} C ${-s * 0.5} ${-s * 0.55}, ${-s * 0.55} ${-s * 0.1}, 0 0Z`} fill="#3fa86a" />
      <path d={`M0 ${-s * 0.05} L0 ${-s * 0.55}`} stroke="#8be0b0" strokeOpacity="0.5" strokeWidth="1" />
    </g>
  )
}
