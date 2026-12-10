import { effectArt } from '../../lib/photos'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'

/** A soft gradient with film grain over it. */
export function GrainyGradient({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('grainy-gradient')})`, color: '#1c1916' }}>
      <svg aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <filter id="ms-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="3" />
        </filter>
        <rect width="100%" height="100%" filter="url(#ms-grain)" opacity="0.4" />
      </svg>
      <div style={{ position: 'relative', zIndex: 1, height: '100%', display: 'grid', placeItems: 'center', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 64 }}>{children ?? 'Grain'}</div>
    </div>
  )
}

export const grainyGradient: EffectDefinition = {
  id: 'grainy-gradient',
  name: 'Grainy gradient',
  summary: 'A soft gradient with film grain over it.',
  drivers: ['time'],
  componentName: 'GrainyGradient',
  Component: GrainyGradient,
}
