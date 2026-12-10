import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { useAnimationFrame } from '../../lib/scroll'

/** A mirrored pattern spreads out from the middle. */
export function Kaleidoscope({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef(0.5)
  const picture = useLoadedImage(effectArt('kaleidoscope'))
  const imageRef = useRef<HTMLImageElement | null>(null)
  imageRef.current = picture.image

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const size = 520
    if (canvas.width !== size) canvas.width = canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, size, size)
    ctx.save()
    ctx.translate(size / 2, size / 2)
    const slices = 12
    const image = imageRef.current
    for (let i = 0; i < slices; i += 1) {
      ctx.save()
      ctx.rotate((i * Math.PI * 2) / slices)
      if (i % 2) ctx.scale(1, -1)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.arc(0, 0, size / 2, -Math.PI / slices, Math.PI / slices)
      ctx.closePath()
      ctx.clip()
      if (image) {
        ctx.drawImage(image, -40 + pointer.current * 24, -20, 280, 220)
      } else {
        ctx.fillStyle = `hsl(${(time / 30 + pointer.current * 80) % 360} 55% 62%)`
        ctx.beginPath()
        ctx.arc(40 + pointer.current * 30, 20, 36, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
    ctx.restore()
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = (event.clientX - rect.left) / rect.width
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('kaleidoscope')})` }}
    >
      <canvas ref={canvasRef} aria-label="Kaleidoscope" style={{ width: 'min(100%, 520px)', height: 'auto' }} />
    </div>
  )
}

export const kaleidoscope: EffectDefinition = {
  id: 'kaleidoscope',
  name: 'Kaleidoscope',
  summary: 'A mirrored pattern spreads out from the middle and follows the pointer.',
  drivers: ['pointer', 'time'],
  componentName: 'Kaleidoscope',
  Component: Kaleidoscope,
}
