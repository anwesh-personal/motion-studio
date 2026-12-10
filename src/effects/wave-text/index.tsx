import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Each glyph rides an ambient liquid sine wave and surges upward wherever the pointer sweeps across. */
export function WaveText({
  text = 'Wave through the line',
  src = effectArt('wave-text'),
  className,
}: {
  text?: string
  src?: string
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, active: false })
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([])

  useAnimationFrame((time) => {
    const chars = lettersRef.current
    const n = chars.length || 1
    chars.forEach((node, idx) => {
      if (!node) return
      const u = idx / Math.max(1, n - 1)
      const ambient = Math.sin(time / 340 - idx * 0.42) * 14
      const dist = pointer.current.active ? Math.abs(u - pointer.current.x) : 1
      const boost = pointer.current.active ? Math.max(0, 1 - dist * 4.2) : 0
      const lift = ambient - boost * 36
      const rot = Math.cos(time / 340 - idx * 0.42) * 5 + boost * (u < pointer.current.x ? -10 : 10)
      const scale = 1 + boost * 0.28
      node.style.transform = `translateY(${lift.toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${scale.toFixed(3)})`
      node.style.color = boost > 0.28 ? '#e7ff6a' : '#f4f1ea'
    })
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = { x: (event.clientX - rect.left) / rect.width, active: true }
      }}
      onPointerLeave={() => {
        pointer.current.active = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: '#07090d',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.38) contrast(1.12)',
        }}
      />
      <p
        style={{
          position: 'relative',
          zIndex: 1,
          margin: 0,
          padding: '0 24px',
          textAlign: 'center',
          fontFamily: 'Fraunces, Georgia, serif',
          fontSize: 'clamp(36px, 6.5vw, 76px)',
          letterSpacing: '-0.02em',
          textShadow: '0 14px 36px rgba(0,0,0,0.75)',
        }}
        aria-label={text}
      >
        {text.split('').map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(el) => {
              lettersRef.current[index] = el
            }}
            style={{
              display: 'inline-block',
              whiteSpace: 'pre',
              transition: 'color 140ms ease',
              willChange: 'transform',
            }}
          >
            {char}
          </span>
        ))}
      </p>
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
        Sweep pointer to surge letters
      </div>
    </div>
  )
}

export const waveText: EffectDefinition = {
  id: 'wave-text',
  name: 'Wave text',
  summary: 'Letters flow along an ambient sine wave and surge upward with elastic energy as the pointer sweeps across.',
  drivers: ['time', 'pointer'],
  componentName: 'WaveText',
  Component: WaveText,
}
