import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useElementSize, usePrefersReducedMotion } from '../../lib/scroll'

type Layer = 'elevation' | 'grid' | 'dimensions' | 'wireframe'

const LAYERS: readonly { id: Layer; label: string }[] = [
  { id: 'elevation', label: 'Elevation' },
  { id: 'grid', label: 'Grid' },
  { id: 'dimensions', label: 'Dimensions' },
  { id: 'wireframe', label: 'Wireframe' },
]

/** Crosshairs, dimension ticks, layer toggles, and a zoom loupe over the sheet. */
export function BlueprintGrid({ src = effectArt('blueprint-grid'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const wireRef = useRef<HTMLCanvasElement>(null)
  const loupeRef = useRef<HTMLCanvasElement>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const reduced = usePrefersReducedMotion()
  const [layers, setLayers] = useState<Record<Layer, boolean>>({ elevation: true, grid: true, dimensions: true, wireframe: false })
  const [pointer, setPointer] = useState({ x: 0.42, y: 0.48, on: false })

  useEffect(() => {
    const canvas = wireRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const w = Math.max(2, Math.round(Math.min(size.width, 900)))
    const h = Math.max(2, Math.round(w * (size.height / size.width)))
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) return
    drawCover(ctx, image, w, h)
    const data = ctx.getImageData(0, 0, w, h)
    const lum = new Float32Array(w * h)
    for (let i = 0; i < w * h; i += 1) lum[i] = data.data[i * 4] * 0.299 + data.data[i * 4 + 1] * 0.587 + data.data[i * 4 + 2] * 0.114
    const out = ctx.createImageData(w, h)
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const i = y * w + x
        const gx = -lum[i - w - 1] + lum[i - w + 1] - 2 * lum[i - 1] + 2 * lum[i + 1] - lum[i + w - 1] + lum[i + w + 1]
        const gy = -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1]
        const mag = Math.min(255, Math.hypot(gx, gy))
        const p = i * 4
        const ink = mag > 34 ? 1 : 0
        out.data[p] = 255 * ink
        out.data[p + 1] = 186 * ink
        out.data[p + 2] = 92 * ink
        out.data[p + 3] = ink ? 200 : 0
      }
    }
    ctx.clearRect(0, 0, w, h)
    ctx.putImageData(out, 0, 0)
  }, [loaded.image, size.height, size.width])

  useEffect(() => {
    const loupe = loupeRef.current
    const image = loaded.image
    const host = hostRef.current
    if (!loupe || !image || !host) return
    const rect = host.getBoundingClientRect()
    const sizePx = 148
    loupe.width = sizePx
    loupe.height = sizePx
    const ctx = loupe.getContext('2d')
    if (!ctx) return
    const iw = image.naturalWidth || 1
    const ih = image.naturalHeight || 1
    const scale = Math.max(rect.width / iw, rect.height / ih)
    const dw = iw * scale
    const dh = ih * scale
    const ox = (rect.width - dw) / 2
    const oy = (rect.height - dh) / 2
    const ix = (pointer.x * rect.width - ox) / scale
    const iy = (pointer.y * rect.height - oy) / scale
    const srcSpan = 120
    ctx.fillStyle = '#07111e'
    ctx.fillRect(0, 0, sizePx, sizePx)
    ctx.drawImage(image, ix - srcSpan / 2, iy - srcSpan / 2, srcSpan, srcSpan, 0, 0, sizePx, sizePx)
    ctx.strokeStyle = 'rgba(255, 196, 120, 0.9)'
    ctx.strokeRect(sizePx / 2 - 10, sizePx / 2 - 10, 20, 20)
  }, [loaded.image, pointer, size.height, size.width])

  function toggle(id: Layer) {
    setLayers((current) => ({ ...current, [id]: !current[id] }))
  }

  const xMm = Math.round(pointer.x * 2400)
  const yMm = Math.round(pointer.y * 1600)

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        setPointer({ x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height, on: true })
      }}
      onPointerLeave={() => setPointer((current) => ({ ...current, on: false }))}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#07111c', color: '#e7f2ff', cursor: 'crosshair' }}
    >
      <img src={src} alt="Architectural sheet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: layers.elevation ? 1 : 0.28 }} />
      <canvas ref={wireRef} aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: layers.wireframe ? 0.9 : 0, pointerEvents: 'none', mixBlendMode: 'screen' }} />
      {layers.grid ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            backgroundImage: 'linear-gradient(rgba(120,190,255,0.18) 1px, transparent 1px), linear-gradient(90deg, rgba(120,190,255,0.18) 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />
      ) : null}
      {pointer.on ? (
        <>
          <div style={{ position: 'absolute', left: `${pointer.x * 100}%`, top: 0, bottom: 0, width: 1, background: 'rgba(255, 210, 140, 0.85)', pointerEvents: 'none' }} />
          <div style={{ position: 'absolute', top: `${pointer.y * 100}%`, left: 0, right: 0, height: 1, background: 'rgba(255, 210, 140, 0.85)', pointerEvents: 'none' }} />
        </>
      ) : null}
      {layers.dimensions ? (
        <div style={{ position: 'absolute', left: 12, bottom: 64, font: '500 12px JetBrains Mono, ui-monospace, monospace', color: '#ffe1b0', pointerEvents: 'none' }}>
          X {xMm} mm
          <br />
          Y {yMm} mm
        </div>
      ) : null}
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, top: 14 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9fd0ff' }}>Sheet A-04</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 28 }}>Architectural Blueprint</div>
        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
          {LAYERS.map((layer) => (
            <button
              key={layer.id}
              type="button"
              aria-pressed={layers[layer.id]}
              onClick={() => toggle(layer.id)}
              style={{
                cursor: 'pointer',
                borderRadius: 999,
                border: '1px solid rgba(160, 210, 255, 0.35)',
                background: layers[layer.id] ? 'rgba(232, 244, 255, 0.92)' : 'rgba(6, 14, 24, 0.55)',
                color: layers[layer.id] ? '#07111c' : '#e7f2ff',
                padding: '6px 10px',
                font: '600 11px Outfit, system-ui, sans-serif',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
              }}
            >
              {layer.label}
            </button>
          ))}
        </div>
      </div>
      <canvas
        ref={loupeRef}
        width={148}
        height={148}
        aria-label="Zoom loupe"
        style={{
          position: 'absolute',
          left: `min(${pointer.x * 100}% + 18px, calc(100% - 166px))`,
          top: `min(${pointer.y * 100}% + 18px, calc(100% - 166px))`,
          width: 148,
          height: 148,
          borderRadius: '50%',
          border: '2px solid rgba(255, 214, 150, 0.9)',
          boxShadow: '0 12px 40px rgba(0,0,0,0.45)',
          pointerEvents: 'none',
          transition: reduced ? 'none' : 'left 40ms linear, top 40ms linear',
        }}
      />
    </div>
  )
}

export const blueprintGrid: EffectDefinition = {
  id: 'blueprint-grid',
  name: 'Architectural Blueprint',
  summary: 'Draft over the sheet with live crosshairs, dimension ticks, layer toggles, and a zoom loupe.',
  drivers: ['pointer', 'hover'],
  componentName: 'BlueprintGrid',
  Component: BlueprintGrid,
}
