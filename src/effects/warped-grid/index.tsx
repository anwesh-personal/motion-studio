import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** A glowing spacetime mesh bends into a gravity well around the pointer over a dark-graded photographic field. */
export function WarpedGrid({ src = effectArt('warped-grid'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const smooth = useRef({ x: 0.5, y: 0.5 })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const image = loaded.image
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

    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1400) * 0.24
      pointer.current.y = 0.5 + Math.sin(time / 1100) * 0.18
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.12
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.12

    if (image) {
      drawCover(ctx, image, w, h)
      ctx.fillStyle = 'rgba(7, 9, 14, 0.64)'
      ctx.fillRect(0, 0, w, h)
    } else {
      ctx.fillStyle = '#07090e'
      ctx.fillRect(0, 0, w, h)
    }

    const gx = smooth.current.x * w
    const gy = smooth.current.y * h

    // Glowing gravity well bloom
    const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, Math.min(w, h) * 0.36)
    glow.addColorStop(0, 'rgba(231, 255, 106, 0.28)')
    glow.addColorStop(0.45, 'rgba(110, 190, 255, 0.12)')
    glow.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)

    const cols = 28
    const rows = 16
    const pulse = 1 + Math.sin(time / 380) * 0.14
    const pts: { x: number; y: number }[] = []

    for (let row = 0; row <= rows; row += 1) {
      for (let col = 0; col <= cols; col += 1) {
        const x = (col / cols) * w
        const y = (row / rows) * h
        const dx = x - gx
        const dy = y - gy
        const dist = Math.hypot(dx, dy) || 1
        const pull = Math.min(dist * 0.68, ((11500 * dpr * dpr) / (dist + 36 * dpr)) * pulse * 0.38)
        pts.push({ x: x - (dx / dist) * pull, y: y - (dy / dist) * pull })
      }
    }

    const at = (c: number, r: number) => pts[r * (cols + 1) + c]
    ctx.strokeStyle = 'rgba(231, 255, 106, 0.62)'
    ctx.lineWidth = 1.15 * dpr
    ctx.beginPath()
    for (let r = 0; r <= rows; r += 1) {
      for (let c = 0; c <= cols; c += 1) {
        const p = at(c, r)
        if (c === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      }
    }
    for (let c = 0; c <= cols; c += 1) {
      for (let r = 0; r <= rows; r += 1) {
        const p = at(c, r)
        if (r === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      }
    }
    ctx.stroke()

    // Crisp singularity node
    ctx.fillStyle = '#e7ff6a'
    ctx.beginPath()
    ctx.arc(gx, gy, 4 * dpr, 0, Math.PI * 2)
    ctx.fill()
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07090e', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} aria-label="Warped gravity grid" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          color: '#f4f1ea',
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 'clamp(44px, 7vw, 82px)',
          letterSpacing: '-0.03em',
          textShadow: '0 10px 36px rgba(0,0,0,0.85)',
          pointerEvents: 'none',
        }}
      >
        Gravity
      </div>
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
        Move to pull spacetime mesh
      </div>
    </div>
  )
}

export const warpedGrid: EffectDefinition = {
  id: 'warped-grid',
  name: 'Warped grid',
  summary: 'A glowing coordinate mesh bends into a pulsing gravity well around the pointer over the artwork.',
  drivers: ['pointer', 'time'],
  componentName: 'WarpedGrid',
  Component: WarpedGrid,
}
