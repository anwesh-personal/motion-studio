import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Concentric counter-rotating rings of masked photographic medallions expand and twist with pointer proximity. */
export function Repeater({
  src = effectArt('repeater'),
  count = 12,
  className,
}: {
  src?: string
  count?: number
  className?: string
}) {
  const outerRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ spread: 0 })
  const smooth = useRef(0)

  useAnimationFrame((time) => {
    smooth.current += (pointer.current.spread - smooth.current) * 0.1
    const deg = (time * 0.018) % 360
    const s = 1 + smooth.current * 0.28
    if (outerRef.current) {
      outerRef.current.style.transform = `rotate(${deg.toFixed(2)}deg) scale(${s.toFixed(3)})`
    }
    if (innerRef.current) {
      innerRef.current.style.transform = `rotate(${(-deg * 1.45).toFixed(2)}deg) scale(${(1 + smooth.current * 0.16).toFixed(3)})`
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const d = Math.hypot((event.clientX - rect.left) / rect.width - 0.5, (event.clientY - rect.top) / rect.height - 0.5)
        pointer.current.spread = Math.max(0, 1 - d * 2.2)
      }}
      onPointerLeave={() => {
        pointer.current.spread = 0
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
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(46px) brightness(0.22) saturate(1.3)',
        }}
      />

      {/* Outer ring of 12 masked art medallions */}
      <div ref={outerRef} style={{ position: 'absolute', width: 360, height: 360 }}>
        {Array.from({ length: count }, (_, idx) => {
          const angle = (idx / count) * Math.PI * 2
          const x = 180 + Math.cos(angle) * 144 - 24
          const y = 180 + Math.sin(angle) * 144 - 36
          return (
            <span
              key={idx}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 48,
                height: 72,
                borderRadius: 24,
                background: `${(idx * 17) % 100}% center / cover no-repeat url(${src})`,
                border: idx % 2 === 0 ? '1px solid rgba(231, 255, 106, 0.55)' : '1px solid rgba(255,255,255,0.22)',
                boxShadow: '0 10px 24px rgba(0,0,0,0.6)',
                transform: `rotate(${(angle * 180) / Math.PI + 90}deg)`,
              }}
            />
          )
        })}
      </div>

      {/* Counter-rotating inner ring */}
      <div ref={innerRef} style={{ position: 'absolute', width: 190, height: 190 }}>
        {Array.from({ length: 8 }, (_, idx) => {
          const angle = (idx / 8) * Math.PI * 2
          const x = 95 + Math.cos(angle) * 72 - 16
          const y = 95 + Math.sin(angle) * 72 - 22
          return (
            <span
              key={idx}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 32,
                height: 44,
                borderRadius: 16,
                background: `center / cover no-repeat url(${src})`,
                filter: 'hue-rotate(30deg) saturate(1.3)',
                border: '1px solid rgba(255,255,255,0.32)',
                transform: `rotate(${(angle * 180) / Math.PI + 90}deg)`,
              }}
            />
          )
        })}
      </div>

      {/* Center core lens */}
      <div
        style={{
          position: 'relative',
          width: 68,
          height: 68,
          borderRadius: '50%',
          background: `center / cover no-repeat url(${src})`,
          border: '2px solid #e7ff6a',
          boxShadow: '0 0 36px rgba(231, 255, 106, 0.35)',
        }}
      />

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
        Hover center to bloom rings
      </div>
    </div>
  )
}

export const repeater: EffectDefinition = {
  id: 'repeater',
  name: 'Repeater',
  summary: 'Concentric counter-rotating rings of photographic medallions bloom outward as your pointer nears the core.',
  drivers: ['time', 'pointer'],
  componentName: 'Repeater',
  Component: Repeater,
}
