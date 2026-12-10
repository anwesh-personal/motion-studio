import { effectArt } from '../../lib/photos'
import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

const faces = ['#8ea4b8', '#c47a5a', '#d6ff6a', '#f4f1ea', '#3e5a42', '#6e322c']

/** A portrait is cut into tiles that flip to other designs. */
export function GridCollage({ className }: { className?: string }) {
  const [tick, setTick] = useState(0)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => setTick((value) => value + 1), 700)
    return () => window.clearInterval(timer)
  }, [reduced])
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('grid-collage')})`, perspective: 800 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 64px)', gap: 6 }}>
        {Array.from({ length: 16 }, (_, index) => {
          const showBack = Math.floor(tick / 1) % 16 === index
          return (
            <span key={index} style={{ width: 64, height: 72, borderRadius: 6, background: faces[(index + (showBack ? 3 : 0)) % faces.length], transform: showBack ? 'rotateY(180deg)' : 'none', transition: 'transform 420ms ease' }} />
          )
        })}
      </div>
    </div>
  )
}

export const gridCollage: EffectDefinition = {
  id: 'grid-collage',
  name: 'Grid collage',
  summary: 'A portrait is cut into tiles that flip to other designs.',
  drivers: ['time'],
  componentName: 'GridCollage',
  Component: GridCollage,
}
