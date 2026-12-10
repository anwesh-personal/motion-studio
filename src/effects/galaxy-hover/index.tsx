import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** A lens follows the pointer and shows the night inside the portrait. */
export function GalaxyHover({ src = effectArt('galaxy-hover'), field = '/art/galaxy-field.jpg', className }: { src?: string; field?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.42 })
  const face = useLoadedImage(src)
  const sky = useLoadedImage(field)
  useAnimationFrame(() => {
    const canvas = canvasRef.current
    if (!canvas || !face.image) return
    const w = 480
    const h = 640
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(face.image, 0, 0, w, h)
    if (!sky.image) return
    ctx.save()
    ctx.beginPath()
    ctx.arc(pointer.current.x * w, pointer.current.y * h, 78, 0, Math.PI * 2)
    ctx.clip()
    ctx.drawImage(sky.image, 0, 0, w, h)
    ctx.restore()
  })
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: '#141210' }}
    >
      <canvas ref={canvasRef} aria-label="Galaxy lens on a head" style={{ height: '100%', width: 'auto', maxWidth: '100%' }} />
    </div>
  )
}

export const galaxyHover: EffectDefinition = {
  id: 'galaxy-hover',
  name: 'Galaxy hover',
  summary: 'A lens follows the pointer and shows a star field inside the head.',
  drivers: ['pointer'],
  componentName: 'GalaxyHover',
  Component: GalaxyHover,
}
