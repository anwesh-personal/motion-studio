import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type PassId = 'wire' | 'clay' | 'chrome' | 'amber'

const PASSES: readonly { id: PassId; label: string; note: string }[] = [
  { id: 'wire', label: 'Wireframe', note: 'Edge pass' },
  { id: 'clay', label: 'Clay Cast', note: 'Form pass' },
  { id: 'chrome', label: 'Liquid Chrome', note: 'Metal pass' },
  { id: 'amber', label: 'Subsurface Amber', note: 'Thermal pass' },
]

function bakePass(image: HTMLImageElement, w: number, h: number, pass: PassId) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return canvas
  drawCover(ctx, image, w, h)
  const src = ctx.getImageData(0, 0, w, h)
  const data = src.data
  const lum = new Float32Array(w * h)
  for (let i = 0; i < w * h; i += 1) {
    lum[i] = data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114
  }
  const out = ctx.createImageData(w, h)
  for (let y = 1; y < h - 1; y += 1) {
    for (let x = 1; x < w - 1; x += 1) {
      const i = y * w + x
      const p = i * 4
      const gx = -lum[i - w - 1] - 2 * lum[i - 1] - lum[i + w - 1] + lum[i - w + 1] + 2 * lum[i + 1] + lum[i + w + 1]
      const gy = -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1]
      const mag = Math.min(255, Math.hypot(gx, gy))
      const t = lum[i] / 255
      const edge = Math.min(1, mag / 80)
      let r = data[p]
      let g = data[p + 1]
      let b = data[p + 2]
      if (pass === 'wire') {
        r = r * 0.18 + edge * 90
        g = g * 0.16 + edge * 220
        b = b * 0.14 + edge * 255
      } else if (pass === 'clay') {
        r = r * 0.28 + (96 + t * 132)
        g = g * 0.22 + (78 + t * 108)
        b = b * 0.18 + (62 + t * 86)
      } else if (pass === 'chrome') {
        const c = Math.pow(t, 0.55) * 255
        r = r * 0.18 + c * 0.86
        g = g * 0.16 + c * 0.9
        b = b * 0.2 + c
      } else {
        r = Math.min(255, r * 0.45 + 70 + t * 160)
        g = Math.min(255, g * 0.22 + 24 + t * 70)
        b = Math.min(255, b * 0.08 + t * 24 + edge * 40)
      }
      out.data[p] = r
      out.data[p + 1] = g
      out.data[p + 2] = b
      out.data[p + 3] = 255
    }
  }
  ctx.putImageData(out, 0, 0)
  return canvas
}

/** Switch live surface passes and steer a specular rim across the same cast. */
export function MaterialFoundry({ src = effectArt('material-foundry'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bakes = useRef<Partial<Record<PassId, HTMLCanvasElement>>>({})
  const light = useRef({ x: 0.62, y: 0.38 })
  const passRef = useRef<PassId>('chrome')
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [pass, setPass] = useState<PassId>('chrome')
  passRef.current = pass

  useEffect(() => {
    const image = loaded.image
    if (!image || size.width < 2 || size.height < 2) return
    const w = Math.max(2, Math.round(Math.min(size.width, 720)))
    const h = Math.max(2, Math.round(w * (size.height / size.width)))
    const next: Partial<Record<PassId, HTMLCanvasElement>> = {}
    for (const item of PASSES) next[item.id] = bakePass(image, w, h, item.id)
    bakes.current = next
  }, [loaded.image, size.height, size.width])

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = canvasRef.current
    const image = loaded.image
    const baked = bakes.current[passRef.current]
    if (!canvas || !image || !baked || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * dpr))
    const h = Math.max(2, Math.round(size.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(baked, 0, 0, w, h)
    const px = light.current.x * w
    const py = light.current.y * h
    const drift = Math.sin(time / 900) * 8 * dpr
    const rim = ctx.createRadialGradient(px + drift, py, w * 0.02, px, py, w * 0.34)
    rim.addColorStop(0, 'rgba(255,255,255,0.72)')
    rim.addColorStop(0.35, passRef.current === 'amber' ? 'rgba(255, 150, 50, 0.35)' : 'rgba(190, 220, 255, 0.22)')
    rim.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = rim
    ctx.fillRect(0, 0, w, h)
    ctx.globalCompositeOperation = 'source-over'
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [loaded.image, pass, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        light.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
        }
        drawRef.current(clock.current)
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#070708', color: '#f4efe8' }}
    >
      <canvas ref={canvasRef} aria-label="Material foundry" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 18, top: 16 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#ffb067' }}>Surface studio</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32, marginTop: 4 }}>Material Foundry</div>
      </div>
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {PASSES.map((item) => {
          const on = pass === item.id
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              onClick={() => setPass(item.id)}
              style={{
                cursor: 'pointer',
                borderRadius: 14,
                border: `1px solid ${on ? 'rgba(255,176,96,0.9)' : 'rgba(255,255,255,0.16)'}`,
                background: on ? 'rgba(40, 22, 10, 0.82)' : 'rgba(8,8,10,0.62)',
                color: '#f6efe6',
                padding: '10px 14px',
                textAlign: 'left',
                backdropFilter: 'blur(8px)',
              }}
            >
              <div style={{ font: '600 13px Outfit, system-ui, sans-serif' }}>{item.label}</div>
              <div style={{ font: '500 10px Outfit, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#ffb067', marginTop: 3 }}>{item.note}</div>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export const materialFoundry: EffectDefinition = {
  id: 'material-foundry',
  name: 'Material Foundry',
  summary: 'Switch wireframe, clay, chrome, and amber passes while a specular rim follows the pointer.',
  drivers: ['pointer', 'hover', 'time'],
  componentName: 'MaterialFoundry',
  Component: MaterialFoundry,
}
