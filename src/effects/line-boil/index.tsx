import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useAnimationFrame } from '../../lib/scroll'

/** Hand-drawn lines wobble a little every frame. */
export function LineBoil({ className }: { className?: string }) {
  const pathRef = useRef<SVGPathElement>(null)
  useAnimationFrame(() => {
    const path = pathRef.current
    if (!path) return
    const points = Array.from({ length: 8 }, (_, index) => {
      const x = 20 + index * 40 + (Math.random() - 0.5) * 4
      const y = 80 + Math.sin(index) * 24 + (Math.random() - 0.5) * 5
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`
    })
    path.setAttribute('d', points.join(' '))
  })
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('line-boil')})` }}>
      <svg viewBox="0 0 320 160" width="min(90%, 640px)" aria-label="A wobbling drawn line">
        <path ref={pathRef} d="M20 80 L300 80" fill="none" stroke="#1c1916" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  )
}

export const lineBoil: EffectDefinition = {
  id: 'line-boil',
  name: 'Line boil',
  summary: 'Hand-drawn lines wobble a little every frame.',
  drivers: ['time'],
  componentName: 'LineBoil',
  Component: LineBoil,
}
