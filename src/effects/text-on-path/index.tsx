import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'

/** Text flows along a curve. */
export function TextOnPath({ text = 'Text that follows the line you drew', className }: { text?: string; className?: string }) {
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('text-on-path')})`, color: '#f4f1ea' }}>
      <svg viewBox="0 0 640 240" width="min(94%, 760px)" role="img" aria-label={text}>
        <defs>
          <path id="ms-text-path" d="M20 160 C 140 20, 280 220, 420 80 S 620 40, 620 120" />
        </defs>
        <path d="M20 160 C 140 20, 280 220, 420 80 S 620 40, 620 120" fill="none" stroke="#3a342c" strokeWidth="2" />
        <text fill="#f4f1ea" fontSize="22" fontFamily="Iowan Old Style, Palatino, Georgia, serif">
          <textPath href="#ms-text-path">{text}</textPath>
        </text>
      </svg>
    </div>
  )
}

export const textOnPath: EffectDefinition = {
  id: 'text-on-path',
  name: 'Text on a path',
  summary: 'Text flows along a curve.',
  drivers: ['time'],
  componentName: 'TextOnPath',
  Component: TextOnPath,
}
