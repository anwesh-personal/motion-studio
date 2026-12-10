import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame, useElementSize } from '../../lib/scroll'

const seasons = [
  {
    name: 'Winter',
    tint: 'rgba(130, 185, 235, 0.28)',
    filter: 'saturate(0.65) hue-rotate(15deg) brightness(0.95) contrast(1.08)',
    colors: ['#ffffff', '#dceeff', '#b8dcff'],
    shape: 'snow' as const,
  },
  {
    name: 'Autumn',
    tint: 'rgba(218, 118, 42, 0.26)',
    filter: 'sepia(0.32) saturate(1.45) contrast(1.08)',
    colors: ['#e06a32', '#f0a63a', '#b53c28', '#d9883b'],
    shape: 'leaf' as const,
  },
  {
    name: 'Spring',
    tint: 'rgba(235, 160, 200, 0.2)',
    filter: 'saturate(1.25) brightness(1.06)',
    colors: ['#ffd6e6', '#ffb4d0', '#fff0f6', '#e7ff6a'],
    shape: 'petal' as const,
  },
]

type Particle = { x: number; y: number; size: number; speed: number; drift: number; rot: number; colorIdx: number }

/** Click to transform the full photograph's seasonal color grade and 3D wind-blown atmosphere (snow, autumn leaves, spring bloom). */
export function SeasonSwap({ src = effectArt('season-swap'), className }: { src?: string; className?: string }) {
  const [season, setSeason] = useState(0)
  const seasonRef = useRef(season)
  seasonRef.current = season
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wind = useRef(0.35)
  const size = useElementSize(hostRef)
  const particles = useRef<Particle[]>(
    Array.from({ length: 64 }, (_, i) => ({
      x: (i * 0.137) % 1,
      y: (i * 0.293) % 1,
      size: 3 + (i % 5) * 1.8,
      speed: 0.0012 + (i % 4) * 0.0005,
      drift: (i % 7) * 0.6,
      rot: i * 1.1,
      colorIdx: i,
    })),
  )

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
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
    ctx.clearRect(0, 0, w, h)

    const current = seasons[seasonRef.current]
    for (const p of particles.current) {
      p.y += p.speed * (current.shape === 'snow' ? 0.85 : 1.1)
      p.x += (wind.current * 0.0028 + Math.sin(time / 900 + p.drift) * 0.0008)
      p.rot += 0.025
      if (p.y > 1.05) p.y = -0.05
      if (p.x > 1.05) p.x = -0.05
      if (p.x < -0.05) p.x = 1.05

      const px = p.x * w
      const py = p.y * h
      const r = p.size * dpr
      ctx.save()
      ctx.translate(px, py)
      ctx.rotate(p.rot)
      ctx.fillStyle = current.colors[p.colorIdx % current.colors.length]

      if (current.shape === 'snow') {
        ctx.globalAlpha = 0.85
        ctx.beginPath()
        ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2)
        ctx.fill()
      } else if (current.shape === 'leaf') {
        ctx.globalAlpha = 0.92
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 1.1, r * 0.55, 0, 0, Math.PI * 2)
        ctx.fill()
      } else {
        ctx.globalAlpha = 0.9
        ctx.beginPath()
        ctx.ellipse(0, 0, r * 0.9, r * 0.5, 0.4, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()
    }
  })

  const current = seasons[season]

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={() => setSeason((v) => (v + 1) % seasons.length)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        wind.current = ((event.clientX - rect.left) / rect.width - 0.5) * 2.4
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: '#08090d',
        cursor: 'pointer',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: current.filter,
          transition: 'filter 720ms ease',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: current.tint,
          mixBlendMode: 'soft-light',
          transition: 'background 720ms ease',
        }}
      />
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            background: 'rgba(8, 10, 14, 0.72)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(244,241,234,0.16)',
            borderRadius: 999,
            padding: '7px 14px',
            color: '#f4f1ea',
            font: '500 11px Outfit, sans-serif',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          {current.name} · Click to cycle · Move to steer wind
        </span>
      </div>
    </div>
  )
}

export const seasonSwap: EffectDefinition = {
  id: 'season-swap',
  name: 'Season swap',
  summary: 'Click to shift the scene between Winter snow, Autumn leaves, and Spring petals steered by pointer wind.',
  drivers: ['pointer', 'time'],
  componentName: 'SeasonSwap',
  Component: SeasonSwap,
}
