import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

/** Volumetric additive light shafts and glowing dust motes sweep across the photograph from a steerable sun source. */
export function GodRays({ src = effectArt('god-rays'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.72, y: 0.16, active: false })
  const smooth = useRef({ x: 0.72, y: 0.16 })
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 2400) * 0.28
      pointer.current.y = 0.14 + Math.sin(time / 1900) * 0.08
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.08
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.08

    // Draw real artwork cleanly (no fake shapes!)
    drawCover(ctx, image, w, h)

    // Subtle atmospheric contrast grade so light shafts pop
    ctx.fillStyle = 'rgba(7, 10, 18, 0.28)'
    ctx.fillRect(0, 0, w, h)

    const ox = smooth.current.x * w
    const oy = smooth.current.y * h
    const maxLen = Math.hypot(w, h) * 1.25

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // Warm sun bloom at origin
    const bloom = ctx.createRadialGradient(ox, oy, 0, ox, oy, Math.max(w, h) * 0.42)
    bloom.addColorStop(0, 'rgba(255, 244, 206, 0.62)')
    bloom.addColorStop(0.28, 'rgba(255, 220, 150, 0.22)')
    bloom.addColorStop(1, 'rgba(255, 210, 130, 0)')
    ctx.fillStyle = bloom
    ctx.fillRect(0, 0, w, h)

    // 18 volumetric rotating god-ray shafts
    const rayCount = 18
    for (let i = 0; i < rayCount; i += 1) {
      const base = (i / rayCount) * Math.PI * 1.35 + Math.PI * 0.05
      const drift = Math.sin(time / 1700 + i * 1.7) * 0.07
      const angle = base + drift
      const spread = (0.025 + (i % 3) * 0.018) * (0.7 + Math.sin(time / 1100 + i) * 0.3)
      const alpha = (0.06 + (i % 4) * 0.024) * (0.75 + Math.cos(time / 900 + i * 2.1) * 0.25)

      const grad = ctx.createLinearGradient(ox, oy, ox + Math.cos(angle) * maxLen, oy + Math.sin(angle) * maxLen)
      grad.addColorStop(0, `rgba(255, 240, 194, ${(alpha * 1.8).toFixed(3)})`)
      grad.addColorStop(0.45, `rgba(255, 224, 158, ${alpha.toFixed(3)})`)
      grad.addColorStop(1, 'rgba(255, 215, 140, 0)')

      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.moveTo(ox, oy)
      ctx.lineTo(ox + Math.cos(angle - spread) * maxLen, oy + Math.sin(angle - spread) * maxLen)
      ctx.lineTo(ox + Math.cos(angle + spread) * maxLen, oy + Math.sin(angle + spread) * maxLen)
      ctx.closePath()
      ctx.fill()
    }

    // Floating sunlit dust motes
    for (let i = 0; i < 36; i += 1) {
      const mx = ((i * 197 + time * (0.015 + (i % 5) * 0.005)) % (w + 40)) - 20
      const my = ((i * 131 + Math.sin(time / 1200 + i) * 35) % h + h) % h
      const r = (1.1 + (i % 3) * 0.9) * dpr
      const glow = 0.25 + Math.sin(time / 600 + i * 1.9) * 0.2
      ctx.fillStyle = `rgba(255, 244, 210, ${glow.toFixed(2)})`
      ctx.beginPath()
      ctx.arc(mx, my, r, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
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
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: '#07090f', overflow: 'hidden' }}
    >
      <canvas ref={canvasRef} aria-label="Volumetric god rays" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to steer light source
      </div>
    </div>
  )
}

export const godRays: EffectDefinition = {
  id: 'god-rays',
  name: 'God rays',
  summary: 'Volumetric additive sunbeams and sunlit dust motes sweep dynamically across the artwork from your pointer.',
  drivers: ['time', 'pointer'],
  componentName: 'GodRays',
  Component: GodRays,
}
