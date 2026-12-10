import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

type Dot = { x: number; y: number; ox: number; oy: number; color: string }

/** Halftone dots shove aside for the pointer, then spring back. */
export function HalftoneHover({ src = effectArt('halftone-hover'), className }: { src?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const dots = useRef<Dot[]>([])
  const pointer = useRef({ x: -100, y: -100, active: false })
  const loaded = useLoadedImage(src)

  useAnimationFrame(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image) return
    const w = 480
    const h = 300
    if (!dots.current.length) {
      const sample = document.createElement('canvas')
      sample.width = w
      sample.height = h
      const ctx = sample.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(image, 0, 0, w, h)
      const data = ctx.getImageData(0, 0, w, h).data
      for (let y = 8; y < h; y += 10) {
        for (let x = 8; x < w; x += 10) {
          const i = (y * w + x) * 4
          dots.current.push({ x, y, ox: 0, oy: 0, color: `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})` })
        }
      }
    }
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#12110f'
    ctx.fillRect(0, 0, w, h)
    for (const dot of dots.current) {
      const dx = dot.x - pointer.current.x
      const dy = dot.y - pointer.current.y
      const dist = Math.hypot(dx, dy) || 1
      const force = pointer.current.active && dist < 50 ? (1 - dist / 50) * 22 : 0
      dot.ox += ((dx / dist) * force - dot.ox) * 0.2
      dot.oy += ((dy / dist) * force - dot.oy) * 0.2
      ctx.fillStyle = dot.color
      ctx.beginPath()
      ctx.arc(dot.x + dot.ox, dot.y + dot.oy, 3.2, 0, Math.PI * 2)
      ctx.fill()
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const canvas = canvasRef.current
        if (!canvas) return
        pointer.current = {
          x: ((event.clientX - rect.left) / rect.width) * 480,
          y: ((event.clientY - rect.top) / rect.height) * 300,
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, background: '#12110f' }}
    >
      <canvas ref={canvasRef} aria-label="Halftone hover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  )
}

export const halftoneHover: EffectDefinition = {
  id: 'halftone-hover',
  name: 'Halftone hover',
  summary: 'The dots shove aside for the pointer, then spring back.',
  drivers: ['pointer'],
  componentName: 'HalftoneHover',
  Component: HalftoneHover,
}
