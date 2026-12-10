import { useEffect, useRef, type MouseEvent } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Dot = { x: number; y: number; r: number; ox: number; oy: number; vx: number; vy: number; color: string }

/** Luminance-scaled halftone dots ripple away from the pointer and shockwave on click. */
export function HalftoneHover({ src = effectArt('halftone-hover'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dots = useRef<Dot[]>([])
  const pointer = useRef({ x: -100, y: -100, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const image = loaded.image
    if (!image || size.width < 2 || size.height < 2) return
    const w = Math.min(720, Math.round(size.width))
    const h = Math.min(480, Math.round(size.height))
    const sample = document.createElement('canvas')
    sample.width = w
    sample.height = h
    const ctx = sample.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    drawCover(ctx, image, w, h)
    const data = ctx.getImageData(0, 0, w, h).data
    const gap = Math.max(9, Math.round(Math.min(w, h) / 48))
    const next: Dot[] = []
    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const i = (Math.floor(y) * w + Math.floor(x)) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
        const radius = Math.max(1.2, (0.22 + lum * 0.85) * (gap * 0.48))
        next.push({ x: x / w, y: y / h, r: radius, ox: 0, oy: 0, vx: 0, vy: 0, color: `rgb(${r}, ${g}, ${b})` })
      }
    }
    dots.current = next
  }, [loaded.image, size.height, size.width])

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#09090c'
    ctx.fillRect(0, 0, w, h)

    const px = pointer.current.x * w
    const py = pointer.current.y * h
    const reach = 130 * dpr

    for (const dot of dots.current) {
      const bx = dot.x * w
      const by = dot.y * h
      const dx = bx - px
      const dy = by - py
      const dist = Math.hypot(dx, dy) || 1
      if (pointer.current.active && dist < reach) {
        const f = ((1 - dist / reach) ** 2) * 9 * dpr
        dot.vx += (dx / dist) * f
        dot.vy += (dy / dist) * f
      }
      dot.vx += -dot.ox * 0.11
      dot.vy += -dot.oy * 0.11
      dot.vx *= 0.8
      dot.vy *= 0.8
      dot.ox += dot.vx
      dot.oy += dot.vy

      ctx.fillStyle = dot.color
      ctx.beginPath()
      ctx.arc(bx + dot.ox, by + dot.oy, dot.r * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  function shockwave(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = rect.width * dpr
    const h = rect.height * dpr
    const cx = (event.clientX - rect.left) * dpr
    const cy = (event.clientY - rect.top) * dpr
    for (const dot of dots.current) {
      const dx = dot.x * w - cx
      const dy = dot.y * h - cy
      const dist = Math.hypot(dx, dy) || 1
      const impulse = Math.max(0, 1 - dist / (280 * dpr)) * 28 * dpr
      dot.vx += (dx / dist) * impulse
      dot.vy += (dy / dist) * impulse
    }
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={shockwave}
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
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#09090c', overflow: 'hidden', cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} aria-label="Halftone hover" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to part · Click for shockwave
      </div>
    </div>
  )
}

export const halftoneHover: EffectDefinition = {
  id: 'halftone-hover',
  name: 'Halftone hover',
  summary: 'Luminance-scaled halftone dots ripple elastically away from the pointer and burst outward on click.',
  drivers: ['pointer'],
  componentName: 'HalftoneHover',
  Component: HalftoneHover,
}
