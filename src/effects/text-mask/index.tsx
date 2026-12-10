import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

/** A picture shows through the letters. */
export function TextMask({ text = 'RIDGE', src = effectArt('text-mask'), className }: { text?: string; src?: string; className?: string }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: '#12110f' }}>
      <div
        style={{
          fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
          fontSize: 'clamp(72px, 16vw, 180px)',
          lineHeight: 0.85,
          letterSpacing: '-0.04em',
          backgroundImage: `url(${src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
        }}
      >
        {text}
      </div>
    </div>
  )
}

export const textMask: EffectDefinition = {
  id: 'text-mask',
  name: 'Text mask',
  summary: 'A picture shows through the letters.',
  drivers: ['time'],
  componentName: 'TextMask',
  Component: TextMask,
}
