import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

const ramp = ' .,:;i1tfLCG08@'

/** Live animated ASCII renderer sampling the photograph with scanning light waves and pointer ripple. */
export function AsciiAnimation({
  src = effectArt('ascii-animation'),
  cols = 92,
  rows = 42,
  className,
}: {
  src?: string
  cols?: number
  rows?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sampled = useRef<Uint8ClampedArray | null>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const image = loaded.image
    if (!image) return
    const off = document.createElement('canvas')
    off.width = cols
    off.height = rows
    const ctx = off.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    drawCover(ctx, image, cols, rows)
    sampled.current = ctx.getImageData(0, 0, cols, rows).data
  }, [cols, loaded.image, rows])

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const data = sampled.current
    if (!canvas || !data || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#07090b'
    ctx.fillRect(0, 0, w, h)

    const cellW = w / cols
    const cellH = h / rows
    const fontSize = Math.max(8, Math.floor(Math.min(cellW * 1.45, cellH * 1.15)))
    ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'

    const px = pointer.current.x * cols
    const py = pointer.current.y * rows
    const scanY = ((time * 0.018) % (rows + 12)) - 6

    for (let y = 0; y < rows; y += 1) {
      const scanBoost = Math.max(0, 1 - Math.abs(y - scanY) / 5) * 0.35
      for (let x = 0; x < cols; x += 1) {
        const i = (y * cols + x) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const baseLum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
        const dist = pointer.current.active ? Math.hypot(x - px, (y - py) * 1.8) : 99
        const ripple = pointer.current.active && dist < 14 ? Math.sin(dist * 0.9 - time * 0.014) * (1 - dist / 14) * 0.45 : 0
        const lum = Math.min(1, Math.max(0, baseLum + scanBoost + ripple))
        const ch = ramp[Math.min(ramp.length - 1, Math.floor(lum * ramp.length))]
        if (ch === ' ') continue
        const accent = scanBoost > 0.14 || Math.abs(ripple) > 0.12
        ctx.fillStyle = accent ? '#e7ff6a' : `rgb(${Math.min(255, r + 40)}, ${Math.min(255, g + 48)}, ${Math.min(255, b + 35)})`
        ctx.fillText(ch, (x + 0.5) * cellW, (y + 0.5) * cellH)
      }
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07090b', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} aria-label="ASCII animation" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.75)',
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
        Move to ripple live ASCII matrix
      </div>
    </div>
  )
}

export const asciiAnimation: EffectDefinition = {
  id: 'ascii-animation',
  name: 'ASCII animation',
  summary: 'Color-tinted ASCII glyphs scan across the photograph with a live pointer ripple wave.',
  drivers: ['time', 'pointer'],
  componentName: 'AsciiAnimation',
  Component: AsciiAnimation,
}
