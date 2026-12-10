import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { useAnimationFrame } from '../../lib/scroll'

/** A wire grid bends into a gravity well and pulses. */
export function WarpedGrid({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const picture = useLoadedImage(effectArt('warped-grid'))
  const imageRef = useRef<HTMLImageElement | null>(null)
  imageRef.current = picture.image
  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = 640
    const h = 400
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const image = imageRef.current
    if (image) ctx.drawImage(image, 0, 0, w, h)
    else {
      ctx.fillStyle = '#07080c'
      ctx.fillRect(0, 0, w, h)
    }
    ctx.strokeStyle = 'rgba(226, 255, 87, 0.75)'
    ctx.lineWidth = 1
    const cols = 24
    const rows = 14
    const pulse = 1 + Math.sin(time / 400) * 0.15
    const points: { x: number; y: number }[] = []
    for (let row = 0; row <= rows; row += 1) {
      for (let col = 0; col <= cols; col += 1) {
        const x = (col / cols) * w
        const y = (row / rows) * h
        const dx = x - pointer.current.x * w
        const dy = y - pointer.current.y * h
        const dist = Math.hypot(dx, dy) || 1
        const pull = Math.min(80, (9000 / dist) * pulse)
        points.push({ x: x - (dx / dist) * pull * 0.15, y: y - (dy / dist) * pull * 0.15 })
      }
    }
    const at = (col: number, row: number) => points[row * (cols + 1) + col]
    ctx.beginPath()
    for (let row = 0; row <= rows; row += 1) {
      for (let col = 0; col <= cols; col += 1) {
        const point = at(col, row)
        if (col === 0) ctx.moveTo(point.x, point.y)
        else ctx.lineTo(point.x, point.y)
      }
    }
    for (let col = 0; col <= cols; col += 1) {
      for (let row = 0; row <= rows; row += 1) {
        const point = at(col, row)
        if (row === 0) ctx.moveTo(point.x, point.y)
        else ctx.lineTo(point.x, point.y)
      }
    }
    ctx.stroke()
  })
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('warped-grid')})` }}
    >
      <canvas ref={canvasRef} aria-label="Warped grid" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: '50%', top: '46%', transform: 'translate(-50%, -50%)', color: '#f4f1ea', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 64, pointerEvents: 'none' }}>Hero</div>
    </div>
  )
}

export const warpedGrid: EffectDefinition = {
  id: 'warped-grid',
  name: 'Warped grid',
  summary: 'A wire grid bends into a gravity well and pulses behind the hero.',
  drivers: ['pointer', 'time'],
  componentName: 'WarpedGrid',
  Component: WarpedGrid,
}
