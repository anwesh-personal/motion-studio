import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Spot = { x: number; y: number; heat: number }

/** Move or rest the pointer to ignite a glowing infrared thermal bloom over the night-vision scene. */
export function HeatMap({ src = effectArt('heat-map'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)
  const trail = useRef<Spot[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Draw base artwork with cool deep thermal-indigo wash
    drawCover(ctx, image, w, h)
    ctx.fillStyle = 'rgba(10, 14, 38, 0.58)'
    ctx.fillRect(0, 0, w, h)

    if (!pointer.current.active) {
      const ix = 0.5 + Math.cos(time / 1200) * 0.22
      const iy = 0.5 + Math.sin(time / 950) * 0.18
      trail.current.push({ x: ix, y: iy, heat: 0.85 })
    } else {
      trail.current.push({ x: pointer.current.x, y: pointer.current.y, heat: 1 })
    }
    if (trail.current.length > 42) trail.current.shift()

    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    let peak = 0
    for (let i = trail.current.length - 1; i >= 0; i -= 1) {
      const s = trail.current[i]
      s.heat *= 0.945
      if (s.heat < 0.02) {
        trail.current.splice(i, 1)
        continue
      }
      if (s.heat > peak) peak = s.heat
      const cx = s.x * w
      const cy = s.y * h
      const r = (48 + s.heat * 88) * dpr
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r)
      g.addColorStop(0, `rgba(255, 252, 210, ${(s.heat * 0.75).toFixed(3)})`)
      g.addColorStop(0.24, `rgba(255, 130, 32, ${(s.heat * 0.58).toFixed(3)})`)
      g.addColorStop(0.55, `rgba(210, 28, 128, ${(s.heat * 0.36).toFixed(3)})`)
      g.addColorStop(0.82, `rgba(68, 36, 190, ${(s.heat * 0.18).toFixed(3)})`)
      g.addColorStop(1, 'rgba(20, 14, 70, 0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    // Crisp thermal contour crosshair at active spot
    const head = trail.current[trail.current.length - 1]
    if (head) {
      const hx = head.x * w
      const hy = head.y * h
      ctx.strokeStyle = 'rgba(255, 240, 180, 0.55)'
      ctx.lineWidth = 1.2 * dpr
      ctx.beginPath()
      ctx.arc(hx, hy, 26 * dpr, 0, Math.PI * 2)
      ctx.stroke()
    }

    if (readoutRef.current) {
      const temp = (24.4 + peak * 68.5).toFixed(1)
      readoutRef.current.textContent = `${temp}°C`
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#080b18', overflow: 'hidden', cursor: 'crosshair' }}
    >
      <canvas ref={canvasRef} aria-label="Infrared thermal heat map" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            background: 'rgba(8, 10, 18, 0.72)',
            border: '1px solid rgba(244,241,234,0.16)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#f4f1ea',
            font: '500 11px Outfit, sans-serif',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          Hover or rest to build thermal heat
        </span>
        <span
          ref={readoutRef}
          style={{
            background: 'rgba(8, 10, 18, 0.78)',
            border: '1px solid rgba(255, 140, 50, 0.45)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#ffb464',
            font: '600 11px ui-monospace, monospace',
          }}
        >
          68.4°C
        </span>
      </div>
    </div>
  )
}

export const heatMap: EffectDefinition = {
  id: 'heat-map',
  name: 'Heat map',
  summary: 'Move or rest the pointer to paint glowing infrared thermal plumes and contour heat over the photograph.',
  drivers: ['pointer'],
  componentName: 'HeatMap',
  Component: HeatMap,
}
