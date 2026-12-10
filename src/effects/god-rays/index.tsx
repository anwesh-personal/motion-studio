import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { useAnimationFrame } from '../../lib/scroll'

/** Shafts of light turn across a dark scene. */
export function GodRays({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const picture = useLoadedImage(effectArt('god-rays'))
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
      ctx.fillStyle = '#0c1420'
      ctx.fillRect(0, 0, w, h)
    }
    ctx.save()
    ctx.translate(w * 0.72, h * 0.18)
    ctx.rotate(time / 4000)
    for (let i = 0; i < 14; i += 1) {
      ctx.rotate((Math.PI * 2) / 14)
      ctx.fillStyle = 'rgba(232, 214, 170, 0.09)'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-26, h)
      ctx.lineTo(26, h)
      ctx.fill()
    }
    ctx.restore()
    ctx.fillStyle = '#d7e3ea'
    ctx.beginPath()
    ctx.moveTo(80, h)
    ctx.lineTo(220, h * 0.42)
    ctx.lineTo(360, h * 0.62)
    ctx.lineTo(520, h * 0.36)
    ctx.lineTo(640, h)
    ctx.fill()
  })
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('god-rays')})` }}>
      <canvas ref={canvasRef} aria-label="God rays over an iceberg" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  )
}

export const godRays: EffectDefinition = {
  id: 'god-rays',
  name: 'God rays',
  summary: 'Shafts of light turn across a dark scene.',
  drivers: ['time'],
  componentName: 'GodRays',
  Component: GodRays,
}
