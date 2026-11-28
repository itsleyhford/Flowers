// A lotus that opens layer by layer: outer petals first, the inner cup last.

const petal = (len, w) =>
  `M0 0 C ${w} ${-len * 0.3}, ${w * 0.62} ${-len * 0.82}, 0 ${-len} ` +
  `C ${-w * 0.62} ${-len * 0.82}, ${-w} ${-len * 0.3}, 0 0Z`

// back → front. r = how far each petal leans open (degrees)
const LAYERS = [
  { len: 150, w: 50, angles: [-82, -58, -32, 0, 32, 58, 82], fill: 'back', at: 0 },
  { len: 135, w: 46, angles: [-66, -40, -14, 14, 40, 66], fill: 'mid', at: 0.7 },
  { len: 112, w: 46, angles: [-100, -72, 72, 100], fill: 'front', at: 1.1 },
  { len: 118, w: 44, angles: [-26, 26], fill: 'front', at: 1.5 },
  { len: 100, w: 36, angles: [-10, 10], fill: 'cup', at: 2.1 },
  { len: 94, w: 34, angles: [0], fill: 'cup', at: 2.4 },
]

export function LotusDefs() {
  return (
    <defs>
      <linearGradient id="lotus-back" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ffd9ec" />
        <stop offset="0.6" stopColor="#ff8cc6" />
        <stop offset="1" stopColor="#e2438f" />
      </linearGradient>
      <linearGradient id="lotus-mid" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fff2f8" />
        <stop offset="0.55" stopColor="#ffb3d9" />
        <stop offset="1" stopColor="#ff5fa8" />
      </linearGradient>
      <linearGradient id="lotus-front" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.6" stopColor="#ffc9e3" />
        <stop offset="1" stopColor="#ff74b4" />
      </linearGradient>
      <linearGradient id="lotus-cup" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stopColor="#fffdf2" />
        <stop offset="1" stopColor="#ffb0d4" />
      </linearGradient>
      <radialGradient id="lotus-glow">
        <stop offset="0" stopColor="#ff9fd0" stopOpacity="0.6" />
        <stop offset="0.5" stopColor="#ff6fb5" stopOpacity="0.18" />
        <stop offset="1" stopColor="#ff6fb5" stopOpacity="0" />
      </radialGradient>
      <filter id="soft-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="5" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )
}

export default function Lotus({ x, y, scale = 1, delay = 0, glow = true }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <g className="bob">
        {glow && <circle className="lotus-halo" cy="-70" r="230" fill="url(#lotus-glow)" style={{ animationDelay: `${delay + 2}s` }} />}
        <g filter="url(#soft-glow)">
          {LAYERS.map((layer, li) =>
            layer.angles.map((r, i) => (
              <path
                key={`${li}-${i}`}
                className="lotus-petal"
                d={petal(layer.len, layer.w)}
                fill={`url(#lotus-${layer.fill})`}
                stroke="#ffffff"
                strokeOpacity="0.35"
                strokeWidth="1"
                style={{ '--r': `${r}deg`, animationDelay: `${delay + layer.at + Math.abs(r) * 0.004}s` }}
              />
            )),
          )}
          {/* golden seed pod + stamens */}
          <g className="lotus-core" style={{ animationDelay: `${delay + 3}s` }}>
            {Array.from({ length: 11 }, (_, i) => {
              const a = -Math.PI + (i / 10) * Math.PI
              return (
                <line key={i} x1="0" y1="-48" x2={Math.cos(a) * 26} y2={-48 + Math.sin(a) * 22} stroke="#ffd34d" strokeWidth="2" strokeLinecap="round" />
              )
            })}
            <ellipse cy="-48" rx="20" ry="9" fill="#f7c948" />
            <ellipse cy="-50" rx="14" ry="5" fill="#ffe680" />
          </g>
        </g>
      </g>
    </g>
  )
}
