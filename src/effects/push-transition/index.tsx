import { useState, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const plates = [
  { num: '01', title: 'First Frame', sub: 'Wide Composition', pos: '50% 50%', filter: 'contrast(1.06) saturate(1.1)' },
  { num: '02', title: 'Second Cut', sub: 'Warm Telephoto', pos: '22% 40%', filter: 'hue-rotate(-18deg) saturate(1.3) contrast(1.14)' },
  { num: '03', title: 'Final Plate', sub: 'Cool Nocturne', pos: '80% 55%', filter: 'hue-rotate(28deg) contrast(1.18) brightness(0.92)' },
]

/** Click or drag to shove the current full-bleed photographic plate aside as the next plate pushes in with scale inertia. */
export function PushTransition({
  panels,
  src = effectArt('push-transition'),
  className,
}: {
  panels?: ReactNode[]
  src?: string
  className?: string
}) {
  const [index, setIndex] = useState(0)
  const count = panels?.length ?? plates.length

  const slides: ReactNode[] =
    panels ??
    plates.map((plate, i) => {
      const active = i === index
      return (
        <div
          key={plate.num}
          style={{
            position: 'relative',
            height: '100%',
            overflow: 'hidden',
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `${plate.pos} / cover no-repeat url(${src})`,
              filter: plate.filter,
              transform: active ? 'scale(1)' : 'scale(1.16)',
              transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(7,8,12,0.12), rgba(7,8,12,0.68))',
            }}
          />
          <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', color: '#f4f1ea', padding: 24 }}>
            <div style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.2em', color: '#e7ff6a', textTransform: 'uppercase' }}>
              Plate {plate.num} · {plate.sub}
            </div>
            <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(42px, 7vw, 84px)', lineHeight: 0.98, marginTop: 8 }}>
              {plate.title}
            </div>
          </div>
        </div>
      )
    })

  return (
    <div
      className={className}
      onClick={() => setIndex((v) => (v + 1) % count)}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#07080c', cursor: 'pointer' }}
    >
      <div
        style={{
          display: 'flex',
          height: '100%',
          width: `${count * 100}%`,
          transform: `translateX(-${index * (100 / count)}%)`,
          transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        {slides.map((slide, slideIndex) => (
          <div key={slideIndex} style={{ flex: `0 0 ${100 / count}%`, minWidth: 0, height: '100%' }}>
            {slide}
          </div>
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            background: 'rgba(8, 10, 14, 0.72)',
            border: '1px solid rgba(244,241,234,0.16)',
            borderRadius: 999,
            padding: '6px 14px',
            color: '#f4f1ea',
            font: '500 11px Outfit, sans-serif',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          Click to push next scene →
        </span>
        <div style={{ display: 'flex', gap: 6 }}>
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              style={{
                width: i === index ? 24 : 8,
                height: 8,
                borderRadius: 999,
                background: i === index ? '#e7ff6a' : 'rgba(244,241,234,0.35)',
                transition: 'width 300ms ease, background 300ms ease',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export const pushTransition: EffectDefinition = {
  id: 'push-transition',
  name: 'Push transition',
  summary: 'Click to shove the current full-bleed photographic plate offscreen as the next plate pushes in.',
  drivers: ['pointer'],
  componentName: 'PushTransition',
  Component: PushTransition,
}
