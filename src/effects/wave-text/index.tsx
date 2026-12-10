import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** Each letter rises and falls a little after the one before it. */
export function WaveText({ text = 'Wave through the line', className }: { text?: string; className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('wave-text')})`, color: '#f4f1ea' }}>
      <style>
        {`@keyframes ms-wave { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }`}
      </style>
      <p style={{ margin: 0, fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 'clamp(36px, 6vw, 72px)' }} aria-label={text}>
        {text.split('').map((char, index) => (
          <span
            key={`${char}-${index}`}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              animation: reduced ? undefined : `ms-wave 1.4s ease-in-out ${index * 0.06}s infinite`,
            }}
          >
            {char}
          </span>
        ))}
      </p>
    </div>
  )
}

export const waveText: EffectDefinition = {
  id: 'wave-text',
  name: 'Wave text',
  summary: 'Each letter rises and falls a little after the one before it.',
  drivers: ['time'],
  componentName: 'WaveText',
  Component: WaveText,
}
