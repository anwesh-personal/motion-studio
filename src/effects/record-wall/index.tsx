import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const editions = [
  { title: 'Side A', pos: '15% 30%', label: '#e7ff6a', filter: 'contrast(1.06)' },
  { title: 'Nocturne', pos: '38% 55%', label: '#ff7a6a', filter: 'hue-rotate(-18deg) saturate(1.2)' },
  { title: 'Drift', pos: '52% 40%', label: '#7ad0ff', filter: 'hue-rotate(24deg) contrast(1.1)' },
  { title: 'Echoes', pos: '76% 62%', label: '#f4d36a', filter: 'sepia(0.25) contrast(1.15)' },
  { title: 'Coda', pos: '88% 28%', label: '#c59bff', filter: 'saturate(0.4) contrast(1.3)' },
]

/** Hover lifts a vinyl sleeve out of the crate. Click slides the spinning grooved LP out. */
export function RecordWall({ src = effectArt('record-wall'), className }: { src?: string; className?: string }) {
  const [open, setOpen] = useState<number | null>(2)
  const [hover, setHover] = useState<number | null>(null)

  return (
    <div
      className={className}
      onMouseLeave={() => setHover(null)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 18,
        padding: '32px 24px',
        boxSizing: 'border-box',
        overflow: 'hidden',
        background: '#090a0e',
        perspective: 1100,
      }}
    >
      <style>{`@keyframes ms-lp-spin { to { transform: rotate(360deg); } }`}</style>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(46px) brightness(0.22) saturate(1.2)',
        }}
      />

      {editions.map((item, index) => {
        const isOpen = open === index
        const isLift = hover === index || isOpen
        return (
          <button
            key={item.title}
            type="button"
            aria-expanded={isOpen}
            onMouseEnter={() => setHover(index)}
            onFocus={() => setHover(index)}
            onClick={() => setOpen((v) => (v === index ? null : index))}
            style={{
              position: 'relative',
              width: isOpen ? 190 : 96,
              height: 230,
              border: 0,
              padding: 0,
              background: 'transparent',
              cursor: 'pointer',
              transform: isLift ? 'translateY(-22px) rotateY(-6deg)' : 'rotateY(18deg)',
              transition: 'width 460ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
              zIndex: isOpen ? 5 : isLift ? 4 : 1,
            }}
          >
            {/* Spinning grooved vinyl disc sliding out the right side */}
            <span
              style={{
                position: 'absolute',
                top: 18,
                left: 16,
                width: 194,
                height: 194,
                borderRadius: '50%',
                background:
                  'repeating-radial-gradient(circle at 50% 50%, #111 0 2px, #1f1f24 2px 4px, #0b0b0e 4px 6px)',
                boxShadow: '0 14px 32px rgba(0, 0, 0, 0.7), inset 0 0 0 1px rgba(255,255,255,0.1)',
                transform: isOpen ? 'translateX(84px) scale(1)' : 'translateX(0px) scale(0.72)',
                opacity: isOpen ? 1 : 0,
                transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <span
                style={{
                  width: 66,
                  height: 66,
                  borderRadius: '50%',
                  background: `radial-gradient(circle at 50% 50%, #090a0e 0 6px, ${item.label} 7px 32px, #111 33px)`,
                  animation: isOpen ? 'ms-lp-spin 4s linear infinite' : undefined,
                  boxShadow: 'inset 0 0 0 2px rgba(0,0,0,0.35)',
                }}
              />
            </span>

            {/* Tactile jacket sleeve with unique crop of record-wall art */}
            <span
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 10,
                overflow: 'hidden',
                background: `${item.pos} / cover no-repeat url(${src})`,
                filter: item.filter,
                border: '1px solid rgba(255,255,255,0.2)',
                boxShadow: '0 22px 44px rgba(0, 0, 0, 0.65), inset 6px 0 12px rgba(255,255,255,0.15)',
                display: 'flex',
                alignItems: 'flex-end',
                padding: 12,
                textAlign: 'left',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, transparent 45%, rgba(8,10,14,0.85) 100%)',
                }}
              />
              <span style={{ position: 'relative', zIndex: 1, color: '#f4f1ea', fontFamily: 'Fraunces, Georgia, serif', fontSize: 18 }}>
                {item.title}
              </span>
            </span>
          </button>
        )
      })}

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.7)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Hover to lift · Click to slide vinyl out
      </div>
    </div>
  )
}

export const recordWall: EffectDefinition = {
  id: 'record-wall',
  name: 'Record wall',
  summary: 'Hover lifts a tactile sleeve from the rack; click slides the spinning grooved vinyl disc out.',
  drivers: ['hover', 'pointer'],
  componentName: 'RecordWall',
  Component: RecordWall,
}
