import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame } from '../../lib/scroll'

const LAYERS = 8

function cover(ctx: CanvasRenderingContext2D, image: CanvasImageSource, w: number, h: number) {
  const source = image as HTMLImageElement
  const scale = Math.max(w / source.width, h / source.height)
  const dw = source.width * scale
  const dh = source.height * scale
  ctx.drawImage(source, (w - dw) / 2, (h - dh) / 2, dw, dh)
}

/** Pointer tilts a real depth stack: nearer bands travel farther. */
export function DepthParallax({
  src = effectArt('depth-parallax'),
  strength = 72,
  className,
}: {
  src?: string
  strength?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const smooth = useRef({ x: 0.5, y: 0.5 })
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const image = loaded.image
    if (!image) return
    const w = 720
    const h = 405
    const sample = document.createElement('canvas')
    sample.width = w
    sample.height = h
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true })
    if (!sampleCtx) return
    cover(sampleCtx, image, w, h)
    const color = sampleCtx.getImageData(0, 0, w, h).data
    const depth = new Float32Array(w * h)
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x
        const lum = (color[i * 4] * 0.299 + color[i * 4 + 1] * 0.587 + color[i * 4 + 2] * 0.114) / 255
        const vertical = y / h
        const center = 1 - Math.min(1, Math.hypot(x / w - 0.5, y / h - 0.55) * 1.4)
        depth[i] = Math.min(1, Math.max(0, vertical * 0.62 + lum * 0.23 + center * 0.15))
      }
    }
    for (let pass = 0; pass < 2; pass += 1) {
      const next = depth.slice()
      for (let y = 1; y < h - 1; y += 1) {
        for (let x = 1; x < w - 1; x += 1) {
          const i = y * w + x
          next[i] = (depth[i] * 4 + depth[i - 1] + depth[i + 1] + depth[i - w] + depth[i + w]) / 8
        }
      }
      depth.set(next)
    }

    layerRefs.current.forEach((canvas, layer) => {
      if (!canvas) return
      canvas.width = w
      canvas.height = h
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const band = ctx.createImageData(w, h)
      const low = layer / LAYERS
      const high = (layer + 1) / LAYERS
      for (let i = 0; i < depth.length; i += 1) {
        const value = depth[i]
        const inside = layer === 0 ? value <= high : value > low && value <= high + 0.04
        if (!inside) continue
        const p = i * 4
        band.data[p] = color[p]
        band.data[p + 1] = color[p + 1]
        band.data[p + 2] = color[p + 2]
        band.data[p + 3] = 255
      }
      ctx.putImageData(band, 0, 0)
    })
  }, [loaded.image])

  useAnimationFrame(() => {
    const target = pointer.current
    smooth.current.x += (target.x - smooth.current.x) * 0.12
    smooth.current.y += (target.y - smooth.current.y) * 0.12
    const px = smooth.current.x - 0.5
    const py = smooth.current.y - 0.5
    if (tiltRef.current) {
      tiltRef.current.style.transform = `rotateX(${(-py * 14).toFixed(2)}deg) rotateY(${(px * 16).toFixed(2)}deg)`
    }
    layerRefs.current.forEach((canvas, layer) => {
      if (!canvas) return
      const depth = layer / (LAYERS - 1)
      const x = px * strength * depth
      const y = py * strength * 0.72 * depth
      canvas.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${depth * 80}px) scale(${(1 + depth * 0.045).toFixed(3)})`
    })
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        }
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0.5, y: 0.5 }
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07080c', overflow: 'hidden', perspective: 900 }}
    >
      <div ref={tiltRef} style={{ position: 'absolute', inset: '4%', transformStyle: 'preserve-3d', transition: 'transform 40ms linear' }}>
        {Array.from({ length: LAYERS }, (_, layer) => (
          <canvas
            key={layer}
            ref={(node) => {
              layerRefs.current[layer] = node
            }}
            aria-hidden={layer > 0}
            aria-label={layer === 0 ? 'Depth parallax picture' : undefined}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ))}
      </div>
      {loaded.status === 'loading' || loaded.status === 'failed' ? (
        <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} />
      ) : null}
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        Move
      </div>
    </div>
  )
}

export const depthParallax: EffectDefinition = {
  id: 'depth-parallax',
  name: '3D parallax',
  summary: 'Nearer parts of the picture travel farther as the whole frame tilts toward the pointer.',
  drivers: ['pointer'],
  componentName: 'DepthParallax',
  Component: DepthParallax,
}
