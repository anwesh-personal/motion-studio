import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { useAnimationFrame } from '../../lib/scroll'

/** Dots heat up wherever the pointer rests. */
export function HeatMap({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const heat = useRef<Float32Array>(new Float32Array(36 * 20))
  const pointer = useRef({ x: -1, y: -1 })
  const picture = useLoadedImage(effectArt('heat-map'))
  const imageRef = useRef<HTMLImageElement | null>(null)
  imageRef.current = picture.image
  useAnimationFrame(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const cols = 36
    const rows = 20
    const w = 720
    const h = 400
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const px = pointer.current.x * cols
    const py = pointer.current.y * rows
    const image = imageRef.current
    if (image) ctx.drawImage(image, 0, 0, w, h)
    else {
      ctx.fillStyle = '#07080c'
      ctx.fillRect(0, 0, w, h)
    }
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const index = row * cols + col
        const dist = pointer.current.x < 0 ? 99 : Math.hypot(col - px, row - py)
        const target = dist < 4 ? 1 - dist / 4 : 0
        heat.current[index] = heat.current[index] * 0.9 + target * 0.1
        const value = heat.current[index]
        ctx.fillStyle = `rgb(${40 + value * 215}, ${40 + value * 40}, ${80 - value * 40})`
        ctx.beginPath()
        ctx.arc((col + 0.5) * (w / cols), (row + 0.5) * (h / rows), 5 + value * 4, 0, Math.PI * 2)
        ctx.fill()
      }
    }
  })
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
      }}
      onPointerLeave={() => {
        pointer.current = { x: -1, y: -1 }
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('heat-map')})` }}
    >
      <canvas ref={canvasRef} aria-label="Heat map" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  )
}

export const heatMap: EffectDefinition = {
  id: 'heat-map',
  name: 'Heat map',
  summary: 'Dots heat up wherever the pointer rests, like a thermal camera.',
  drivers: ['pointer'],
  componentName: 'HeatMap',
  Component: HeatMap,
}
