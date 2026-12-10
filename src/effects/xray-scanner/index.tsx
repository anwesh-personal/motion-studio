import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** A steerable laser reveals a live edge-detected blueprint band. */
export function XrayScanner({ src = effectArt('xray-scanner'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const plate = useRef<HTMLCanvasElement | null>(null)
  const edges = useRef<HTMLCanvasElement | null>(null)
  const pointer = useRef({ x: 0.5, on: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [luma, setLuma] = useState(0)

  useEffect(() => {
    const image = loaded.image
    if (!image || size.width < 2 || size.height < 2) return
    const w = Math.max(2, Math.round(Math.min(size.width, 960)))
    const h = Math.max(2, Math.round(w * (size.height / size.width)))
    const base = document.createElement('canvas')
    base.width = w
    base.height = h
    const bctx = base.getContext('2d', { willReadFrequently: true })
    if (!bctx) return
    drawCover(bctx, image, w, h)
    const srcData = bctx.getImageData(0, 0, w, h)
    const lum = new Float32Array(w * h)
    for (let i = 0; i < w * h; i += 1) lum[i] = srcData.data[i * 4] * 0.299 + srcData.data[i * 4 + 1] * 0.587 + srcData.data[i * 4 + 2] * 0.114
    const edge = document.createElement('canvas')
    edge.width = w
    edge.height = h
    const ectx = edge.getContext('2d')
    if (!ectx) return
    const out = ectx.createImageData(w, h)
    for (let y = 1; y < h - 1; y += 1) {
      for (let x = 1; x < w - 1; x += 1) {
        const i = y * w + x
        const gx = -lum[i - w - 1] + lum[i - w + 1] - 2 * lum[i - 1] + 2 * lum[i + 1] - lum[i + w - 1] + lum[i + w + 1]
        const gy = -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1]
        const mag = Math.min(255, Math.hypot(gx, gy) * 1.25)
        const p = i * 4
        const ink = Math.min(1, mag / 70)
        out.data[p] = 8 + ink * 90
        out.data[p + 1] = 18 + ink * 230
        out.data[p + 2] = 28 + ink * 180
        out.data[p + 3] = 255
      }
    }
    ectx.putImageData(out, 0, 0)
    plate.current = base
    edges.current = edge
  }, [loaded.image, size.height, size.width])

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = canvasRef.current
    const photo = plate.current
    const edge = edges.current
    if (!canvas || !photo || !edge || size.width < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * dpr))
    const h = Math.max(2, Math.round(size.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(photo, 0, 0, w, h)
    const sweep = pointer.current.on ? pointer.current.x : 0.5 + Math.sin(time / 1400) * 0.36
    const band = w * 0.16
    const x = sweep * w
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - band / 2, 0, band, h)
    ctx.clip()
    ctx.drawImage(edge, 0, 0, w, h)
    ctx.restore()
    const beam = ctx.createLinearGradient(x - 8 * dpr, 0, x + 8 * dpr, 0)
    beam.addColorStop(0, 'rgba(120, 255, 210, 0)')
    beam.addColorStop(0.5, 'rgba(210, 255, 140, 0.95)')
    beam.addColorStop(1, 'rgba(120, 255, 255, 0)')
    ctx.fillStyle = beam
    ctx.fillRect(x - 8 * dpr, 0, 16 * dpr, h)
    const sample = edge.getContext('2d')
    if (sample && Math.round(time / 120) !== Math.round((time - 16) / 120)) {
      const col = Math.max(1, Math.min(edge.width - 2, Math.round(sweep * edge.width)))
      const strip = sample.getImageData(col, 0, 1, edge.height).data
      let total = 0
      const step = 4 * 6
      let count = 0
      for (let i = 0; i < strip.length; i += step) {
        total += strip[i + 1]
        count += 1
      }
      const next = Math.round(total / Math.max(1, count))
      setLuma((prev) => (Math.abs(prev - next) < 2 ? prev : next))
    }
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [loaded.image, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, on: true }
        drawRef.current(clock.current)
      }}
      onPointerLeave={() => {
        pointer.current.on = false
        drawRef.current(clock.current)
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#020308', cursor: 'ew-resize' }}
    >
      <canvas ref={canvasRef} aria-label="X-ray scanner" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, top: 16, color: '#e7fff8' }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9dffe0' }}>Diagnostic aperture</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 30 }}>X-Ray Scanner</div>
      </div>
      <div style={{ position: 'absolute', right: 16, bottom: 16, width: 180, color: '#e9fff6', background: 'rgba(0,8,12,0.66)', border: '1px solid rgba(140,255,210,0.35)', borderRadius: 14, padding: 12, backdropFilter: 'blur(8px)' }}>
        <div style={{ font: '500 10px Outfit, system-ui, sans-serif', letterSpacing: '0.16em', textTransform: 'uppercase' }}>Luminance</div>
        <div style={{ marginTop: 8, height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
          <div style={{ width: `${Math.min(100, luma / 2.2)}%`, height: '100%', background: 'linear-gradient(90deg, #7ef0ff, #d6ff4a)' }} />
        </div>
        <div style={{ marginTop: 6, font: '600 12px JetBrains Mono, ui-monospace, monospace' }}>{luma}</div>
      </div>
    </div>
  )
}

export const xrayScanner: EffectDefinition = {
  id: 'xray-scanner',
  name: 'X-Ray Scanner',
  summary: 'A laser sweeps the plate, or follows the pointer, and opens a live edge-detected blueprint band.',
  drivers: ['pointer', 'time'],
  componentName: 'XrayScanner',
  Component: XrayScanner,
}
