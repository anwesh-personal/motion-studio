import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { paintPortrait } from '../../lib/artwork'
import { drawContain, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useElementSize } from '../../lib/scroll'

type Particle = {
  x: number
  y: number
  z: number
  r: number
  g: number
  b: number
  ox: number
  oy: number
  vx: number
  vy: number
}

/** A portrait becomes thousands of luminous depth particles that part for the pointer and scatter on click. */
export function ParticlePortrait({
  src = effectArt('particle-portrait'),
  paint = paintPortrait,
  className,
}: {
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particles = useRef<Particle[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2 || size.height < 2) return
    if (src && loaded.status !== 'ready') return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    const sample = document.createElement('canvas')
    sample.width = w
    sample.height = h
    const ctx = sample.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    try {
      ctx.fillStyle = '#0a0a0c'
      ctx.fillRect(0, 0, w, h)
      if (loaded.image) drawContain(ctx, loaded.image, w, h, Math.round(Math.min(w, h) * 0.04))
      else paint(ctx, w, h)
      const data = ctx.getImageData(0, 0, w, h).data
      const next: Particle[] = []
      const step = Math.max(4, Math.round(Math.min(w, h) / 130))
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
          if (a < 20 || lum < 0.09) continue
          next.push({ x, y, z: lum, r, g, b, ox: 0, oy: 0, vx: 0, vy: 0 })
        }
      }
      particles.current = next
    } catch {
      particles.current = []
    }
  }, [loaded.image, loaded.status, paint, size.height, size.width, src])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let frame = 0
    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.max(1, Math.round(size.width * dpr))
      const h = Math.max(1, Math.round(size.height * dpr))
      if (w < 2 || h < 2) {
        frame = requestAnimationFrame(draw)
        return
      }
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.fillStyle = '#09090b'
      ctx.fillRect(0, 0, w, h)

      const px = pointer.current.active ? pointer.current.x * w : w * 0.5
      const py = pointer.current.active ? pointer.current.y * h : h * 0.5
      const tiltX = (pointer.current.x - 0.5) * 34
      const tiltY = (pointer.current.y - 0.5) * 24
      const reach = Math.max(90, w * 0.17)

      for (const p of particles.current) {
        const dx = p.x - px
        const dy = p.y - py
        const dist = Math.hypot(dx, dy) || 1
        if (pointer.current.active && dist < reach) {
          const force = ((1 - dist / reach) ** 2) * 8.5
          p.vx += (dx / dist) * force
          p.vy += (dy / dist) * force
        }
        // Spring return
        p.vx += -p.ox * 0.08
        p.vy += -p.oy * 0.08
        p.vx *= 0.82
        p.vy *= 0.82
        p.ox += p.vx
        p.oy += p.vy

        const x = p.x + p.ox + tiltX * p.z
        const y = p.y + p.oy + tiltY * p.z
        const dot = Math.max(1.5, 1.4 + p.z * 2.2)
        ctx.fillStyle = `rgb(${p.r}, ${p.g}, ${p.b})`
        ctx.fillRect(x, y, dot, dot)
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [size.height, size.width])

  function burst() {
    for (const p of particles.current) {
      const a = Math.random() * Math.PI * 2
      const speed = 12 + Math.random() * 28
      p.vx += Math.cos(a) * speed
      p.vy += Math.sin(a) * speed
    }
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={burst}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#09090b', cursor: 'pointer' }}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
        pointer.current.x = 0.5
        pointer.current.y = 0.5
      }}
    >
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} aria-label="Particle portrait" />
      {src && loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.65)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to part · Click to burst
      </div>
    </div>
  )
}

export const particlePortrait: EffectDefinition = {
  id: 'particle-portrait',
  name: 'Particle portrait',
  summary: 'Your photograph becomes a depth cloud of spring-loaded particles that part for the pointer and burst on click.',
  drivers: ['pointer'],
  componentName: 'ParticlePortrait',
  Component: ParticlePortrait,
}
