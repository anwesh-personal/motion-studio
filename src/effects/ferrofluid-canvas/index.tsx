import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

const SPIKES = Array.from({ length: 18 }, (_, index) => {
  const t = index / 18
  return {
    x: 0.18 + (index % 9) * 0.075 + (index > 8 ? 0.03 : 0),
    y: 0.46 + Math.sin(t * Math.PI * 2) * 0.08,
    h: 28 + ((index * 17) % 36),
  }
})

/** Liquid-chrome spikes lean into or away from the pointer. Click flips polarity. */
export function FerrofluidCanvas({ src = effectArt('ferrofluid-canvas'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const plate = useRef<HTMLCanvasElement | null>(null)
  const pointer = useRef({ x: 0.5, y: 0.55, on: false })
  const attractRef = useRef(true)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [attract, setAttract] = useState(true)
  attractRef.current = attract

  useEffect(() => {
    const image = loaded.image
    if (!image || size.width < 2 || size.height < 2) return
    const canvas = document.createElement('canvas')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.max(2, Math.round(size.width * dpr))
    canvas.height = Math.max(2, Math.round(size.height * dpr))
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    drawCover(ctx, image, canvas.width, canvas.height)
    plate.current = canvas
  }, [loaded.image, size.height, size.width])

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = canvasRef.current
    const source = plate.current
    if (!canvas || !source || size.width < 2) return
    const w = source.width
    const h = source.height
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const px = pointer.current.x * w
    const py = pointer.current.y * h
    const dir = attractRef.current ? 1 : -1
    const cols = 56
    const sw = w / cols
    ctx.clearRect(0, 0, w, h)
    for (let i = 0; i < cols; i += 1) {
      const x = i * sw
      const dx = x + sw / 2 - px
      const falloff = Math.exp(-(dx * dx) / (w * w * 0.02))
      const band = Math.exp(-((py - h * 0.56) ** 2) / (h * h * 0.05))
      const shift = dir * falloff * band * Math.sign(dx || 1) * -18 * (w / 800)
      ctx.drawImage(source, x, 0, sw + 1, h, x + shift, shift * 0.15, sw + 1, h)
    }
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    SPIKES.forEach((spike, index) => {
      const sx = spike.x * w
      const sy = spike.y * h
      const dx = px - sx
      const dy = py - sy
      const dist = Math.hypot(dx, dy) + 1
      const pull = dir * Math.min(70, 9000 / dist)
      const tipX = sx + (dx / dist) * pull
      const tipY = sy + (dy / dist) * pull - spike.h * (0.6 + Math.sin(time / 500 + index) * 0.08)
      const hue = (200 + index * 18 + time / 30) % 360
      const grad = ctx.createLinearGradient(sx, sy, tipX, tipY)
      grad.addColorStop(0, `hsla(${hue}, 90%, 70%, 0.15)`)
      grad.addColorStop(1, `hsla(${(hue + 40) % 360}, 100%, 78%, 0.95)`)
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(sx - 10, sy + 8)
      ctx.lineTo(tipX, tipY)
      ctx.lineTo(sx + 10, sy + 8)
      ctx.closePath()
      ctx.fill()
    })
    const halo = ctx.createRadialGradient(px, py, 4, px, py, 90)
    halo.addColorStop(0, 'rgba(255,255,255,0.55)')
    halo.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = halo
    ctx.beginPath()
    ctx.arc(px, py, 90, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [attract, loaded.image, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height, on: true }
        drawRef.current(clock.current)
      }}
      onPointerLeave={() => {
        pointer.current.on = false
        drawRef.current(clock.current)
      }}
      onClick={() => setAttract((value) => !value)}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#050506', cursor: 'crosshair' }}
    >
      <canvas ref={canvasRef} aria-label="Ferrofluid matter" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 16, top: 16, color: '#f4f7fb', pointerEvents: 'none' }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#d7e4ff' }}>Magnetic field</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32 }}>Ferrofluid Matter</div>
      </div>
      <button
        type="button"
        aria-pressed={attract}
        onClick={(event) => {
          event.stopPropagation()
          setAttract((value) => !value)
        }}
        style={{
          position: 'absolute',
          right: 16,
          bottom: 16,
          cursor: 'pointer',
          borderRadius: 999,
          border: '1px solid rgba(220,230,255,0.4)',
          background: 'rgba(8,10,16,0.7)',
          color: '#f4f7fb',
          padding: '8px 14px',
          font: '600 12px Outfit, system-ui, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
        }}
      >
        {attract ? 'Attract' : 'Repel'}
      </button>
    </div>
  )
}

export const ferrofluidCanvas: EffectDefinition = {
  id: 'ferrofluid-canvas',
  name: 'Ferrofluid Matter',
  summary: 'Liquid-chrome spikes lean toward or away from the pointer. Click to flip attract and repel.',
  drivers: ['pointer', 'time'],
  componentName: 'FerrofluidCanvas',
  Component: FerrofluidCanvas,
}
