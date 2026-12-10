import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame } from '../../lib/scroll'

const LAYERS = 8

/** Pointer tilts a real 8-plane depth stack with feathered seams so nearer bands travel farther. */
export function DepthParallax({
  src = effectArt('depth-parallax'),
  strength = 76,
  className,
}: {
  src?: string
  strength?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const layerRefs = useRef<(HTMLCanvasElement | null)[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const smooth = useRef({ x: 0.5, y: 0.5 })
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const image = loaded.image
    if (!image) return
    const w = 800
    const h = 450
    const sample = document.createElement('canvas')
    sample.width = w
    sample.height = h
    const sampleCtx = sample.getContext('2d', { willReadFrequently: true })
    if (!sampleCtx) return
    drawCover(sampleCtx, image, w, h)
    const color = sampleCtx.getImageData(0, 0, w, h).data
    const depth = new Float32Array(w * h)
    for (let y = 0; y < h; y += 1) {
      for (let x = 0; x < w; x += 1) {
        const i = y * w + x
        const lum = (color[i * 4] * 0.299 + color[i * 4 + 1] * 0.587 + color[i * 4 + 2] * 0.114) / 255
        const vertical = y / h
        const center = 1 - Math.min(1, Math.hypot(x / w - 0.5, y / h - 0.54) * 1.35)
        depth[i] = Math.min(1, Math.max(0, vertical * 0.58 + lum * 0.24 + center * 0.18))
      }
    }
    for (let pass = 0; pass < 3; pass += 1) {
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
      const feather = 0.075
      for (let i = 0; i < depth.length; i += 1) {
        const value = depth[i]
        // Layer 0 carries the full backplate so tilting never exposes black cracks
        let alpha = 255
        if (layer > 0) {
          if (value < low - feather) continue
          const blend = Math.min(1, Math.max(0, (value - (low - feather)) / (feather * 1.8)))
          alpha = Math.round(blend * 255)
        }
        const p = i * 4
        band.data[p] = color[p]
        band.data[p + 1] = color[p + 1]
        band.data[p + 2] = color[p + 2]
        band.data[p + 3] = alpha
      }
      ctx.putImageData(band, 0, 0)
    })
  }, [loaded.image])

  useAnimationFrame((time) => {
    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1900) * 0.24
      pointer.current.y = 0.5 + Math.sin(time / 1500) * 0.16
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.1
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.1
    const px = smooth.current.x - 0.5
    const py = smooth.current.y - 0.5
    if (tiltRef.current) {
      tiltRef.current.style.transform = `rotateX(${(-py * 15).toFixed(2)}deg) rotateY(${(px * 18).toFixed(2)}deg)`
    }
    layerRefs.current.forEach((canvas, layer) => {
      if (!canvas) return
      const d = layer / (LAYERS - 1)
      const x = px * strength * d
      const y = py * strength * 0.72 * d
      canvas.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${d * 90}px) scale(${(1.08 + d * 0.05).toFixed(3)})`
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
          active: true,
        }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07080c', overflow: 'hidden', perspective: 1000 }}
    >
      <div ref={tiltRef} style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d' }}>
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
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.68)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to orbit 8 depth planes
      </div>
    </div>
  )
}

export const depthParallax: EffectDefinition = {
  id: 'depth-parallax',
  name: '3D parallax',
  summary: 'Eight feathered depth bands tilt in 3D space so nearer planes travel farther than the backdrop.',
  drivers: ['pointer'],
  componentName: 'DepthParallax',
  Component: DepthParallax,
}
