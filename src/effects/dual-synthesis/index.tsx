import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

type Mode = 'human' | 'balanced' | 'machine'

const MODES: readonly { id: Mode; label: string; seam: number }[] = [
  { id: 'human', label: 'Human', seam: 0.74 },
  { id: 'balanced', label: 'Balanced', seam: 0.5 },
  { id: 'machine', label: 'Machine', seam: 0.28 },
]

/** A magnetic seam compares warm intuition with cool machine precision. */
export function DualSynthesis({ src = effectArt('dual-synthesis'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const edgeRef = useRef<HTMLCanvasElement>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const reduced = usePrefersReducedMotion()
  const [mode, setMode] = useState<Mode>('balanced')
  const [pointer, setPointer] = useState({ x: 0.5, y: 0.5, on: false })
  const base = MODES.find((item) => item.id === mode)?.seam ?? 0.5
  const seam = pointer.on ? base * 0.42 + pointer.x * 0.58 : base
  const bow = (pointer.y - 0.5) * 18
  const left = `polygon(0 0, ${seam * 100}% 0, ${seam * 100 + bow}% 100%, 0 100%)`
  const right = `polygon(${seam * 100}% 0, 100% 0, 100% 100%, ${seam * 100 + bow}% 100%)`

  useEffect(() => {
    const canvas = edgeRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const w = Math.max(2, Math.round(Math.min(size.width, 900)))
    const h = Math.max(2, Math.round(w * (size.height / size.width)))
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    drawCover(ctx, image, w, h)
    const data = ctx.getImageData(0, 0, w, h)
    const lum = new Float32Array(w * h)
    for (let i = 0; i < w * h; i += 1) lum[i] = data.data[i * 4] * 0.299 + data.data[i * 4 + 1] * 0.587 + data.data[i * 4 + 2] * 0.114
    const out = ctx.createImageData(w, h)
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const i = y * w + x
        const gx = -lum[i - w - 1] + lum[i - w + 1] - 2 * lum[i - 1] + 2 * lum[i + 1] - lum[i + w - 1] + lum[i + w + 1]
        const gy = -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1]
        const mag = Math.min(255, Math.hypot(gx, gy) * 1.3)
        const p = i * 4
        out.data[p] = mag * 0.45
        out.data[p + 1] = mag * 0.75
        out.data[p + 2] = mag
        out.data[p + 3] = mag > 28 ? 210 : 0
      }
    }
    ctx.clearRect(0, 0, w, h)
    ctx.putImageData(out, 0, 0)
  }, [loaded.image, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setPointer({
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          on: true,
        })
      }}
      onPointerLeave={() => setPointer((current) => ({ ...current, on: false }))}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#05060a', color: '#f7f4ef', cursor: reduced ? 'default' : 'ew-resize' }}
    >
      <img src={src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.45) saturate(1.35) brightness(1.05)', clipPath: left }} />
      <img src={src} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'hue-rotate(190deg) saturate(0.7) brightness(0.82) contrast(1.2)', clipPath: right }} />
      <canvas ref={edgeRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', mixBlendMode: 'screen', opacity: mode === 'human' ? 0.25 : 0.85, clipPath: right, pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', clipPath: left, borderRight: '1px solid transparent' }} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        <path d={`M ${seam * 100} 0 Q ${seam * 100 + bow * 0.35} 50 ${seam * 100 + bow} 100`} fill="none" stroke="rgba(255,248,240,0.9)" strokeWidth="0.45" />
      </svg>
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 20, top: 18, maxWidth: 240 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ffc39a' }}>Warm analog intuition</div>
      </div>
      <div style={{ position: 'absolute', right: 20, top: 18, maxWidth: 240, textAlign: 'right' }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9fd4ff' }}>Cool machine precision</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 18, display: 'flex', justifyContent: 'center', gap: 8 }}>
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={mode === item.id}
            onClick={() => setMode(item.id)}
            style={{
              cursor: 'pointer',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.24)',
              background: mode === item.id ? '#f4efe6' : 'rgba(6,8,12,0.55)',
              color: mode === item.id ? '#14120f' : '#f4efe6',
              padding: '8px 16px',
              font: '600 12px Outfit, system-ui, sans-serif',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              backdropFilter: 'blur(8px)',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const dualSynthesis: EffectDefinition = {
  id: 'dual-synthesis',
  name: 'Dual Synthesis',
  summary: 'Drag a magnetic seam between warm intuition and cool precision, or lock a mode pill.',
  drivers: ['pointer', 'hover'],
  componentName: 'DualSynthesis',
  Component: DualSynthesis,
}
