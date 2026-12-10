import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** One shape is copied around a circle. */
export function Repeater({ count = 12, className }: { count?: number; className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('repeater')})` }}>
      <style>{`@keyframes ms-spin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ position: 'relative', width: 280, height: 280, animation: reduced ? undefined : 'ms-spin 18s linear infinite' }}>
        {Array.from({ length: count }, (_, index) => {
          const angle = (index / count) * Math.PI * 2
          return (
            <span
              key={index}
              style={{
                position: 'absolute',
                left: 140 + Math.cos(angle) * 110 - 18,
                top: 140 + Math.sin(angle) * 110 - 28,
                width: 36,
                height: 56,
                borderRadius: 18,
                background: index % 2 ? '#e2ff57' : '#f4f1ea',
                transform: `rotate(${(angle * 180) / Math.PI + 90}deg)`,
              }}
            />
          )
        })}
      </div>
    </div>
  )
}

export const repeater: EffectDefinition = {
  id: 'repeater',
  name: 'Repeater',
  summary: 'One shape is copied around a circle.',
  drivers: ['time'],
  componentName: 'Repeater',
  Component: Repeater,
}
