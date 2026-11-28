import { useEffect, useRef } from 'react'

/*
 * Starfield — a canvas layer for twinkling stars, shooting stars and sparkles.
 *
 * Props
 *  stars       stars per 1,000,000 px² of screen (0 = no stars)
 *  skyFraction how much of the screen height (from the top) stars fill (0–1)
 *  shooting    show shooting stars now and then
 *  particles   { mode: 'rise' | 'float', count, colors: [], region: [top, bottom] }
 *              rise  = glitter floating up from the bottom
 *              float = fireflies drifting inside a band of the screen
 *  burst       click / tap anywhere to throw a burst of sparkles
 */

const rand = (a, b) => a + Math.random() * (b - a)
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
const STAR_TINTS = ['255,255,255', '255,228,244', '216,232,255', '255,244,214']

// A 4-point "✦" sparkle
function drawSparkle(ctx, x, y, s, color, alpha) {
  if (alpha <= 0.01 || s <= 0.1) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = s * 3
  ctx.beginPath()
  ctx.moveTo(x, y - s)
  ctx.quadraticCurveTo(x, y, x + s, y)
  ctx.quadraticCurveTo(x, y, x, y + s)
  ctx.quadraticCurveTo(x, y, x - s, y)
  ctx.quadraticCurveTo(x, y, x, y - s)
  ctx.fill()
  ctx.restore()
}

export default function Starfield({
  stars = 0,
  skyFraction = 1,
  shooting = false,
  particles = null,
  burst = false,
  className = '',
}) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let w = 0
    let h = 0
    let raf = 0
    let starList = []
    let parts = []
    const shots = []
    const bursts = []

    const region = () => {
      const [a, b] = particles?.region ?? [0, 1]
      return [a * h, b * h]
    }

    const makeStar = () => ({
      x: rand(0, w),
      y: Math.pow(Math.random(), 1.4) * h * skyFraction, // denser near the top
      r: Math.random() < 0.08 ? rand(1.3, 2.2) : rand(0.3, 1.1),
      phase: rand(0, Math.PI * 2),
      speed: rand(0.6, 2.4),
      tint: pick(STAR_TINTS),
    })

    const makePart = (initial) => {
      const [top, bottom] = region()
      const base = {
        size: rand(1.5, 3.6),
        color: pick(particles.colors),
        phase: rand(0, Math.PI * 2),
        speed: rand(1, 3),
      }
      if (particles.mode === 'float') {
        return { ...base, x: rand(0, w), y: rand(top, bottom), vx: rand(-0.3, 0.3), vy: rand(-0.2, 0.2) }
      }
      return {
        ...base,
        x: rand(0, w),
        y: initial ? rand(top, bottom) : bottom + 10,
        vx: rand(-0.15, 0.15),
        vy: rand(-0.9, -0.3),
      }
    }

    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      starList = Array.from({ length: Math.round((stars * w * h) / 1e6) }, makeStar)
      parts = particles ? Array.from({ length: particles.count }, () => makePart(true)) : []
      if (reduce) draw(0)
    }

    function onPointer(e) {
      for (let i = 0; i < 22; i++) {
        const a = rand(0, Math.PI * 2)
        const v = rand(1, 4.5)
        bursts.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          size: rand(2, 5),
          life: 1,
          color: pick(particles?.colors ?? ['#fff']),
        })
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h)

      // twinkling stars
      for (const s of starList) {
        const tw = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase)
        const a = 0.25 + 0.75 * tw
        ctx.fillStyle = `rgba(${s.tint},${a})`
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.r > 1.2) drawSparkle(ctx, s.x, s.y, s.r * 2 + s.r * 3.5 * tw, `rgb(${s.tint})`, a * 0.9)
      }

      // shooting stars
      if (shooting && !reduce && Math.random() < 0.006 && shots.length < 2) {
        shots.push({ x: rand(w * 0.3, w * 1.1), y: rand(0, h * 0.3 * skyFraction), vx: -rand(7, 11), vy: rand(2.5, 4.5), life: 1 })
      }
      for (let i = shots.length - 1; i >= 0; i--) {
        const s = shots[i]
        s.x += s.vx
        s.y += s.vy
        s.life -= 0.012
        const tx = s.x - s.vx * 14
        const ty = s.y - s.vy * 14
        const g = ctx.createLinearGradient(s.x, s.y, tx, ty)
        g.addColorStop(0, `rgba(255,255,255,${s.life})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.strokeStyle = g
        ctx.lineWidth = 2
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(s.x, s.y)
        ctx.lineTo(tx, ty)
        ctx.stroke()
        drawSparkle(ctx, s.x, s.y, 4, '#ffffff', s.life)
        if (s.life <= 0) shots.splice(i, 1)
      }

      // glitter / fireflies
      const [top, bottom] = region()
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i]
        const tw = 0.5 + 0.5 * Math.sin(t * p.speed + p.phase)
        if (particles.mode === 'float') {
          p.vx = Math.max(-0.5, Math.min(0.5, p.vx + rand(-0.03, 0.03)))
          p.vy = Math.max(-0.35, Math.min(0.35, p.vy + rand(-0.03, 0.03)))
          p.x = (p.x + p.vx + w) % w
          p.y += p.vy
          if (p.y < top || p.y > bottom) p.vy *= -1
          drawSparkle(ctx, p.x, p.y, p.size * (0.6 + tw), p.color, tw * tw)
        } else {
          p.x += p.vx + Math.sin(t + p.phase) * 0.25
          p.y += p.vy
          const fade = Math.min(1, (p.y - top) / ((bottom - top) * 0.35))
          drawSparkle(ctx, p.x, p.y, p.size * (0.7 + tw * 0.8), p.color, Math.max(0, fade) * (0.3 + 0.7 * tw))
          if (p.y < top) parts[i] = makePart(false)
        }
      }

      // click bursts
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i]
        b.x += b.vx
        b.y += b.vy
        b.vx *= 0.96
        b.vy = b.vy * 0.96 + 0.04
        b.life -= 0.018
        drawSparkle(ctx, b.x, b.y, b.size * b.life + 1, b.color, b.life)
        if (b.life <= 0) bursts.splice(i, 1)
      }
    }

    function loop(now) {
      draw(now / 1000)
      raf = requestAnimationFrame(loop)
    }

    resize()
    window.addEventListener('resize', resize)
    if (burst) window.addEventListener('pointerdown', onPointer)
    if (!reduce) raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [stars, skyFraction, shooting, particles, burst])

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none fixed inset-0 ${className}`} />
}
