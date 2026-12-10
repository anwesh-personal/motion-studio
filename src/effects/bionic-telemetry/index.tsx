import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { usePrefersReducedMotion } from '../../lib/scroll'

const ANCHORS = [
  { id: 'torque', label: 'Servo Torque', value: '42Nm', x: 10, y: 24, cardX: 4, cardY: 8, copy: 'Peak wrist servo holding torque under a closed grip, measured at the carbon cuff.' },
  { id: 'chassis', label: 'Carbon Chassis', value: '380g', x: 34, y: 30, cardX: 58, cardY: 8, copy: 'Unloaded hand shell in spread tow carbon, fasteners and tendon guides included.' },
  { id: 'haptic', label: 'Haptic Loop', value: '1kHz', x: 52, y: 46, cardX: 4, cardY: 62, copy: 'Closed tactile loop from fingertip strain back to the actuator, refreshed every millisecond.' },
  { id: 'latency', label: 'Neural Latency', value: '1.8ms', x: 84, y: 58, cardX: 58, cardY: 62, copy: 'Intent to first joint motion across the local bus, excluding upstream planning.' },
] as const

/** Tilt the chassis and open telemetry anchors wired by leader lines. */
export function BionicTelemetry({ src = effectArt('bionic-telemetry'), className }: { src?: string; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const drag = useRef({ x: 0, y: 0 })
  const [tilt, setTilt] = useState({ x: 6, y: -8 })
  const [open, setOpen] = useState<string | null>('torque')
  const [hover, setHover] = useState<string | null>(null)
  const focus = hover ?? open

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        drag.current = { x, y }
        setTilt({ x: y * -14, y: x * 16 })
      }}
      onPointerLeave={() => setTilt({ x: 6, y: -8 })}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#07080b', color: '#e8fff8', perspective: 1100 }}
    >
      <style>{'@keyframes bt-flow { to { stroke-dashoffset: -28; } }'}</style>
      <img
        src={src}
        alt="Bionic hand chassis"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(1.04)`,
          transition: reduced ? 'none' : 'transform 180ms ease-out',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35), transparent 24%, transparent 70%, rgba(0,0,0,0.45))', pointerEvents: 'none' }} />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
        {ANCHORS.map((anchor) => {
          const on = focus === anchor.id
          return (
            <line
              key={anchor.id}
              x1={anchor.x}
              y1={anchor.y}
              x2={anchor.cardX + 16}
              y2={anchor.cardY + 8}
              stroke={on ? '#b8ffe8' : 'rgba(120, 255, 210, 0.45)'}
              strokeWidth={on ? 0.45 : 0.28}
              strokeDasharray="1.4 1.1"
              style={{ animation: reduced ? undefined : 'bt-flow 1.6s linear infinite' }}
            />
          )
        })}
        {ANCHORS.map((anchor) => (
          <circle key={`${anchor.id}-dot`} cx={anchor.x} cy={anchor.y} r={focus === anchor.id ? 1.15 : 0.7} fill="#d8fff2" />
        ))}
      </svg>
      <header style={{ position: 'absolute', left: 20, top: 16, zIndex: 2 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#9dffe0' }}>Field unit 07</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 30 }}>Bionic Telemetry</div>
      </header>
      {ANCHORS.map((anchor) => {
        const on = focus === anchor.id
        return (
          <button
            key={anchor.id}
            type="button"
            aria-pressed={open === anchor.id}
            onPointerEnter={() => setHover(anchor.id)}
            onPointerLeave={() => setHover((current) => (current === anchor.id ? null : current))}
            onClick={() => setOpen((current) => (current === anchor.id ? null : anchor.id))}
            style={{
              position: 'absolute',
              left: `${anchor.cardX}%`,
              top: `${anchor.cardY}%`,
              width: 'min(280px, 36%)',
              textAlign: 'left',
              cursor: 'pointer',
              color: '#e9fff8',
              background: on ? 'rgba(6, 18, 16, 0.82)' : 'rgba(6, 10, 12, 0.55)',
              border: `1px solid ${on ? 'rgba(160, 255, 220, 0.85)' : 'rgba(180, 255, 230, 0.2)'}`,
              borderRadius: 14,
              padding: on ? '12px 14px' : '8px 12px',
              backdropFilter: 'blur(10px)',
              zIndex: 2,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, font: '600 12px Outfit, system-ui, sans-serif' }}>
              <span>{anchor.label}</span>
              <span style={{ color: '#9dffe0' }}>{anchor.value}</span>
            </div>
            {on ? <p style={{ margin: '8px 0 0', font: '400 12px Outfit, system-ui, sans-serif', lineHeight: 1.45, color: 'rgba(232,255,248,0.8)' }}>{anchor.copy}</p> : null}
          </button>
        )
      })}
    </div>
  )
}

export const bionicTelemetry: EffectDefinition = {
  id: 'bionic-telemetry',
  name: 'Bionic Telemetry',
  summary: 'Tilt the chassis and open servo, haptic, carbon, and latency readouts on animated leader lines.',
  drivers: ['pointer', 'hover'],
  componentName: 'BionicTelemetry',
  Component: BionicTelemetry,
}
