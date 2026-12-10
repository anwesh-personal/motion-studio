import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

const rows = [
  'LAT 28.6139° N   LON 77.2090° E   OPTICAL INDEX 043   LENS F/1.4   SHUTTER 1/800   ISO 160',
  'PLATE 09-B   ASKEW FIELD STUDY   CHROMATIC SHIFT +0.04   FOCUS LOCKED   DEPTH PLANE 01',
  'ARCHIVE SERIES   MOTION STUDIO   ANWESH RATH   CALIBRATION GRID   FINE GRAIN   4K MASTER',
  'VECTOR ALIGNMENT   TILT -4.2°   RESOLUTION SHARP   PERIPHERAL BLUR 14PX   CORE CLARITY 100%',
]

/** An askew blurred photographic field snaps into razor-sharp aligned focus inside a floating lens. */
export function AskewReveal({ src = effectArt('askew-reveal'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const sharpRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const coordRef = useRef<HTMLSpanElement>(null)
  const aim = useRef({ x: 0.5, y: 0.5, active: false })
  const smooth = useRef({ x: 0.5, y: 0.5 })

  useAnimationFrame((time) => {
    const host = hostRef.current
    if (!host) return
    if (!aim.current.active) {
      aim.current.x = 0.5 + Math.cos(time / 1400) * 0.2
      aim.current.y = 0.5 + Math.sin(time / 1100) * 0.16
    }
    smooth.current.x += (aim.current.x - smooth.current.x) * 0.14
    smooth.current.y += (aim.current.y - smooth.current.y) * 0.14
    const xPct = smooth.current.x * 100
    const yPct = smooth.current.y * 100
    const radius = aim.current.active ? 132 : 112

    if (sharpRef.current) {
      const mask = `radial-gradient(circle ${radius}px at ${xPct.toFixed(2)}% ${yPct.toFixed(2)}%, #000 0 74%, transparent 100%)`
      sharpRef.current.style.maskImage = mask
      sharpRef.current.style.webkitMaskImage = mask
    }
    if (ringRef.current) {
      ringRef.current.style.left = `${xPct.toFixed(2)}%`
      ringRef.current.style.top = `${yPct.toFixed(2)}%`
      ringRef.current.style.width = `${radius * 2}px`
      ringRef.current.style.height = `${radius * 2}px`
    }
    if (coordRef.current) {
      coordRef.current.textContent = `${xPct.toFixed(1)} · ${yPct.toFixed(1)}`
    }
  })

  const lines = Array.from({ length: 24 }, (_, idx) => rows[idx % rows.length]).join('\n')

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        aim.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          active: true,
        }
      }}
      onPointerLeave={() => {
        aim.current.active = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: '#08090d',
        cursor: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: '-6%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(12px) saturate(0.25) brightness(0.36)',
          transform: 'rotate(-3.5deg) scale(1.06)',
        }}
      />
      <pre
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-8%',
          margin: 0,
          padding: 24,
          color: 'rgba(244, 241, 234, 0.24)',
          font: '500 11px/2.2 ui-monospace, SFMono-Regular, Menlo, monospace',
          letterSpacing: '0.16em',
          filter: 'blur(2.6px)',
          transform: 'rotate(-3.5deg)',
          whiteSpace: 'pre',
          userSelect: 'none',
        }}
      >
        {lines}
      </pre>

      <div
        ref={sharpRef}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `center / cover no-repeat url(${src})`,
            filter: 'contrast(1.08) saturate(1.18)',
          }}
        />
        <pre
          style={{
            position: 'absolute',
            inset: 0,
            margin: 0,
            padding: 24,
            color: 'rgba(231, 255, 106, 0.85)',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
            font: '600 11px/2.2 ui-monospace, SFMono-Regular, Menlo, monospace',
            letterSpacing: '0.16em',
            whiteSpace: 'pre',
            userSelect: 'none',
          }}
        >
          {lines}
        </pre>
      </div>

      <div
        ref={ringRef}
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 224,
          height: 224,
          transform: 'translate(-50%, -50%)',
          borderRadius: '50%',
          border: '1.5px solid rgba(231, 255, 106, 0.7)',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.4), inset 0 0 28px rgba(231, 255, 106, 0.14), 0 12px 40px rgba(0,0,0,0.55)',
          pointerEvents: 'none',
        }}
      >
        <span
          ref={coordRef}
          style={{
            position: 'absolute',
            left: '50%',
            bottom: -24,
            transform: 'translateX(-50%)',
            background: 'rgba(8, 10, 14, 0.8)',
            border: '1px solid rgba(231, 255, 106, 0.35)',
            color: '#e7ff6a',
            borderRadius: 999,
            padding: '2px 8px',
            font: '600 10px ui-monospace, monospace',
            letterSpacing: '0.1em',
            whiteSpace: 'nowrap',
          }}
        >
          50.0 · 50.0
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.65)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.14)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, system-ui, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move to focus
      </div>
    </div>
  )
}

export const askewReveal: EffectDefinition = {
  id: 'askew-reveal',
  name: 'Askew reveal',
  summary: 'A tilted, blurred scene and micro-type snap into razor-sharp alignment inside the pointer lens.',
  drivers: ['pointer'],
  componentName: 'AskewReveal',
  Component: AskewReveal,
}
