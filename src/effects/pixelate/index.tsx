import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { paintRidge } from '../../lib/artwork'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'

/** The picture breaks into big blocks, then sharpens. */
export function Pixelate({ src = effectArt('pixelate'), className }: { src?: string; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [block, setBlock] = useState(28)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || (src && loaded.status !== 'ready')) return
    const w = 640
    const h = 400
    canvas.width = w
    canvas.height = h
    const source = document.createElement('canvas')
    source.width = w
    source.height = h
    const sourceCtx = source.getContext('2d')
    const ctx = canvas.getContext('2d')
    if (!sourceCtx || !ctx) return
    if (loaded.image) sourceCtx.drawImage(loaded.image, 0, 0, w, h)
    else paintRidge(sourceCtx, w, h, 0, 'color')
    const size = Math.max(1, Math.round(block))
    const smallW = Math.max(1, Math.round(w / size))
    const smallH = Math.max(1, Math.round(h / size))
    const tiny = document.createElement('canvas')
    tiny.width = smallW
    tiny.height = smallH
    const tinyCtx = tiny.getContext('2d')
    if (!tinyCtx) return
    tinyCtx.imageSmoothingEnabled = false
    tinyCtx.drawImage(source, 0, 0, smallW, smallH)
    ctx.imageSmoothingEnabled = false
    ctx.drawImage(tiny, 0, 0, smallW, smallH, 0, 0, w, h)
  }, [block, loaded.image, loaded.status, src])

  return (
    <button
      type="button"
      className={className}
      onClick={() => setBlock((value) => (value <= 2 ? 36 : Math.max(1, Math.round(value / 2))))}
      style={{ display: 'block', width: '100%', height: '100%', minHeight: 480, padding: 0, border: 0, background: '#12110f', position: 'relative', cursor: 'pointer' }}
    >
      <canvas ref={canvasRef} aria-label="Pixelated picture" style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }} />
      <span style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>Click · blocks {block}</span>
    </button>
  )
}

export const pixelate: EffectDefinition = {
  id: 'pixelate',
  name: 'Pixelate',
  summary: 'The picture breaks into big blocks, then sharpens when you click.',
  drivers: ['pointer'],
  componentName: 'Pixelate',
  Component: Pixelate,
}
