import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const spreads = [
  {
    folio: '01',
    heading: 'Monograph',
    body: 'Tactile print craft translated into spatial web physics. Hover tilts the hardcover; click opens the cover and turns each leaf.',
    caption: 'Plate I · Full Bleed',
    filter: 'contrast(1.06) saturate(1.1)',
    pos: 'center',
  },
  {
    folio: '02',
    heading: 'Light & Grain',
    body: 'Every spread carries its own crop, paper sheen, and curved gutter shadow so the turn feels weighted rather than flat.',
    caption: 'Plate II · Detail Crop',
    filter: 'contrast(1.15) saturate(0.85) sepia(0.18)',
    pos: '25% 35%',
  },
  {
    folio: '03',
    heading: 'Colophon',
    body: 'Click the right page to continue or click the left page to step back and close the volume cleanly.',
    caption: 'Plate III · Archive',
    filter: 'contrast(1.12) hue-rotate(-14deg)',
    pos: '75% 60%',
  },
]

/** A 3D hardcover art book using the artwork as its cover. Hover tilts it; click opens the cover and turns the pages. */
export function BookFlip({ src = effectArt('book-flip'), className }: { src?: string; className?: string }) {
  const [page, setPage] = useState(0)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const stageRef = useRef<HTMLDivElement>(null)

  const isOpen = page > 0
  const currentSpread = spreads[Math.max(0, Math.min(spreads.length - 1, page - 1))]

  function advance() {
    setPage((p) => (p >= spreads.length ? 0 : p + 1))
  }

  function stepBack() {
    setPage((p) => Math.max(0, p - 1))
  }

  return (
    <div
      ref={stageRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const nx = (event.clientX - rect.left) / rect.width - 0.5
        const ny = (event.clientY - rect.top) / rect.height - 0.5
        setTilt({ x: nx, y: ny })
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#090a0e',
        perspective: 1400,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(42px) brightness(0.28) saturate(1.25)',
          transform: 'scale(1.1)',
        }}
      />

      <div
        style={{
          position: 'relative',
          width: 240,
          height: 330,
          transformStyle: 'preserve-3d',
          transform: `translateX(${isOpen ? '115px' : '0px'}) rotateX(${(-tilt.y * 14 + 6).toFixed(1)}deg) rotateY(${(tilt.x * 18 - (isOpen ? 4 : 18)).toFixed(1)}deg)`,
          transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <button
          type="button"
          onClick={advance}
          aria-label={isOpen ? 'Next page' : 'Open book'}
          style={{
            position: 'absolute',
            inset: 0,
            padding: 0,
            border: 0,
            borderRadius: '4px 14px 14px 4px',
            background: '#f2ede4',
            color: '#191714',
            cursor: 'pointer',
            textAlign: 'left',
            boxShadow:
              '12px 18px 45px rgba(0, 0, 0, 0.65), inset 18px 0 28px rgba(0, 0, 0, 0.16), 4px 0 0 #d9d1c3, 8px 0 0 #c5bba9',
            overflow: 'hidden',
          }}
        >
          <div style={{ position: 'absolute', inset: 14, display: 'grid', gridTemplateRows: '1fr auto', gap: 10 }}>
            <div
              style={{
                borderRadius: 6,
                background: `${currentSpread.pos} / cover no-repeat url(${src})`,
                filter: currentSpread.filter,
                boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.08)',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', font: '500 10px Outfit, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#5c554b' }}>
              <span>{currentSpread.caption}</span>
              <span>{page > 0 ? `0${page} / 0${spreads.length}` : 'Open'}</span>
            </div>
          </div>
        </button>

        <div
          onClick={isOpen ? stepBack : advance}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              if (isOpen) stepBack()
              else advance()
            }
          }}
          style={{
            position: 'absolute',
            inset: 0,
            transformOrigin: 'left center',
            transformStyle: 'preserve-3d',
            transform: isOpen ? 'rotateY(-168deg)' : 'rotateY(0deg)',
            transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
            cursor: 'pointer',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              borderRadius: '4px 14px 14px 4px',
              overflow: 'hidden',
              background: `center / cover no-repeat url(${src})`,
              boxShadow: '0 20px 44px rgba(0, 0, 0, 0.55), inset 14px 0 22px rgba(0, 0, 0, 0.45), inset -1px 0 0 rgba(255,255,255,0.22)',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.5) 0%, rgba(255,255,255,0.18) 6%, rgba(0,0,0,0.08) 9%, transparent 18%, transparent 82%, rgba(255,255,255,0.12) 100%)',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(8,10,14,0.15) 0%, rgba(8,10,14,0.78) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '22px 20px 22px 26px',
                color: '#f4f1ea',
              }}
            >
              <span style={{ font: '500 10px Outfit, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#e7ff6a' }}>
                Edition 01
              </span>
              <div>
                <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 30, lineHeight: 1.02, letterSpacing: '-0.02em' }}>
                  Book Flip
                </div>
                <div style={{ font: '400 12px Outfit, sans-serif', color: 'rgba(244,241,234,0.75)', marginTop: 6 }}>
                  Click cover to open
                </div>
              </div>
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
              borderRadius: '14px 4px 4px 14px',
              background: '#f7f3eb',
              color: '#1b1815',
              padding: '26px 24px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: 'inset -18px 0 28px rgba(0, 0, 0, 0.14), -10px 14px 36px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.18em', color: '#7a7165' }}>
              FOLIO {currentSpread.folio}
            </div>
            <div>
              <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 28, lineHeight: 1.08, marginBottom: 10 }}>
                {currentSpread.heading}
              </div>
              <p style={{ margin: 0, font: '400 13px/1.6 Outfit, sans-serif', color: '#4c463e' }}>
                {currentSpread.body}
              </p>
            </div>
            <div style={{ font: '500 10px Outfit, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#8a8175' }}>
              ← Click left to close / back
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          display: 'flex',
          gap: 8,
          zIndex: 4,
        }}
      >
        <button
          type="button"
          onClick={advance}
          style={{
            background: 'rgba(8, 10, 14, 0.72)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(244,241,234,0.18)',
            borderRadius: 999,
            padding: '7px 14px',
            color: '#f4f1ea',
            font: '500 11px Outfit, sans-serif',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer',
          }}
        >
          {page === 0 ? 'Open book' : page < spreads.length ? `Turn page (${page}/${spreads.length})` : 'Close book'}
        </button>
      </div>
    </div>
  )
}

export const bookFlip: EffectDefinition = {
  id: 'book-flip',
  name: 'Book flip',
  summary: 'Hover tilts the 3D hardcover in perspective; click opens the cover and turns through the spreads.',
  drivers: ['hover', 'pointer'],
  componentName: 'BookFlip',
  Component: BookFlip,
}
