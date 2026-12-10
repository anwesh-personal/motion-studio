import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame } from '../../lib/scroll'

/** Small random shakes that keep going. */
export function Wiggle({ className }: { className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null)
  useAnimationFrame(() => {
    const card = cardRef.current
    if (!card) return
    const x = (Math.random() - 0.5) * 6
    const y = (Math.random() - 0.5) * 4
    const r = (Math.random() - 0.5) * 2
    card.style.transform = `translate(${x}px, ${y}px) rotate(${r}deg)`
  })
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('wiggle')})` }}>
      <div ref={cardRef} style={{ width: 180, height: 220, borderRadius: 18, background: '#f4f1ea', color: '#12110f', display: 'grid', placeItems: 'center', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 32 }}>Wiggle</div>
    </div>
  )
}

export const wiggle: EffectDefinition = {
  id: 'wiggle',
  name: 'Wiggle',
  summary: 'Small random shakes that keep going.',
  drivers: ['time'],
  componentName: 'Wiggle',
  Component: Wiggle,
}
