import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { paintRidge, type RidgeVariant } from '../../lib/artwork'
import { useLoadedImage } from '../../lib/image'
import { PictureStatus } from '../../lib/scroll'

/** A flat picture shifts with the pointer through a depth map. */
export function DepthParallax({
  src,
  paint,
  paintDepth,
  strength = 42,
  variant = 0,
  className,
}: {
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  paintDepth?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  strength?: number
  variant?: RidgeVariant
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5 })
  const loaded = useLoadedImage(src)
  const maps = useRef<{ color: Uint8ClampedArray; depth: Float32Array; w: number; h: number } | null>(null)

  useEffect(() => {
    if (src && loaded.status !== 'ready') return
    const w = 640
    const h = 400
    const colorCanvas = document.createElement('canvas')
    const depthCanvas = document.createElement('canvas')
    colorCanvas.width = w
    colorCanvas.height = h
    depthCanvas.width = w
    depthCanvas.height = h
    const colorCtx = colorCanvas.getContext('2d', { willReadFrequently: true })
    const depthCtx = depthCanvas.getContext('2d', { willReadFrequently: true })
    if (!colorCtx || !depthCtx) return
    try {
      if (loaded.image) colorCtx.drawImage(loaded.image, 0, 0, w, h)
      else if (paint) paint(colorCtx, w, h)
      else paintRidge(colorCtx, w, h, variant, 'color')
      if (paintDepth) paintDepth(depthCtx, w, h)
      else if (!src) paintRidge(depthCtx, w, h, variant, 'depth')
      const color = colorCtx.getImageData(0, 0, w, h).data
      const depth = new Float32Array(w * h)
      if (paintDepth || !src) {
        const depthPixels = depthCtx.getImageData(0, 0, w, h).data
        for (let i = 0; i < depth.length; i += 1) depth[i] = depthPixels[i * 4] / 255
      } else {
        for (let i = 0; i < depth.length; i += 1) {
          depth[i] = (color[i * 4] * 0.299 + color[i * 4 + 1] * 0.587 + color[i * 4 + 2] * 0.114) / 255
        }
      }
      maps.current = { color, depth, w, h }
    } catch {
      maps.current = null
    }
  }, [loaded.image, loaded.status, paint, paintDepth, src, variant])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let frame = 0
    const draw = () => {
      const map = maps.current
      if (!map) {
        frame = requestAnimationFrame(draw)
        return
      }
      if (canvas.width !== map.w || canvas.height !== map.h) {
        canvas.width = map.w
        canvas.height = map.h
      }
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const image = ctx.createImageData(map.w, map.h)
      const mx = (pointer.current.x - 0.5) * strength
      const my = (pointer.current.y - 0.5) * strength * 0.65
      for (let y = 0; y < map.h; y += 1) {
        for (let x = 0; x < map.w; x += 1) {
          const depth = map.depth[y * map.w + x]
          const sampleX = Math.min(map.w - 1, Math.max(0, Math.round(x - (depth - 0.5) * mx)))
          const sampleY = Math.min(map.h - 1, Math.max(0, Math.round(y - (depth - 0.5) * my)))
          const from = (sampleY * map.w + sampleX) * 4
          const to = (y * map.w + x) * 4
          image.data[to] = map.color[from]
          image.data[to + 1] = map.color[from + 1]
          image.data[to + 2] = map.color[from + 2]
          image.data[to + 3] = 255
        }
      }
      ctx.putImageData(image, 0, 0)
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [strength])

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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#10140f' }}
    >
      <canvas ref={canvasRef} aria-label="Depth parallax picture" style={{ width: '100%', height: '100%', display: 'block' }} />
      {src && loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, bottom: 16, color: '#f4f1ea', font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>
        Move
      </div>
    </div>
  )
}

export const depthParallax: EffectDefinition = {
  id: 'depth-parallax',
  name: '3D parallax',
  summary: 'A depth map shifts one flat picture with the pointer.',
  drivers: ['pointer'],
  componentName: 'DepthParallax',
  Component: DepthParallax,
}
