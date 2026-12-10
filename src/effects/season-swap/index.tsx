import { effectArt } from '../../lib/photos'
import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame } from '../../lib/scroll'

const seasons = [
  { name: 'Winter', sky: '#d7e3ea', ground: '#f4f7f8', leaf: '#e7eef2' },
  { name: 'Autumn', sky: '#e7c3a4', ground: '#6a5348', leaf: '#c47a5a' },
  { name: 'Spring', sky: '#d7e7c8', ground: '#3e5a42', leaf: '#e7b4c8' },
]

/** Each click changes the season. */
export function SeasonSwap({ className }: { className?: string }) {
  const [season, setSeason] = useState(0)
  const current = seasons[season]
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = canvas.clientWidth || 640
    const h = canvas.clientHeight || 360
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = current.leaf
    for (let i = 0; i < 24; i += 1) {
      const x = ((i * 53 + time / (season === 0 ? 18 : 10)) % (w + 20)) - 10
      const y = (i * 37) % h
      ctx.fillRect(x, y, season === 2 ? 6 : 8, season === 2 ? 6 : 5)
    }
  })
  return (
    <button type="button" onClick={() => setSeason((value) => (value + 1) % seasons.length)} className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, border: 0, padding: 0, cursor: 'pointer', background: `center / cover no-repeat url(${effectArt('season-swap')})`, overflow: 'hidden' }}>
      <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />
      <span style={{ position: 'absolute', left: '50%', bottom: 80, transform: 'translateX(-50%)', width: 16, height: 120, background: '#3a2a22' }} />
      <span style={{ position: 'absolute', left: '50%', bottom: 140, transform: 'translateX(-50%)', width: 140, height: 90, borderRadius: '50%', background: season === 0 ? '#f7f7f7' : '#2f5136' }} />
      <span style={{ position: 'absolute', left: '50%', bottom: 0, transform: 'translateX(-50%)', width: '100%', height: 70, background: current.ground }} />
      <span style={{ position: 'absolute', left: 16, bottom: 16, letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>{current.name} · click</span>
    </button>
  )
}

export const seasonSwap: EffectDefinition = {
  id: 'season-swap',
  name: 'Season swap',
  summary: 'Each click changes the season: snow, leaves, or bloom.',
  drivers: ['pointer'],
  componentName: 'SeasonSwap',
  Component: SeasonSwap,
}
