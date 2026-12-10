import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** Lush bristle brush strokes automatically paint the artwork onto a dark linen canvas; drag anywhere to paint more. */
export function BrushStroke({ src = effectArt('brush-stroke'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const maskRef = useRef<HTMLCanvasElement | null>(null)
  const autoProgress = useRef(0)
  const lastPt = useRef<{ x: number; y: number } | null>(null)
  const drawing = useRef(false)
  const [resetKey, setResetKey] = useState(0)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    if (size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const m = document.createElement('canvas')
    m.width = Math.round(size.width * dpr)
    m.height = Math.round(size.height * dpr)
    maskRef.current = m
    autoProgress.current = 0
  }, [resetKey, size.height, size.width])

  function dabBristles(mctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, width: number) {
    const dist = Math.hypot(x1 - x0, y1 - y0)
    const steps = Math.max(1, Math.ceil(dist / 6))
    mctx.fillStyle = '#fff'
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps
      const cx = x0 + (x1 - x0) * t
      const cy = y0 + (y1 - y0) * t
      for (let b = -4; b <= 4; b += 1) {
        const spread = (b / 4) * width * 0.55
        const r = width * (0.18 + ((Math.abs(b * 37) % 10) / 30))
        mctx.beginPath()
        mctx.arc(cx + spread * 0.4, cy + spread, r, 0, Math.PI * 2)
        mctx.fill()
      }
    }
  }

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const mask = maskRef.current
    const image = loaded.image
    if (!canvas || !mask || !image || size.width < 2 || size.height < 2) return
    const w = mask.width
    const h = mask.height
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }

    // Automatic initial painterly sweep across the canvas
    if (autoProgress.current < 1) {
      const mctx = mask.getContext('2d')
      if (mctx) {
        const prev = autoProgress.current
        const next = Math.min(1, prev + 0.016)
        const strokeAt = (t: number) => {
          const band = Math.floor(t * 3)
          const u = (t * 3) % 1
          const dir = band % 2 === 0 ? u : 1 - u
          const x = w * (0.08 + dir * 0.84)
          const y = h * (0.24 + band * 0.26) + Math.sin(u * Math.PI * 2.5 + band) * h * 0.07
          return { x, y }
        }
        const a = strokeAt(prev)
        const b = strokeAt(next)
        dabBristles(mctx, a.x, a.y, b.x, b.y, Math.min(w, h) * 0.14)
        autoProgress.current = next
      }
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    // Dark textured gallery paper background
    ctx.fillStyle = '#0c0d11'
    ctx.fillRect(0, 0, w, h)

    // Faint blueprint hint underneath
    ctx.save()
    ctx.globalAlpha = 0.12
    drawCover(ctx, image, w, h)
    ctx.restore()

    // Composite painted full-color artwork strictly through the bristle mask
    const layer = document.createElement('canvas')
    layer.width = w
    layer.height = h
    const lctx = layer.getContext('2d')
    if (!lctx) return
    lctx.drawImage(mask, 0, 0)
    lctx.globalCompositeOperation = 'source-in'
    drawCover(lctx, image, w, h)
    ctx.drawImage(layer, 0, 0)
  })

  function paintPoint(clientX: number, clientY: number, rect: DOMRect) {
    const mask = maskRef.current
    if (!mask) return
    const mctx = mask.getContext('2d')
    if (!mctx) return
    const x = ((clientX - rect.left) / rect.width) * mask.width
    const y = ((clientY - rect.top) / rect.height) * mask.height
    const prev = lastPt.current ?? { x, y }
    dabBristles(mctx, prev.x, prev.y, x, y, Math.min(mask.width, mask.height) * 0.15)
    lastPt.current = { x, y }
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerDown={(event) => {
        drawing.current = true
        lastPt.current = null
        paintPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
      }}
      onPointerMove={(event) => {
        if (!drawing.current) return
        paintPoint(event.clientX, event.clientY, event.currentTarget.getBoundingClientRect())
      }}
      onPointerUp={() => {
        drawing.current = false
        lastPt.current = null
      }}
      onPointerLeave={() => {
        drawing.current = false
        lastPt.current = null
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#0c0d11', overflow: 'hidden', cursor: 'crosshair', touchAction: 'none' }}
    >
      <canvas ref={canvasRef} aria-label="Brush stroke reveal" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, bottom: 16, display: 'flex', gap: 8, zIndex: 4 }}>
        <span
          style={{
            background: 'rgba(8, 10, 14, 0.72)',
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
          Drag to paint more artwork
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            setResetKey((k) => k + 1)
          }}
          style={{
            background: '#e7ff6a',
            color: '#0b0c0e',
            border: 0,
            borderRadius: 999,
            padding: '6px 12px',
            font: '600 11px Outfit, sans-serif',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          Repaint
        </button>
      </div>
    </div>
  )
}

export const brushStroke: EffectDefinition = {
  id: 'brush-stroke',
  name: 'Brush stroke',
  summary: 'Textured bristle strokes sweep across to paint the artwork into view; drag anywhere to brush more onto the canvas.',
  drivers: ['time', 'pointer'],
  componentName: 'BrushStroke',
  Component: BrushStroke,
}
