import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

const poses = [
  { x: -34, y: -10, r: -8, scale: 0.96, pos: '20% 25%', filter: 'contrast(1.06)' },
  { x: -16, y: 12, r: 5, scale: 1.02, pos: '38% 35%', filter: 'sepia(0.18) contrast(1.12)' },
  { x: 6, y: -14, r: -4, scale: 1.06, pos: '55% 48%', filter: 'saturate(1.25)' },
  { x: 28, y: 8, r: 9, scale: 0.98, pos: '72% 40%', filter: 'contrast(1.18) brightness(0.95)' },
  { x: 36, y: -8, r: -6, scale: 1.04, pos: '80% 60%', filter: 'hue-rotate(-14deg) saturate(1.15)' },
  { x: 14, y: 16, r: 7, scale: 0.97, pos: '60% 72%', filter: 'saturate(0.5) contrast(1.25)' },
  { x: -12, y: -6, r: -10, scale: 1.03, pos: '42% 62%', filter: 'contrast(1.1)' },
  { x: -28, y: 14, r: 4, scale: 0.99, pos: '28% 45%', filter: 'sepia(0.24) contrast(1.14)' },
]

/** Handmade 8fps stop-motion: a taped photographic cutout snaps sharply between 8 held poses with zero easing. */
export function StopMotion({ src = effectArt('stop-motion'), className }: { src?: string; className?: string }) {
  const [step, setStep] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (reduced || paused) return
    const timer = window.setInterval(() => setStep((v) => (v + 1) % poses.length), 145)
    return () => window.clearInterval(timer)
  }, [paused, reduced])

  const pose = poses[step]

  return (
    <div
      className={className}
      onClick={() => {
        if (paused) setStep((v) => (v + 1) % poses.length)
        setPaused((p) => !p)
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#13110e',
        backgroundImage: 'radial-gradient(rgba(244,241,234,0.08) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
        cursor: 'pointer',
      }}
    >
      {/* Taped handmade cutout frame snapping at 8fps with ZERO CSS transition */}
      <div
        style={{
          position: 'relative',
          width: 270,
          height: 310,
          padding: '14px 14px 44px',
          background: '#f5f1e8',
          borderRadius: 4,
          boxShadow: '0 24px 55px rgba(0, 0, 0, 0.72)',
          transform: `translate(${pose.x}px, ${pose.y}px) rotate(${pose.r}deg) scale(${pose.scale})`,
        }}
      >
        {/* Masking tape strip at top */}
        <span
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: -12,
            left: '50%',
            transform: 'translateX(-50%) rotate(-3deg)',
            width: 86,
            height: 24,
            background: 'rgba(231, 255, 106, 0.75)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
          }}
        />
        <div
          style={{
            width: '100%',
            height: '100%',
            background: `${pose.pos} / cover no-repeat url(${src})`,
            filter: pose.filter,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 14,
            right: 14,
            bottom: 12,
            display: 'flex',
            justifyContent: 'space-between',
            color: '#1c1916',
            font: '600 11px ui-monospace, monospace',
            letterSpacing: '0.1em',
          }}
        >
          <span>CUTOUT</span>
          <span>FRAME 0{step + 1} / 0{poses.length}</span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.75)',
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
        {paused ? 'Paused · Click to resume 8fps' : 'Playing 8fps · Click to pause'}
      </div>
    </div>
  )
}

export const stopMotion: EffectDefinition = {
  id: 'stop-motion',
  name: 'Stop-motion',
  summary: 'A taped photographic cutout snaps through 8 held poses per second with zero easing for a tactile handmade feel.',
  drivers: ['time', 'pointer'],
  componentName: 'StopMotion',
  Component: StopMotion,
}
