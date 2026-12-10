import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame, useElementSize } from '../../lib/scroll'

/** The pointer drags the picture like liquid, then it settles. */
export function LiquidDrag({ src = effectArt('liquid-drag'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const field = useRef<{ dx: number; dy: number }[]>([])
  const source = useRef<ImageData | null>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const photo = loaded.image
    if (!canvas || size.width < 2 || !photo) return
    const w = 240
    const h = 150
    if (!field.current.length) field.current = Array.from({ length: w * h }, () => ({ dx: 0, dy: 0 }))
    if (!source.current) source.current = sample(photo, w, h)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const px = pointer.current.x * w
    const py = pointer.current.y * h
    const image = ctx.createImageData(w, h)
    const src = source.current.data
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const cell = field.current[y * w + x]
        const dist = Math.hypot(x - px, y - py)
        if (pointer.current.active && dist < 28) {
          cell.dx += (px - x) * 0.08
          cell.dy += (py - y) * 0.08
        }
        cell.dx *= 0.9
        cell.dy *= 0.9
        const sx = Math.min(w - 1, Math.max(0, Math.round(x - cell.dx)))
        const sy = Math.min(h - 1, Math.max(0, Math.round(y - cell.dy)))
        const from = (sy * w + sx) * 4
        const to = (y * w + x) * 4
        image.data[to] = src[from]
        image.data[to + 1] = src[from + 1]
        image.data[to + 2] = src[from + 2]
        image.data[to + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height, active: true }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#12110f' }}
    >
      <canvas ref={canvasRef} aria-label="Liquid drag" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>Drag</div>
    </div>
  )
}

function sample(img: HTMLImageElement, w: number, h: number) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return new ImageData(w, h)
  ctx.drawImage(img, 0, 0, w, h)
  return ctx.getImageData(0, 0, w, h)
}

export const liquidDrag: EffectDefinition = {
  id: 'liquid-drag',
  name: 'Liquid drag',
  summary: 'Drag, and the picture moves like liquid, then settles back.',
  drivers: ['pointer'],
  componentName: 'LiquidDrag',
  Component: LiquidDrag,
}
