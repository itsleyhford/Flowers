import { useMemo, useState } from 'react'
import Flower from './components/Flower.jsx'
import Starfield from './components/Starfield.jsx'

// x / stem height / stem bend / tip offset / petal count / petal length / petal width / colour / start delay
const FLOWERS = [
  { x: 600, h: 560, curve: -30, tip: 10, petals: 8, len: 72, w: 30, palette: 'pink', delay: 0.2 },
  { x: 465, h: 445, curve: 45, tip: -30, petals: 7, len: 58, w: 26, palette: 'violet', delay: 0.6 },
  { x: 745, h: 470, curve: -45, tip: 32, petals: 6, len: 62, w: 28, palette: 'cyan', delay: 0.9 },
  { x: 335, h: 330, curve: 30, tip: -35, petals: 6, len: 50, w: 22, palette: 'gold', delay: 1.3 },
  { x: 875, h: 350, curve: -25, tip: 38, petals: 8, len: 52, w: 22, palette: 'coral', delay: 1.5 },
  { x: 215, h: 235, curve: 20, tip: -22, petals: 5, len: 42, w: 20, palette: 'cyan', delay: 1.9 },
  { x: 990, h: 250, curve: -30, tip: 22, petals: 5, len: 42, w: 20, palette: 'violet', delay: 2.1 },
  { x: 540, h: 290, curve: 25, tip: -15, petals: 6, len: 44, w: 19, palette: 'gold', delay: 2.4 },
  { x: 665, h: 255, curve: -15, tip: 18, petals: 7, len: 40, w: 18, palette: 'pink', delay: 2.7 },
]

const GLITTER = { mode: 'rise', count: 70, colors: ['#ffd1ec', '#ffffff', '#c9b6ff', '#9ff3ff', '#ffe58a'], region: [0.15, 1] }

function Grass() {
  const blades = useMemo(
    () =>
      Array.from({ length: 70 }, (_, i) => {
        const x = 120 + (i / 69) * 960 + (Math.random() - 0.5) * 20
        const hgt = 30 + Math.random() * 70
        const bend = (Math.random() - 0.5) * 40
        return { x, d: `M${x},800 Q${x + bend / 2},${800 - hgt / 2} ${x + bend},${800 - hgt}`, delay: Math.random() * 1.2 }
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
      strokeOpacity="0.7"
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

      {/* title */}
      <header className="fade-in pointer-events-none absolute inset-x-0 top-[7%] z-10 text-center">
        <h1 className="font-script text-5xl text-pink-100 drop-shadow-[0_0_18px_rgba(255,120,200,0.8)] sm:text-7xl">
          Blooming for you
        </h1>
        <p className="mt-3 text-xs font-light tracking-[0.4em] text-pink-100/60 uppercase sm:text-sm">
          tap anywhere to sparkle
        </p>
      </header>

      {/* garden */}
      <svg key={run} viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax meet" className="absolute inset-x-0 bottom-0 h-[92%] w-full">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <radialGradient id="ground">
            <stop offset="0" stopColor="#3dffb0" stopOpacity="0.35" />
            <stop offset="1" stopColor="#3dffb0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="600" cy="800" rx="560" ry="70" fill="url(#ground)" />
        <Grass />
        {FLOWERS.map((f, i) => (
          <Flower key={i} id={i} {...f} />
        ))}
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
