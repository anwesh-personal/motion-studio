import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { useAnimationFrame } from '../../lib/scroll'

function fish(ctx: CanvasRenderingContext2D, x: number, y: number, flip: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(flip, 1)
  ctx.fillStyle = '#e2ff57'
  ctx.fillRect(0, 0, 18, 8)
  ctx.fillRect(-6, 2, 6, 4)
  ctx.fillStyle = '#12110f'
  ctx.fillRect(12, 2, 2, 2)
  ctx.restore()
}

/** Pixel animals swim behind the page. */
export function PixelAnimals({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const picture = useLoadedImage(effectArt('pixel-animals'))
  const imageRef = useRef<HTMLImageElement | null>(null)
  imageRef.current = picture.image
  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = 640
    const h = 360
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const image = imageRef.current
    if (image) ctx.drawImage(image, 0, 0, w, h)
    else {
      ctx.fillStyle = '#16343c'
      ctx.fillRect(0, 0, w, h)
    }
    for (let i = 0; i < 5; i += 1) {
      const x = ((time / 12 + i * 140) % (w + 40)) - 20
      const y = 50 + i * 56 + Math.sin(time / 400 + i) * 10
      fish(ctx, x, y, 1)
    }
  })
  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('pixel-animals')})` }}>
      <canvas ref={canvasRef} aria-label="Swimming pixel animals" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', background: '#f3efe6', color: '#1c1916', padding: '18px 28px', borderRadius: 16, fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 40 }}>The page</div>
    </div>
  )
}

export const pixelAnimals: EffectDefinition = {
  id: 'pixel-animals',
  name: 'Pixel animals',
  summary: 'Pixel animals swim behind the page.',
  drivers: ['time'],
  componentName: 'PixelAnimals',
  Component: PixelAnimals,
}
