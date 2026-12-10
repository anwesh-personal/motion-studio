import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame } from '../../lib/scroll'

type Shard = { x: number; y: number; w: number; h: number; vx: number; vy: number; rot: number; vr: number; ox: number; oy: number; spin: number }

/** Click, and the card cracks into pieces that fly off, then settle back. */
export function Shatter({ label = '404', className }: { label?: string; className?: string }) {
  const [shards, setShards] = useState<Shard[] | null>(null)
  const [gone, setGone] = useState(false)

  useAnimationFrame(() => {
    setShards((current) => {
      if (!current) return current
      const next = current.map((shard) => ({
        ...shard,
        ox: shard.ox + shard.vx,
        oy: shard.oy + shard.vy,
        spin: shard.spin + shard.vr,
        vx: shard.vx * 0.96,
        vy: shard.vy * 0.96 + 0.15,
        vr: shard.vr * 0.96,
      }))
      if (next.every((shard) => Math.hypot(shard.vx, shard.vy) < 0.2)) return current
      return next
    })
  }, Boolean(shards) && !gone)

  function crack() {
    if (shards) {
      setShards(null)
      setGone(false)
      return
    }
    const cols = 4
    const rows = 3
    const next: Shard[] = []
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const cx = (col + 0.5) / cols - 0.5
        const cy = (row + 0.5) / rows - 0.5
        next.push({
          x: col / cols,
          y: row / rows,
          w: 1 / cols,
          h: 1 / rows,
          vx: cx * 14,
          vy: cy * 10 - 4,
          rot: 0,
          vr: cx * 8,
          ox: 0,
          oy: 0,
          spin: 0,
        })
      }
    }
    setShards(next)
    window.setTimeout(() => setGone(true), 900)
  }

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('shatter')})`, display: 'grid', placeItems: 'center' }}>
      <button type="button" onClick={crack} style={{ position: 'relative', width: 280, height: 180, border: 0, padding: 0, background: 'transparent', cursor: 'pointer' }} aria-label={shards ? 'Reassemble' : 'Shatter'}>
        {(shards ?? [{ x: 0, y: 0, w: 1, h: 1, ox: 0, oy: 0, spin: 0 }]).map((shard, index) => (
          <span
            key={index}
            style={{
              position: 'absolute',
              left: `${shard.x * 100}%`,
              top: `${shard.y * 100}%`,
              width: `${shard.w * 100}%`,
              height: `${shard.h * 100}%`,
              overflow: 'hidden',
              transform: `translate(${shard.ox}px, ${shard.oy}px) rotate(${shard.spin}deg)`,
              borderRadius: shards ? 2 : 16,
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: `${-shard.x * 280}px`,
                top: `${-shard.y * 180}px`,
                width: 280,
                height: 180,
                borderRadius: 16,
                background: 'linear-gradient(160deg, #d7e4ff, #8fd3c8 55%, #f3efe6)',
                color: '#1c2430',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
                fontSize: 72,
              }}
            >
              {label}
            </span>
          </span>
        ))}
      </button>
      <div style={{ position: 'absolute', left: 16, bottom: 16, letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>{shards ? 'Click to reset' : 'Click'}</div>
    </div>
  )
}

export const shatter: EffectDefinition = {
  id: 'shatter',
  name: 'Shatter',
  summary: 'Click, and the card cracks into pieces that fly off.',
  drivers: ['pointer'],
  componentName: 'Shatter',
  Component: Shatter,
}
