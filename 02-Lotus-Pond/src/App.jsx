import { useState } from 'react'
import Lotus, { LotusDefs } from './components/Lotus.jsx'
import Starfield from './components/Starfield.jsx'

const WATER = 540 // water line inside the 1200×800 scene
const FIREFLIES = { mode: 'float', count: 45, colors: ['#ffe58a', '#fff6c9', '#ffc4e1', '#ffffff'], region: [0.35, 0.95] }

function LilyPad({ x, y, rx, ry, rot = 0, notch = 0 }) {
  // a circle with a little wedge cut out
  const a1 = (notch - 12) * (Math.PI / 180)
  const a2 = (notch + 12) * (Math.PI / 180)
  const d = `M0 0 L${Math.cos(a1) * rx} ${Math.sin(a1) * ry} A${rx} ${ry} 0 1 0 ${Math.cos(a2) * rx} ${Math.sin(a2) * ry}Z`
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={d} fill="url(#pad)" stroke="#5ee6a0" strokeOpacity="0.35" />
    </g>
  )
}

export default function App() {
  const [run, setRun] = useState(0)

  return (
    <main className="pond-sky relative h-dvh w-full overflow-hidden select-none">
      <Starfield stars={300} skyFraction={0.6} shooting />

      <header className="fade-in pointer-events-none absolute inset-x-0 top-[6%] z-10 text-center">
        <h1 className="font-script text-5xl text-pink-50 drop-shadow-[0_0_20px_rgba(255,150,210,0.8)] sm:text-7xl">Lotus</h1>
        <p className="mt-2 text-xs font-light tracking-[0.4em] text-pink-100/60 uppercase sm:text-sm">bloom where you are planted</p>
      </header>

      <svg key={run} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <LotusDefs />
        <defs>
          <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1a1f4d" />
            <stop offset="0.4" stopColor="#0c1233" />
            <stop offset="1" stopColor="#04061a" />
          </linearGradient>
          <radialGradient id="pad" cx="0.4" cy="0.4">
            <stop offset="0" stopColor="#2fae74" />
            <stop offset="1" stopColor="#0d5537" />
          </radialGradient>
          <radialGradient id="moon-glow">
            <stop offset="0" stopColor="#fff8e6" stopOpacity="0.9" />
            <stop offset="0.25" stopColor="#ffe9c2" stopOpacity="0.25" />
            <stop offset="1" stopColor="#ffe9c2" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fade-down" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="reflection-mask">
            <rect x="0" y={WATER} width="1200" height="260" fill="url(#fade-down)" />
          </mask>
          <filter id="blur-soft">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        {/* moon */}
        <circle cx="930" cy="150" r="160" fill="url(#moon-glow)" />
        <circle cx="930" cy="150" r="44" fill="#fff6e0" />
        <circle cx="915" cy="140" r="8" fill="#f1e2bf" opacity="0.6" />
        <circle cx="945" cy="165" r="5" fill="#f1e2bf" opacity="0.5" />

        {/* water */}
        <rect x="-200" y={WATER} width="1600" height="400" fill="url(#water)" />
        <line x1="-200" y1={WATER} x2="1400" y2={WATER} stroke="#8fa8ff" strokeOpacity="0.25" />
        {/* moonlight path on the water */}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <ellipse
            key={i}
            className="shimmer"
            cx="930"
            cy={WATER + 18 + i * 30}
            rx={30 + i * 14}
            ry="2.5"
            fill="#fff3d6"
            style={{ animationDelay: `${i * 0.4}s` }}
          />
        ))}

        {/* lily pads */}
        <LilyPad x={600} y={575} rx={230} ry={40} notch={80} />
        <LilyPad x={270} y={640} rx={120} ry={22} notch={-40} />
        <LilyPad x={950} y={625} rx={130} ry={24} notch={200} />
        <LilyPad x={120} y={735} rx={150} ry={28} notch={20} />
        <LilyPad x={1080} y={750} rx={160} ry={30} notch={150} />
        <LilyPad x={420} y={760} rx={90} ry={18} notch={260} />

        {/* ripples */}
        {[0, 1, 2].map((i) => (
          <ellipse
            key={i}
            className="ripple"
            cx="600"
            cy="580"
            rx="260"
            ry="46"
            fill="none"
            stroke="#b9c8ff"
            strokeWidth="1.5"
            style={{ animationDelay: `${i * 2}s` }}
          />
        ))}

        {/* reflections (mirrored under the water line) */}
        <g mask="url(#reflection-mask)" filter="url(#blur-soft)" transform={`translate(0 ${WATER * 2 + 60}) scale(1 -1)`}>
          <Lotus x={600} y={575} delay={0.5} glow={false} />
        </g>

        {/* the lotus flowers */}
        <Lotus x={270} y={635} scale={0.45} delay={2.5} />
        <Lotus x={950} y={620} scale={0.5} delay={3.2} />
        <Lotus x={600} y={575} delay={0.5} />
      </svg>

      <Starfield particles={FIREFLIES} burst className="z-20" />

      <button
        onClick={() => setRun((n) => n + 1)}
        className="absolute right-4 bottom-4 z-30 rounded-full border border-pink-200/30 bg-white/5 px-4 py-2 text-sm text-pink-100 backdrop-blur transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-pink-300 focus-visible:outline-none"
      >
        ↻ Bloom again
      </button>
    </main>
  )
}
