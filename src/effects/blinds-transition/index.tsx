import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const SLATS = 12

/** Twelve 3D Venetian louver slats carry sliced segments of the artwork and rotate open in a staggered wave. */
export function BlindsTransition({ src = effectArt('blinds-transition'), className }: { src?: string; className?: string }) {
  const [flipped, setFlipped] = useState(false)
  const [hoverIndex, setHoverIndex] = useState<number | null>(null)

  return (
    <div
      className={className}
      onClick={() => setFlipped((v) => !v)}
      onMouseLeave={() => setHoverIndex(null)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'flex',
        background: '#07080c',
        overflow: 'hidden',
        perspective: 1200,
        cursor: 'pointer',
      }}
    >
      {Array.from({ length: SLATS }, (_, index) => {
        const dist = hoverIndex === null ? 99 : Math.abs(hoverIndex - index)
        const hoverTilt = dist < 3 ? (3 - dist) * 14 : 0
        const deg = (flipped ? 180 : 0) + hoverTilt
        const pos = `${(index / (SLATS - 1)) * 100}% 50%`
        return (
          <div
            key={index}
            onMouseEnter={() => setHoverIndex(index)}
            style={{
              position: 'relative',
              flex: 1,
              height: '100%',
              transformStyle: 'preserve-3d',
              transform: `rotateY(${deg}deg)`,
              transition: `transform 680ms ${index * 32}ms cubic-bezier(0.22, 1, 0.36, 1)`,
            }}
          >
            {/* Front monochrome cool louver */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                backgroundImage: `url(${src})`,
                backgroundSize: `${SLATS * 100}% 100%`,
                backgroundPosition: pos,
                filter: 'saturate(0.15) contrast(1.25) brightness(0.75)',
                borderRight: '1px solid rgba(255,255,255,0.08)',
              }}
            />
            {/* Back vivid full-color louver */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
                backgroundImage: `url(${src})`,
                backgroundSize: `${SLATS * 100}% 100%`,
                backgroundPosition: pos,
                filter: 'saturate(1.25) contrast(1.08)',
                borderRight: '1px solid rgba(231,255,106,0.14)',
              }}
            />
          </div>
        )
      })}
      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        {flipped ? 'Full color · Click or sweep slats' : 'Monochrome · Click to flip blinds'}
      </div>
    </div>
  )
}

export const blindsTransition: EffectDefinition = {
  id: 'blinds-transition',
  name: 'Blinds transition',
  summary: 'Twelve 3D louver slats tilt as you sweep across and flip in a staggered wave to reveal full color.',
  drivers: ['pointer'],
  componentName: 'BlindsTransition',
  Component: BlindsTransition,
}
