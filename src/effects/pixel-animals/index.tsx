import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Koi = { x: number; y: number; vx: number; vy: number; color: string; accent: string; size: number; phase: number }

const initialSchool: Koi[] = [
  { x: 0.15, y: 0.22, vx: 0.0022, vy: 0.0004, color: '#ff8a4c', accent: '#fff4e0', size: 4, phase: 0 },
  { x: 0.55, y: 0.36, vx: 0.0018, vy: -0.0005, color: '#e7ff6a', accent: '#ffffff', size: 3.5, phase: 1.4 },
  { x: 0.82, y: 0.64, vx: -0.0021, vy: 0.0003, color: '#ff647c', accent: '#ffe7ea', size: 4.5, phase: 2.8 },
  { x: 0.32, y: 0.78, vx: 0.0025, vy: -0.0002, color: '#7ad8ff', accent: '#ffffff', size: 3.5, phase: 4.1 },
  { x: 0.68, y: 0.18, vx: -0.0019, vy: 0.0004, color: '#ffd36a', accent: '#fff9e6', size: 4, phase: 5.3 },
  { x: 0.24, y: 0.52, vx: 0.0016, vy: 0.0006, color: '#c8a6ff', accent: '#ffffff', size: 3.5, phase: 3.2 },
]

function drawPixelKoi(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, px: number, color: string, accent: string, wiggle: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  const p = (gx: number, gy: number, w: number, h: number, fill: string) => {
    ctx.fillStyle = fill
    ctx.fillRect(Math.round(gx * px), Math.round(gy * px), Math.ceil(w * px), Math.ceil(h * px))
  }
  // Animated tail
  const tw = Math.round(wiggle * 1.4)
  p(-7, -1 + tw, 2, 2, accent)
  p(-5, -0.5 + tw * 0.5, 2, 1.5, color)
  // Fins
  p(-1, -3, 2, 1.2, accent)
  p(-1, 2, 2, 1.2, accent)
  // Body
  p(-3, -2, 6, 4, color)
  p(0, -1, 2, 2, accent)
  // Head & eye
  p(3, -1.5, 2, 3, color)
  p(3.5, -1, 1, 1, '#090b0f')
  ctx.restore()
}

/** Multi-frame pixel-art koi swim behind a frosted glass hero card and dart away from your pointer. */
export function PixelAnimals({ src = effectArt('pixel-animals'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const school = useRef<Koi[]>(initialSchool.map((k) => ({ ...k })))
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (image) {
      drawCover(ctx, image, w, h)
      ctx.fillStyle = 'rgba(8, 22, 32, 0.45)'
      ctx.fillRect(0, 0, w, h)
    } else {
      ctx.fillStyle = '#0c1f28'
      ctx.fillRect(0, 0, w, h)
    }

    for (const k of school.current) {
      if (pointer.current.active) {
        const dx = k.x - pointer.current.x
        const dy = k.y - pointer.current.y
        const d = Math.hypot(dx, dy)
        if (d < 0.22 && d > 0.001) {
          k.vx += (dx / d) * 0.00055
          k.vy += (dy / d) * 0.00055
        }
      }
      // Gentle cruising speed regulation
      const speed = Math.hypot(k.vx, k.vy) || 0.001
      const targetSpeed = 0.0022
      k.vx = (k.vx / speed) * (speed * 0.96 + targetSpeed * 0.04)
      k.vy = (k.vy / speed) * (speed * 0.96 + targetSpeed * 0.04)
      k.x += k.vx
      k.y += k.vy
      if (k.x > 1.08) k.x = -0.08
      if (k.x < -0.08) k.x = 1.08
      if (k.y > 1.08) k.y = -0.08
      if (k.y < -0.08) k.y = 1.08

      const angle = Math.atan2(k.vy * h, k.vx * w)
      const wag = Math.sin(time / 110 + k.phase)
      drawPixelKoi(ctx, k.x * w, k.y * h, angle, k.size * dpr, k.color, k.accent, wag)
    }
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#0c1f28', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} aria-label="Swimming pixel koi" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'rgba(10, 14, 20, 0.42)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.2)',
          color: '#f4f1ea',
          padding: '22px 34px',
          borderRadius: 20,
          textAlign: 'center',
          pointerEvents: 'none',
          boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.2em', color: '#e7ff6a', textTransform: 'uppercase' }}>
          Ambient Pond
        </div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 38, marginTop: 4 }}>Pixel Animals</div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move pointer to scatter pixel koi
      </div>
    </div>
  )
}

export const pixelAnimals: EffectDefinition = {
  id: 'pixel-animals',
  name: 'Pixel animals',
  summary: 'Animated pixel-art koi swim behind a frosted glass hero card and dart away from your pointer.',
  drivers: ['time', 'pointer'],
  componentName: 'PixelAnimals',
  Component: PixelAnimals,
}
