import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

/** The next scene opens through thin strips. */
export function BlindsTransition({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const strips = 10
  return (
    <button type="button" onClick={() => setOpen((value) => !value)} className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, padding: 0, border: 0, cursor: 'pointer', background: `center / cover no-repeat url(${effectArt('blinds-transition')})`, color: '#f4f1ea' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 64 }}>Next</div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        {Array.from({ length: strips }, (_, index) => (
          <span key={index} style={{ flex: 1, background: '#24343f', transform: open ? 'scaleX(0)' : 'scaleX(1)', transition: `transform 520ms ${index * 40}ms ease`, transformOrigin: 'center' }} />
        ))}
      </div>
      <span style={{ position: 'absolute', left: 16, bottom: 16, letterSpacing: '0.14em', textTransform: 'uppercase', font: '500 12px ui-sans-serif, system-ui, sans-serif' }}>{open ? 'Open' : 'Click'}</span>
    </button>
  )
}

export const blindsTransition: EffectDefinition = {
  id: 'blinds-transition',
  name: 'Blinds transition',
  summary: 'Click, and the next scene opens through thin strips.',
  drivers: ['pointer'],
  componentName: 'BlindsTransition',
  Component: BlindsTransition,
}
