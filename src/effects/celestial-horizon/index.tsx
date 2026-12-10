import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { PictureStatus, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Phase = 'eclipse' | 'corona' | 'zenith'

const PHASES: readonly { id: Phase; label: string }[] = [
  { id: 'eclipse', label: 'Eclipse' },
  { id: 'corona', label: 'Corona' },
  { id: 'zenith', label: 'Zenith' },
]

/** Scrub eclipse, corona, and zenith over a parallax starfield and solar flare. */
export function CelestialHorizon({ src = effectArt('celestial-horizon'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.4 })
  const phaseRef = useRef<Phase>('corona')
  const stars = useRef<{ x: number; y: number; z: number; r: number }[] | null>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const [phase, setPhase] = useState<Phase>('corona')
  phaseRef.current = phase

  if (!stars.current) {
    stars.current = Array.from({ length: 140 }, (_, index) => ({
      x: ((index * 47) % 100) / 100,
      y: ((index * 19) % 58) / 100,
      z: (index % 3) + 1,
      r: (index % 4) * 0.4 + 0.4,
    }))
  }

  const drawRef = useRef<(time: number) => void>(() => {})
  const clock = useRef(0)
  drawRef.current = (time: number) => {
    const canvas = canvasRef.current
    const image = loaded.image
    const field = stars.current
    if (!canvas || !image || !field || size.width < 2 || size.height < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.max(2, Math.round(size.width * dpr))
    const h = Math.max(2, Math.round(size.height * dpr))
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const mode = phaseRef.current
    ctx.save()
    if (mode === 'eclipse') ctx.filter = 'brightness(0.55) saturate(0.8)'
    else if (mode === 'zenith') ctx.filter = 'brightness(1.15) saturate(1.05)'
    drawCover(ctx, image, w, h)
    ctx.restore()
    ctx.filter = 'none'

    const px = (pointer.current.x - 0.5) * 24 * dpr
    const py = (pointer.current.y - 0.5) * 12 * dpr
    for (const star of field) {
      const drift = (time / 8000) * star.z
      const x = ((star.x + drift) % 1) * w + px * star.z * 0.35
      const y = star.y * h + py * star.z * 0.25
      ctx.beginPath()
      ctx.arc(x, y, star.r * dpr * (mode === 'zenith' ? 1.4 : 1), 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 246, 230, ${0.35 + star.z * 0.15})`
      ctx.fill()
    }

    const sunX = w * (mode === 'zenith' ? 0.58 : 0.62)
    const sunY = h * (mode === 'eclipse' ? 0.5 : mode === 'zenith' ? 0.3 : 0.46)
    const rays = mode === 'corona' ? 28 : mode === 'zenith' ? 16 : 10
    ctx.save()
    ctx.translate(sunX, sunY)
    ctx.globalCompositeOperation = 'screen'
    for (let i = 0; i < rays; i += 1) {
      const angle = (i / rays) * Math.PI * 2 + time / 2400
      const len = (mode === 'corona' ? 180 : 90) * dpr * (0.45 + (i % 5) * 0.12)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(Math.cos(angle) * len, Math.sin(angle) * len)
      ctx.strokeStyle = mode === 'eclipse' ? 'rgba(255, 220, 160, 0.25)' : 'rgba(255, 196, 110, 0.55)'
      ctx.lineWidth = (mode === 'corona' ? 2.2 : 1.2) * dpr
      ctx.stroke()
    }
    if (mode === 'eclipse') {
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = 'rgba(2, 3, 8, 0.92)'
      ctx.beginPath()
      ctx.arc(0, 0, 18 * dpr, 0, Math.PI * 2)
      ctx.fill()
      ctx.strokeStyle = 'rgba(255, 214, 150, 0.9)'
      ctx.lineWidth = 2 * dpr
      ctx.beginPath()
      ctx.arc(0, 0, 24 * dpr, 0, Math.PI * 2)
      ctx.stroke()
    } else {
      const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 70 * dpr)
      glow.addColorStop(0, 'rgba(255, 244, 220, 0.95)')
      glow.addColorStop(0.4, 'rgba(255, 170, 60, 0.45)')
      glow.addColorStop(1, 'rgba(255, 140, 40, 0)')
      ctx.fillStyle = glow
      ctx.beginPath()
      ctx.arc(0, 0, 70 * dpr, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }

  useAnimationFrame((time) => {
    clock.current = time
    drawRef.current(time)
  })

  useEffect(() => {
    drawRef.current(clock.current)
  }, [loaded.image, phase, size.height, size.width])

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
        drawRef.current(clock.current)
      }}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#020203', color: '#f8f1e4' }}
    >
      <canvas ref={canvasRef} aria-label="Celestial horizon" style={{ width: '100%', height: '100%', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <div style={{ position: 'absolute', left: 28, top: 28, maxWidth: 460, pointerEvents: 'none' }}>
        <div style={{ font: '500 12px Outfit, system-ui, sans-serif', letterSpacing: '0.22em', textTransform: 'uppercase', color: '#f0d7a2' }}>{phase}</div>
        <h2 style={{ margin: '8px 0 0', fontFamily: 'Fraunces, Georgia, serif', fontWeight: 500, fontSize: 'clamp(36px, 5vw, 64px)', lineHeight: 0.95, letterSpacing: '-0.03em' }}>
          The hour the limb catches fire.
        </h2>
      </div>
      <div style={{ position: 'absolute', right: 18, bottom: 18, display: 'flex', gap: 8 }}>
        {PHASES.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={phase === item.id}
            onClick={() => setPhase(item.id)}
            style={{
              cursor: 'pointer',
              borderRadius: 999,
              border: '1px solid rgba(240, 215, 162, 0.4)',
              background: phase === item.id ? '#f0d7a2' : 'rgba(6, 6, 8, 0.55)',
              color: phase === item.id ? '#1a1208' : '#f8f1e4',
              padding: '8px 14px',
              font: '600 12px Outfit, system-ui, sans-serif',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              backdropFilter: 'blur(8px)',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export const celestialHorizon: EffectDefinition = {
  id: 'celestial-horizon',
  name: 'Celestial Horizon',
  summary: 'Scrub eclipse, corona, and zenith while a corona flare and parallax starfield drift over the horizon.',
  drivers: ['pointer', 'time'],
  componentName: 'CelestialHorizon',
  Component: CelestialHorizon,
}
