import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** A brush stroke draws itself across the picture. */
export function BrushStroke({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, background: `center / cover no-repeat url(${effectArt('brush-stroke')})`, overflow: 'hidden' }}>
      <style>{`@keyframes ms-draw { to { stroke-dashoffset: 0; } }`}</style>
      <svg viewBox="0 0 640 360" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} aria-label="A brush stroke drawing itself">
        <path
          d="M40 220 C 120 80, 200 300, 300 160 S 480 40, 600 180"
          fill="none"
          stroke="#1c1916"
          strokeWidth="28"
          strokeLinecap="round"
          strokeDasharray="900"
          strokeDashoffset={reduced ? 0 : 900}
          style={{ animation: reduced ? undefined : 'ms-draw 2.4s ease forwards' }}
        />
      </svg>
    </div>
  )
}

export const brushStroke: EffectDefinition = {
  id: 'brush-stroke',
  name: 'Brush stroke',
  summary: 'A brush stroke draws itself across the picture.',
  drivers: ['time'],
  componentName: 'BrushStroke',
  Component: BrushStroke,
}
