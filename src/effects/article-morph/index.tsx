import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { EffectHint, ScrollScene, useAnimationFrame } from '../../lib/scroll'

type Bit = { x: number; y: number; ox: number; oy: number; color: string }

const colors = ['#e7d7c4', '#6e322c', '#24343f', '#e2ff57']

function Morph({ progress }: { progress: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const bits = useRef<Bit[]>([])
  if (!bits.current.length) {
    for (let i = 0; i < 180; i += 1) {
      bits.current.push({
        x: 80 + (i % 18) * 14,
        y: 40 + Math.floor(i / 18) * 16,
        ox: 0,
        oy: 0,
        color: colors[i % colors.length],
      })
    }
  }
  useAnimationFrame(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const w = 420
    const h = 240
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, w, h)
    const burst = Math.sin(progress * Math.PI)
    bits.current.forEach((bit, index) => {
      const angle = index * 0.7
      const aimX = Math.cos(angle) * burst * 90
      const aimY = Math.sin(angle) * burst * 50
      bit.ox += (aimX - bit.ox) * 0.2
      bit.oy += (aimY - bit.oy) * 0.2
      ctx.fillStyle = progress > 0.55 ? colors[(index + 1) % colors.length] : bit.color
      ctx.fillRect(bit.x + bit.ox, bit.y + bit.oy, 10, 12)
    })
  })
  return (
    <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('article-morph')})` }}>
      <canvas ref={canvasRef} aria-label="Article morph" style={{ width: 'min(92%, 640px)', height: 'auto' }} />
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll</EffectHint>
    </div>
  )
}

/** Scroll, and a block of pieces bursts apart, then reforms. */
export function ArticleMorph({ progress, className }: { progress?: number; className?: string }) {
  if (typeof progress === 'number') return <div className={className} style={{ height: '100%', minHeight: 480 }}><Morph progress={progress} /></div>
  return <ScrollScene className={className}>{(value) => <Morph progress={value} />}</ScrollScene>
}

export const articleMorph: EffectDefinition = {
  id: 'article-morph',
  name: 'Article morph',
  summary: 'Scroll, and the pieces burst apart, then reform as the next one.',
  drivers: ['scroll'],
  componentName: 'ArticleMorph',
  Component: ArticleMorph,
}
