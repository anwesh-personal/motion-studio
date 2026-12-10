import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** A luminous cosmic lens follows the pointer and opens a drifting star field inside the artwork. */
export function GalaxyHover({
  src = effectArt('galaxy-hover'),
  field = '/art/galaxy-field.jpg',
  className,
}: {
  src?: string
  field?: string
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.46, active: false })
  const smooth = useRef({ x: 0.5, y: 0.46 })
  const size = useElementSize(hostRef)
  const face = useLoadedImage(src)
  const sky = useLoadedImage(field)

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas || !face.image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1600) * 0.16
      pointer.current.y = 0.46 + Math.sin(time / 1300) * 0.12
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.12
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.12

    drawCover(ctx, face.image, w, h)

    const lx = smooth.current.x * w
    const ly = smooth.current.y * h
    const radius = Math.min(w, h) * 0.24

    if (sky.image) {
      ctx.save()
      ctx.beginPath()
      ctx.arc(lx, ly, radius, 0, Math.PI * 2)
      ctx.clip()

      // Parallax drift of the deep space nebula inside the lens
      const ox = (0.5 - smooth.current.x) * 80 * dpr + Math.cos(time / 3000) * 18 * dpr
      const oy = (0.5 - smooth.current.y) * 80 * dpr + Math.sin(time / 2600) * 18 * dpr
      drawCover(ctx, sky.image, w, h, ox, oy, 1.25)

      // Twinkling foreground parallax stars inside the portal
      for (let i = 0; i < 40; i += 1) {
        const sx = lx + Math.cos(i * 2.399 + time * 0.00018) * ((i / 40) ** 0.6) * radius * 0.94
        const sy = ly + Math.sin(i * 2.399 + time * 0.00018) * ((i / 40) ** 0.6) * radius * 0.94
        const alpha = 0.35 + Math.sin(time / 420 + i * 1.7) * 0.35
        ctx.fillStyle = `rgba(235, 245, 255, ${alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(sx, sy, (0.9 + (i % 3) * 0.55) * dpr, 0, Math.PI * 2)
        ctx.fill()
      }

      // Soft dark inner rim for optical lens depth
      const inner = ctx.createRadialGradient(lx, ly, radius * 0.65, lx, ly, radius)
      inner.addColorStop(0, 'rgba(0,0,0,0)')
      inner.addColorStop(1, 'rgba(18, 12, 42, 0.72)')
      ctx.fillStyle = inner
      ctx.fillRect(lx - radius, ly - radius, radius * 2, radius * 2)
      ctx.restore()

      // Chromatic glass ring
      ctx.save()
      ctx.strokeStyle = 'rgba(206, 224, 255, 0.85)'
      ctx.lineWidth = 2 * dpr
      ctx.shadowColor = 'rgba(130, 170, 255, 0.9)'
      ctx.shadowBlur = 22 * dpr
      ctx.beginPath()
      ctx.arc(lx, ly, radius, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()
    }
  })

  return (
    <div
      ref={hostRef}
      className={className}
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07080d', overflow: 'hidden', cursor: 'none' }}
    >
      <canvas ref={canvasRef} aria-label="Galaxy hover portal" style={{ width: '100%', height: '100%', display: 'block' }} />
      {face.status !== 'ready' ? <PictureStatus status={face.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 16, 0.72)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move the cosmic lens
      </div>
    </div>
  )
}

export const galaxyHover: EffectDefinition = {
  id: 'galaxy-hover',
  name: 'Galaxy hover',
  summary: 'A glowing cosmic portal lens glides with the pointer, revealing a parallax star field inside the artwork.',
  drivers: ['pointer'],
  componentName: 'GalaxyHover',
  Component: GalaxyHover,
}
