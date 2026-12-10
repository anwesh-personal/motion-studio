import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

const COLS = 4
const ROWS = 4
const backGrades = [
  'hue-rotate(155deg) saturate(1.8) contrast(1.2)',
  'invert(0.92) hue-rotate(180deg) contrast(1.15)',
  'sepia(0.85) hue-rotate(-25deg) saturate(1.9)',
  'saturate(0) contrast(1.6) brightness(1.15)',
]

/** The photograph is sliced into a 4×4 matrix of 3D tiles that flip individually on hover, click, or gentle wave. */
export function GridCollage({ src = effectArt('grid-collage'), className }: { src?: string; className?: string }) {
  const [flipped, setFlipped] = useState<Set<number>>(() => new Set([5, 6, 9, 10]))
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => {
      const idx = Math.floor(Math.random() * (COLS * ROWS))
      setFlipped((prev) => {
        const next = new Set(prev)
        if (next.has(idx)) next.delete(idx)
        else next.add(idx)
        return next
      })
    }, 900)
    return () => window.clearInterval(timer)
  }, [reduced])

  function toggle(index: number) {
    setFlipped((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }

  return (
    <div
      className={className}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        boxSizing: 'border-box',
        background: '#08090d',
        perspective: 1100,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          gap: 6,
          width: 'min(90%, 460px)',
          aspectRatio: '1 / 1',
        }}
      >
        {Array.from({ length: COLS * ROWS }, (_, index) => {
          const col = index % COLS
          const row = Math.floor(index / COLS)
          const pos = `${(col / (COLS - 1)) * 100}% ${(row / (ROWS - 1)) * 100}%`
          const isBack = flipped.has(index)
          return (
            <button
              key={index}
              type="button"
              onMouseEnter={() => toggle(index)}
              onClick={() => toggle(index)}
              aria-label={`Flip tile ${index + 1}`}
              style={{
                position: 'relative',
                padding: 0,
                border: 0,
                background: 'transparent',
                cursor: 'pointer',
                transformStyle: 'preserve-3d',
                transform: isBack ? 'rotateY(180deg)' : 'rotateY(0deg)',
                transition: 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              {/* Front seamless photo slice */}
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  borderRadius: 8,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: pos,
                  border: '1px solid rgba(255,255,255,0.12)',
                }}
              />
              {/* Back alternate duotone/inverted plate of that exact slice */}
              <span
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: 8,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: pos,
                  filter: backGrades[index % backGrades.length],
                  border: '1px solid rgba(231,255,106,0.45)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-end',
                  padding: 6,
                  color: '#e7ff6a',
                  font: '600 10px ui-monospace, monospace',
                }}
              >
                {String(index + 1).padStart(2, '0')}
              </span>
            </button>
          )
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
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
        Hover or click tiles to flip
      </div>
    </div>
  )
}

export const gridCollage: EffectDefinition = {
  id: 'grid-collage',
  name: 'Grid collage',
  summary: 'The photograph splits into a 4×4 matrix of 3D tiles that flip between natural and alternate graphic plates.',
  drivers: ['time', 'pointer'],
  componentName: 'GridCollage',
  Component: GridCollage,
}
