import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** Smooth velocity-driven fluid displacement: drag or sweep through the picture like viscous liquid mercury. */
export function LiquidDrag({ src = effectArt('liquid-drag'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, vx: 0, vy: 0, active: false })
  const field = useRef<Float32Array | null>(null)
  const sourceRef = useRef<{ w: number; h: number; data: Uint8ClampedArray } | null>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  const W = 320
  const H = 200

  useEffect(() => {
    const photo = loaded.image
    if (!photo) return
    const off = document.createElement('canvas')
    off.width = W
    off.height = H
    const ctx = off.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    drawCover(ctx, photo, W, H)
    sourceRef.current = { w: W, h: H, data: ctx.getImageData(0, 0, W, H).data }
    field.current = new Float32Array(W * H * 2)
  }, [loaded.image])

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const srcData = sourceRef.current
    const f = field.current
    if (!canvas || !srcData || !f || size.width < 2) return
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const px = pointer.current.x * W
    const py = pointer.current.y * H
    const mvx = pointer.current.vx * 1.4
    const mvy = pointer.current.vy * 1.4
    pointer.current.vx *= 0.72
    pointer.current.vy *= 0.72

    const out = ctx.createImageData(W, H)
    const s = srcData.data
    const radius = 38

    for (let y = 0; y < H; y += 1) {
      for (let x = 0; x < W; x += 1) {
        const idx = (y * W + x) * 2
        if (pointer.current.active) {
          const dx = x - px
          const dy = y - py
          const d = Math.hypot(dx, dy)
          if (d < radius) {
            const k = (1 - d / radius) ** 2
            f[idx] += mvx * k * 1.8 - dx * k * 0.08
            f[idx + 1] += mvy * k * 1.8 - dy * k * 0.08
          }
        }
        // Viscous elastic decay
        f[idx] *= 0.92
        f[idx + 1] *= 0.92

        // Clamp sample coordinate with bilinear-like smooth clamping
        const sx = Math.min(W - 1, Math.max(0, Math.round(x - f[idx])))
        const sy = Math.min(H - 1, Math.max(0, Math.round(y - f[idx + 1])))
        const from = (sy * W + sx) * 4
        const to = (y * W + x) * 4
        out.data[to] = s[from]
        out.data[to + 1] = s[from + 1]
        out.data[to + 2] = s[from + 2]
        out.data[to + 3] = 255
      }
    }
    ctx.putImageData(out, 0, 0)
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const nx = (event.clientX - rect.left) / rect.width
        const ny = (event.clientY - rect.top) / rect.height
        const prev = pointer.current
        pointer.current = {
          x: nx,
          y: ny,
          vx: prev.active ? (nx - prev.x) * W : 0,
          vy: prev.active ? (ny - prev.y) * H : 0,
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#090a0d', overflow: 'hidden', cursor: 'grab' }}
    >
      <canvas ref={canvasRef} aria-label="Liquid drag" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          backdropFilter: 'blur(8px)',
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
        Sweep or drag to smear liquid
      </div>
    </div>
  )
}

export const liquidDrag: EffectDefinition = {
  id: 'liquid-drag',
  name: 'Liquid drag',
  summary: 'Sweep or drag across the photograph to pull and swirl its pixels like viscous liquid, then watch them settle.',
  drivers: ['pointer'],
  componentName: 'LiquidDrag',
  Component: LiquidDrag,
}
