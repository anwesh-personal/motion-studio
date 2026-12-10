import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Proximity variable typography: each letter dynamically swells in weight, width, and glow near the pointer. */
export function VariableFont({
  text = 'SCULPTED',
  src = effectArt('variable-font'),
  className,
}: {
  text?: string
  src?: string
  className?: string
}) {
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([])
  const pointer = useRef({ x: 0.5, active: false })

  useAnimationFrame((time) => {
    const n = lettersRef.current.length || 1
    const focus = pointer.current.active ? pointer.current.x : 0.5 + Math.sin(time / 900) * 0.44
    lettersRef.current.forEach((node, idx) => {
      if (!node) return
      const u = idx / Math.max(1, n - 1)
      const prox = Math.max(0, 1 - Math.abs(u - focus) * 2.8)
      const weight = Math.round(250 + prox * 650)
      const scaleX = 0.86 + prox * 0.34
      const scaleY = 0.94 + prox * 0.18
      node.style.fontWeight = `${weight}`
      node.style.transform = `scale(${scaleX.toFixed(3)}, ${scaleY.toFixed(3)})`
      node.style.color = prox > 0.55 ? '#e7ff6a' : '#f4f1ea'
      node.style.textShadow = prox > 0.4 ? `0 0 ${Math.round(prox * 28)}px rgba(231, 255, 106, 0.5)` : 'none'
    })
  })

  return (
    <div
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
        background: '#08090d',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.32) contrast(1.15)',
        }}
      />
      <div
        aria-label={text}
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          gap: '0.06em',
          fontFamily: 'Outfit, system-ui, sans-serif',
          fontSize: 'clamp(52px, 10vw, 128px)',
          letterSpacing: '0.02em',
        }}
      >
        {text.split('').map((ch, i) => (
          <span
            key={i}
            ref={(el) => {
              lettersRef.current[i] = el
            }}
            style={{ display: 'inline-block', transformOrigin: 'center bottom', willChange: 'transform' }}
          >
            {ch}
          </span>
        ))}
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
        Move across letters to sculpt weight
      </div>
    </div>
  )
}

export const variableFont: EffectDefinition = {
  id: 'variable-font',
  name: 'Variable font',
  summary: 'Individual letters smoothly swell in weight, stretch, and glow as a wave or your pointer passes across them.',
  drivers: ['time', 'pointer'],
  componentName: 'VariableFont',
  Component: VariableFont,
}
