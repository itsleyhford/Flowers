import { useMemo, useState } from 'react'
import Bouquet from './components/Bouquet.jsx'
import Starfield from './components/Starfield.jsx'

const GLITTER = { mode: 'rise', count: 70, colors: ['#ffd1ec', '#ffffff', '#c9b6ff', '#9ff3ff', '#ffe58a'], region: [0.15, 1] }

function Grass() {
  const blades = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const x = 200 + (i / 59) * 800 + (Math.random() - 0.5) * 20
        const hgt = 20 + Math.random() * 45
        const bend = (Math.random() - 0.5) * 30
        return { d: `M${x},800 Q${x + bend / 2},${800 - hgt / 2} ${x + bend},${800 - hgt}`, delay: Math.random() * 1.2 }
      }),
    [],
  )
  return blades.map((b, i) => (
    <path
      key={i}
      className="stem"
      d={b.d}
      pathLength="1"
      fill="none"
      stroke="#14b874"
      strokeOpacity="0.55"
      strokeWidth="2"
      strokeLinecap="round"
      style={{ animationDelay: `${b.delay}s`, animationDuration: '1.4s' }}
    />
  ))
}

export default function App() {
  const [run, setRun] = useState(0)

  return (
    <main className="night relative h-dvh w-full overflow-hidden select-none">
      <Starfield stars={260} skyFraction={0.85} shooting />

      <header className="fade-in pointer-events-none absolute inset-x-0 top-[4%] z-10 px-4 text-center">
        <h1 className="font-script text-5xl leading-tight text-pink-100 drop-shadow-[0_0_18px_rgba(255,120,200,0.8)] sm:text-7xl">
          Goodluck Darling! <span className="font-bold text-pink-300">LFG!</span>
        </h1>
        <p className="mt-2 text-xs font-light tracking-[0.4em] text-pink-100/60 uppercase sm:text-sm">tap anywhere to sparkle</p>
      </header>

      <svg key={run} viewBox="0 120 1200 680" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[80%] w-full">
        <defs>
          <filter id="glow" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1600" height="1200">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="soft" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1600" height="1200">
            <feGaussianBlur stdDeviation="1.4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="ground">
            <stop offset="0" stopColor="#3dffb0" stopOpacity="0.3" />
            <stop offset="1" stopColor="#3dffb0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="600" cy="800" rx="460" ry="60" fill="url(#ground)" />
        <Grass />
        <Bouquet />
      </svg>

      <Starfield particles={GLITTER} burst className="z-20" />

      <button
        onClick={() => setRun((n) => n + 1)}
        className="absolute right-4 bottom-4 z-30 rounded-full border border-pink-200/30 bg-white/5 px-4 py-2 text-sm text-pink-100 backdrop-blur transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-pink-300 focus-visible:outline-none"
      >
        ↻ Bloom again
      </button>
    </main>
  )
}
