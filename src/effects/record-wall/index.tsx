import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

const sleeves = ['#6e322c', '#24343f', '#3e5a42', '#c47a5a', '#1c1916']

/** Hover lifts a record. Click slides the disc out of the sleeve. */
export function RecordWall({ className }: { className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const [lift, setLift] = useState<number | null>(null)
  return (
    <div className={className} onMouseLeave={() => setLift(null)} style={{ width: '100%', height: '100%', minHeight: 480, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 14, padding: 28, boxSizing: 'border-box', background: `center / cover no-repeat url(${effectArt('record-wall')})` }}>
      {sleeves.map((color, index) => {
        const active = lift === index || open === index
        return (
          <button
            key={color}
            type="button"
            aria-expanded={open === index}
            onMouseEnter={() => setLift(index)}
            onFocus={() => setLift(index)}
            onClick={() => setOpen((value) => (value === index ? null : index))}
            style={{
              position: 'relative',
              width: 72,
              height: 220,
              border: 0,
              padding: 0,
              background: 'transparent',
              cursor: 'pointer',
              transform: active ? 'translateY(-28px)' : 'none',
              transition: 'transform 280ms ease',
            }}
          >
            <span style={{ position: 'absolute', inset: 0, borderRadius: 4, background: color, boxShadow: '0 16px 24px rgba(0,0,0,0.35)' }} />
            <span
              style={{
                position: 'absolute',
                left: 8,
                top: 36,
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 50% 50%, #f4f1ea 0 8px, #1a1a1a 9px 18px, #c8c2b8 19px)',
                transform: open === index ? 'translateX(48px)' : 'translateX(8px)',
                transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </button>
        )
      })}
    </div>
  )
}

export const recordWall: EffectDefinition = {
  id: 'record-wall',
  name: 'Record wall',
  summary: 'Hover lifts a sleeve. Click slides the disc out.',
  drivers: ['hover', 'pointer'],
  componentName: 'RecordWall',
  Component: RecordWall,
}
