import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** A mark follows a route drawn as a path. */
export function MotionPath({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('motion-path')})` }}>
      <style>{`@keyframes ms-travel { to { offset-distance: 100%; } }`}</style>
      <svg viewBox="0 0 320 180" width="min(92%, 640px)" role="img" aria-label="A dot travelling a curve">
        <path id="ms-route" d="M20 140 C 80 20, 180 20, 220 100 S 300 40, 300 40" fill="none" stroke="#9c978e" strokeWidth="2" />
        <circle r="8" fill="#e2ff57" style={{ offsetPath: "path('M20 140 C 80 20, 180 20, 220 100 S 300 40, 300 40')", offsetDistance: reduced ? '40%' : undefined, animation: reduced ? undefined : 'ms-travel 3.5s linear infinite' }} />
      </svg>
    </div>
  )
}

export const motionPath: EffectDefinition = {
  id: 'motion-path',
  name: 'Motion path',
  summary: 'A mark follows a route you draw.',
  drivers: ['time'],
  componentName: 'MotionPath',
  Component: MotionPath,
}
