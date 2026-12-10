import { useEffect, useId, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** Authentic 8fps hand-drawn line boil via animated SVG displacement over a framed artwork plate. */
export function LineBoil({ src = effectArt('line-boil'), className }: { src?: string; className?: string }) {
  const uid = useId().replace(/:/g, '')
  const [seed, setSeed] = useState(1)
  const [intense, setIntense] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => setSeed((s) => (s % 12) + 1), 125)
    return () => window.clearInterval(timer)
  }, [reduced])

  return (
    <div
      className={className}
      onPointerEnter={() => setIntense(true)}
      onPointerLeave={() => setIntense(false)}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#11100e',
        padding: 28,
        boxSizing: 'border-box',
      }}
    >
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id={`boil-${uid}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed={seed} result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={intense ? 9 : 4.5} />
        </filter>
      </svg>

      {/* Hand-drawn boiling illustrated poster frame holding the actual artwork */}
      <div
        style={{
          position: 'relative',
          width: 'min(92%, 520px)',
          height: 360,
          filter: `url(#boil-${uid})`,
          padding: 16,
          background: '#f3eee4',
          borderRadius: 10,
          border: '3px solid #1c1916',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
          display: 'grid',
          gridTemplateRows: '1fr auto',
          gap: 12,
        }}
      >
        <div
          style={{
            borderRadius: 6,
            border: '2.5px solid #1c1916',
            background: `center / cover no-repeat url(${src})`,
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', color: '#1c1916', padding: '0 4px' }}>
          <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 28, fontWeight: 600 }}>Line Boil</span>
          <span style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.14em' }}>8 FPS · SEED {String(seed).padStart(2, '0')}</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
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
        Hover to amplify hand-drawn boil
      </div>
    </div>
  )
}

export const lineBoil: EffectDefinition = {
  id: 'line-boil',
  name: 'Line boil',
  summary: 'Animated 8fps displacement makes the inked borders, artwork, and type wobble like hand-drawn animation.',
  drivers: ['time', 'hover'],
  componentName: 'LineBoil',
  Component: LineBoil,
}
