import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Smooth forward-and-reverse pendulum choreography panning and banking the artwork with a live phase indicator. */
export function PingPong({ src = effectArt('ping-pong'), className }: { src?: string; className?: string }) {
  const plateRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const scrub = useRef<number | null>(null)

  useAnimationFrame((time) => {
    const cycle = (time / 1600) % 2
    const forward = cycle <= 1
    const raw = scrub.current !== null ? scrub.current : forward ? cycle : 2 - cycle
    // Smooth cubic ease-in-out
    const eased = raw < 0.5 ? 4 * raw * raw * raw : 1 - (-2 * raw + 2) ** 3 / 2
    const shift = (eased - 0.5) * 240
    const rot = (eased - 0.5) * 18
    const scale = 0.94 + Math.sin(eased * Math.PI) * 0.14

    if (plateRef.current) {
      plateRef.current.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0) rotateY(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`
      plateRef.current.style.backgroundPosition = `${(eased * 100).toFixed(1)}% 50%`
    }
    if (barRef.current) {
      barRef.current.style.left = `${(eased * 100).toFixed(1)}%`
    }
    if (labelRef.current) {
      labelRef.current.textContent = scrub.current !== null ? 'SCRUBBING' : forward ? 'FORWARD →' : '← REVERSE'
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        scrub.current = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width))
      }}
      onPointerLeave={() => {
        scrub.current = null
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#07080c',
        perspective: 960,
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(46px) brightness(0.22) saturate(1.2)',
        }}
      />

      <div
        ref={plateRef}
        style={{
          position: 'relative',
          width: 240,
          height: 300,
          borderRadius: 20,
          backgroundImage: `url(${src})`,
          backgroundSize: '165% 165%',
          backgroundPosition: '50% 50%',
          border: '1px solid rgba(255,255,255,0.24)',
          boxShadow: '0 28px 65px rgba(0, 0, 0, 0.72)',
          willChange: 'transform',
        }}
      />

      {/* Live ping-pong phase scrubber */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 24,
          transform: 'translateX(-50%)',
          width: 'min(80%, 360px)',
          display: 'grid',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', font: '600 10px ui-monospace, monospace', letterSpacing: '0.16em', color: '#e7ff6a' }}>
          <span>0.00</span>
          <span ref={labelRef}>FORWARD →</span>
          <span>1.00</span>
        </div>
        <div style={{ position: 'relative', height: 4, borderRadius: 999, background: 'rgba(244,241,234,0.16)' }}>
          <div
            ref={barRef}
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: 14,
              height: 14,
              transform: 'translate(-50%, -50%)',
              borderRadius: '50%',
              background: '#e7ff6a',
              boxShadow: '0 0 16px rgba(231, 255, 106, 0.85)',
            }}
          />
        </div>
      </div>
    </div>
  )
}

export const pingPong: EffectDefinition = {
  id: 'ping-pong',
  name: 'Ping-pong loop',
  summary: 'Smooth cubic-eased forward and reverse choreography with live phase tracking and pointer scrub.',
  drivers: ['time', 'pointer'],
  componentName: 'PingPong',
  Component: PingPong,
}
