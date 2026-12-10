import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { clamp, useElementSize } from '../../lib/scroll'

/** Live Sobel-edge architectural blueprint sketch generated directly from the after photograph. */
function BlueprintCanvas({ src }: { src: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const w = Math.min(900, Math.round(size.width))
    const h = Math.min(600, Math.round(size.height))
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return

    drawCover(ctx, image, w, h)
    const srcData = ctx.getImageData(0, 0, w, h).data
    const lum = new Float32Array(w * h)
    for (let i = 0; i < w * h; i += 1) {
      lum[i] = srcData[i * 4] * 0.299 + srcData[i * 4 + 1] * 0.587 + srcData[i * 4 + 2] * 0.114
    }

    const out = ctx.createImageData(w, h)
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const idx = y * w + x
        const gx =
          -lum[idx - w - 1] - 2 * lum[idx - 1] - lum[idx + w - 1] +
          lum[idx - w + 1] + 2 * lum[idx + 1] + lum[idx + w + 1]
        const gy =
          -lum[idx - w - 1] - 2 * lum[idx - w] - lum[idx - w + 1] +
          lum[idx + w - 1] + 2 * lum[idx + w] + lum[idx + w + 1]
        const mag = Math.min(255, Math.hypot(gx, gy) * 1.15)
        const ink = Math.min(1, mag / 180)
        // Warm drafting vellum (#f3efe5) with crisp charcoal blueprint ink (#1b1d24)
        const p = idx * 4
        out.data[p] = Math.round(243 - ink * 216)
        out.data[p + 1] = Math.round(239 - ink * 210)
        out.data[p + 2] = Math.round(229 - ink * 195)
        out.data[p + 3] = 255
      }
    }
    ctx.putImageData(out, 0, 0)

    // Subtle architectural drafting grid overlay
    ctx.strokeStyle = 'rgba(28, 36, 52, 0.08)'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 48) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y < h; y += 48) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  }, [loaded.image, size.height, size.width])

  return (
    <div ref={hostRef} style={{ width: '100%', height: '100%', background: '#f3efe5' }}>
      <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }} />
    </div>
  )
}

/** Drag a divider to wipe a live architectural edge-sketch directly into the rendered picture. */
export function BeforeAfterHero({
  before,
  after,
  src = effectArt('before-after-hero'),
  beforeLabel = 'Blueprint',
  afterLabel = 'Built',
  initial = 0.5,
  className,
}: {
  before?: ReactNode
  after?: ReactNode
  src?: string
  beforeLabel?: string
  afterLabel?: string
  initial?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState(initial)
  const dragging = useRef(false)

  function setFromClientX(clientX: number) {
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    setRatio(clamp((clientX - rect.left) / rect.width))
  }

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', touchAction: 'none', background: '#121318', cursor: 'ew-resize' }}
      onPointerDown={(event) => {
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        setFromClientX(event.clientX)
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return
        setFromClientX(event.clientX)
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
    >
      <div style={{ position: 'absolute', inset: 0 }}>{before ?? <BlueprintCanvas src={src} />}</div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${ratio * 100}%)` }}>
        {after ?? <img src={src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: 16,
          background: 'rgba(18, 20, 26, 0.72)',
          backdropFilter: 'blur(8px)',
          color: '#f4f1ea',
          padding: '5px 11px',
          borderRadius: 999,
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        {beforeLabel}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          background: 'rgba(18, 20, 26, 0.72)',
          backdropFilter: 'blur(8px)',
          color: '#e7ff6a',
          padding: '5px 11px',
          borderRadius: 999,
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        {afterLabel}
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Before and after divider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') setRatio((value) => clamp(value - 0.04))
          if (event.key === 'ArrowRight') setRatio((value) => clamp(value + 0.04))
        }}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${ratio * 100}%`,
          width: 2,
          transform: 'translateX(-1px)',
          background: '#e7ff6a',
          boxShadow: '0 0 18px rgba(231, 255, 106, 0.65)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 48,
            height: 48,
            borderRadius: '50%',
            background: 'rgba(12, 14, 18, 0.9)',
            border: '1.5px solid #e7ff6a',
            color: '#f4f1ea',
            display: 'grid',
            placeItems: 'center',
            font: '600 11px Outfit, system-ui, sans-serif',
            letterSpacing: '0.08em',
            boxShadow: '0 10px 28px rgba(0,0,0,0.45)',
          }}
        >
          ⇆
        </span>
      </div>
    </div>
  )
}

export const beforeAfterHero: EffectDefinition = {
  id: 'before-after-hero',
  name: 'Before / after hero',
  summary: 'Drag the divider to wipe a live architectural edge-blueprint seamlessly into the full photograph.',
  drivers: ['drag'],
  componentName: 'BeforeAfterHero',
  Component: BeforeAfterHero,
}
