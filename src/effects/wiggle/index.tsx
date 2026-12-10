import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** A pinned editorial print shakes with organic multi-frequency hand-held micro-wiggle that intensifies near your pointer. */
export function Wiggle({ src = effectArt('wiggle'), className }: { src?: string; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null)
  const energy = useRef(0.35)
  const smooth = useRef(0.35)

  useAnimationFrame((time) => {
    smooth.current += (energy.current - smooth.current) * 0.12
    const t = time * 0.009
    const amp = smooth.current
    const x = (Math.sin(t * 2.1) * 5 + Math.cos(t * 5.7) * 3.5) * amp
    const y = (Math.cos(t * 2.7) * 4 + Math.sin(t * 6.3) * 3) * amp
    const r = (Math.sin(t * 3.3) * 2.8 + Math.cos(t * 7.1) * 1.4) * amp
    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg)`
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const d = Math.hypot((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5)
        energy.current = 0.35 + Math.max(0, 1 - d * 2.1) * 1.9
      }}
      onPointerLeave={() => {
        energy.current = 0.35
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#08090d',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(46px) brightness(0.24) saturate(1.2)',
        }}
      />
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          width: 260,
          height: 330,
          borderRadius: 18,
          overflow: 'hidden',
          background: `center / cover no-repeat url(${src})`,
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow: '0 28px 65px rgba(0, 0, 0, 0.72)',
          display: 'flex',
          alignItems: 'flex-end',
          padding: 18,
        }}
      >
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(8,10,14,0.85) 100%)' }} />
        <div style={{ position: 'relative', zIndex: 1, color: '#f4f1ea' }}>
          <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.18em', color: '#e7ff6a' }}>HARMONIC JITTER</div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32, lineHeight: 1.05, marginTop: 2 }}>Wiggle</div>
        </div>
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
        Approach print to amplify vibration
      </div>
    </div>
  )
}

export const wiggle: EffectDefinition = {
  id: 'wiggle',
  name: 'Wiggle',
  summary: 'Multi-harmonic hand-held micro-wiggle shakes the framed print continuously and intensifies as you approach.',
  drivers: ['time', 'pointer'],
  componentName: 'Wiggle',
  Component: Wiggle,
}
