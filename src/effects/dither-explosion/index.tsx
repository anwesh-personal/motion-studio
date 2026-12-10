import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { paintRidge } from '../../lib/artwork'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { EffectHint, PictureStatus, ScrollScene, useAnimationFrame, useElementSize } from '../../lib/scroll'

const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

type Dot = { x: number; y: number; r: number; g: number; b: number }

function DitherFrame({
  progress,
  src,
  paint,
}: {
  progress: number
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dots = useRef<Dot[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const progressRef = useRef(progress)
  progressRef.current = progress
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const sampleW = 280
  const sampleH = 160

  useEffect(() => {
    if (src && loaded.status !== 'ready') return
    const sample = document.createElement('canvas')
    sample.width = sampleW
    sample.height = sampleH
    const ctx = sample.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    try {
      if (loaded.image) drawCover(ctx, loaded.image, sampleW, sampleH)
      else (paint ?? ((context, w, h) => paintRidge(context, w, h, 2, 'color')))(ctx, sampleW, sampleH)
      const data = ctx.getImageData(0, 0, sampleW, sampleH).data
      const next: Dot[] = []
      for (let y = 0; y < sampleH; y += 2) {
        for (let x = 0; x < sampleW; x += 2) {
          const i = (y * sampleW + x) * 4
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]
          const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255
          const threshold = (bayer[y % 4][x % 4] + 0.5) / 16
          if (lum > threshold) next.push({ x, y, r, g, b })
        }
      }
      dots.current = next
    } catch {
      dots.current = []
    }
  }, [loaded.image, loaded.status, paint, src])

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#070709'
    ctx.fillRect(0, 0, w, h)
    const scaleX = w / sampleW
    const scaleY = h / sampleH
    const cx = w / 2
    const cy = h / 2
    const p = progressRef.current
    const px = pointer.current.x * w
    const py = pointer.current.y * h
    const shoveRadius = 170 * dpr

    ctx.lineCap = 'round'
    for (const dot of dots.current) {
      const x = dot.x * scaleX
      const y = dot.y * scaleY
      const angle = Math.atan2(y - cy, x - cx)
      const dist = Math.hypot(x - cx, y - cy) / Math.max(cx, cy)
      const travel = p ** 1.15 * (22 + dist * Math.max(w, h) * 0.34)
      const shoveDist = Math.hypot(x - px, y - py) || 1
      const shove = pointer.current.active && shoveDist < shoveRadius ? ((1 - shoveDist / shoveRadius) ** 2) * 76 * dpr : 0
      const x2 = x + Math.cos(angle) * travel + ((x - px) / shoveDist) * shove
      const y2 = y + Math.sin(angle) * travel * 0.75 + ((y - py) / shoveDist) * shove
      if (travel > 1 || shove > 1) {
        ctx.strokeStyle = `rgba(${dot.r}, ${dot.g}, ${dot.b}, 0.72)`
        ctx.lineWidth = Math.max(1, dpr * 0.9)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }
      ctx.fillStyle = `rgb(${dot.r}, ${dot.g}, ${dot.b})`
      ctx.fillRect(x2 - dpr, y2 - dpr, dpr * 2.2, dpr * 2.2)
    }
  })

  return (
    <div
      ref={hostRef}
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
      style={{ position: 'relative', width: '100%', height: '100%', background: '#070709' }}
    >
      <canvas ref={canvasRef} aria-label="Dither explosion" style={{ width: '100%', height: '100%', display: 'block' }} />
      {src && loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll to explode · Move to scatter</EffectHint>
    </div>
  )
}

/** Scroll, and a dithered picture bursts into streaks of light; pointer sweeps scatter dots live. */
export function DitherExplosion({
  src = effectArt('dither-explosion'),
  paint,
  progress,
  className,
}: {
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  progress?: number
  className?: string
}) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <DitherFrame progress={progress} src={src} paint={paint} />
      </div>
    )
  }
  return (
    <ScrollScene className={className}>
      {(value) => <DitherFrame progress={value} src={src} paint={paint} />}
    </ScrollScene>
  )
}

export const ditherExplosion: EffectDefinition = {
  id: 'dither-explosion',
  name: 'Dither explosion',
  summary: 'Scroll to burst the Bayer-dithered image into light streaks, or sweep the pointer to scatter dots live.',
  drivers: ['scroll'],
  componentName: 'DitherExplosion',
  Component: DitherExplosion,
}
