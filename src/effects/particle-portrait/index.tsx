import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { paintPortrait } from '../../lib/artwork'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useElementSize } from '../../lib/scroll'

type Particle = { x: number; y: number; z: number; r: number; g: number; b: number; ox: number; oy: number }

/** A picture becomes a depth cloud that makes way for the pointer. */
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
      if (loaded.image) ctx.drawImage(loaded.image, 0, 0, w, h)
      else paint(ctx, w, h)
      const data = ctx.getImageData(0, 0, w, h).data
      const next: Particle[] = []
      const step = Math.max(4, Math.round(Math.min(w, h) / 110))
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const a = data[i + 3]
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
          if (a < 20 || lum < 0.14) continue
          next.push({ x, y, z: lum, r, g, b, ox: 0, oy: 0 })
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
      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#141210'
      ctx.fillRect(0, 0, w, h)
      const px = pointer.current.active ? pointer.current.x * w : w * 0.5
      const py = pointer.current.active ? pointer.current.y * h : h * 0.5
      const tiltX = (pointer.current.x - 0.5) * 28
      const tiltY = (pointer.current.y - 0.5) * 20
      for (const particle of particles.current) {
        const dx = particle.x - px
        const dy = particle.y - py
        const dist = Math.hypot(dx, dy) || 1
        const reach = Math.max(80, w * 0.16)
        const force = dist < reach ? (1 - dist / reach) ** 2 : 0
        const aimX = (dx / dist) * force * 42
        const aimY = (dy / dist) * force * 42
        particle.ox += (aimX - particle.ox) * 0.16
        particle.oy += (aimY - particle.oy) * 0.16
        const depth = (particle.z - 0.5) * 36
        const x = particle.x + particle.ox + tiltX * particle.z
        const y = particle.y + particle.oy + tiltY * particle.z - depth * 0.15
        ctx.fillStyle = `rgb(${particle.r}, ${particle.g}, ${particle.b})`
        ctx.fillRect(x, y, Math.max(1.4, 2.2 + depth * 0.02), Math.max(1.4, 2.2 + depth * 0.02))
      }
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#141210' }}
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
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        Move
      </div>
    </div>
  )
}

export const particlePortrait: EffectDefinition = {
  id: 'particle-portrait',
  name: 'Particle portrait',
  summary: 'A picture becomes points in depth that move aside for the pointer.',
  drivers: ['pointer'],
  componentName: 'ParticlePortrait',
  Component: ParticlePortrait,
}
