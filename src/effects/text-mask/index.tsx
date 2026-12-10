import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

const words = ['HORIZON', 'SILENCE', 'MOTION', 'PRISM']

/** Giant sculpted typography masks a live parallax-drifting artwork; move to pan inside the letters, click to cycle words. */
export function TextMask({
  text,
  src = effectArt('text-mask'),
  className,
}: {
  text?: string
  src?: string
  className?: string
}) {
  const [wordIndex, setWordIndex] = useState(0)
  const glyphRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const smooth = useRef({ x: 0.5, y: 0.5 })

  useAnimationFrame((time) => {
    if (!pointer.current.active) {
      pointer.current.x = 0.5 + Math.cos(time / 1800) * 0.25
      pointer.current.y = 0.5 + Math.sin(time / 1500) * 0.2
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.1
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.1
    if (glyphRef.current) {
      glyphRef.current.style.backgroundPosition = `${(smooth.current.x * 100).toFixed(1)}% ${(smooth.current.y * 100).toFixed(1)}%`
      const rx = (0.5 - smooth.current.y) * 14
      const ry = (smooth.current.x - 0.5) * 18
      glyphRef.current.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`
    }
  })

  const label = text ?? words[wordIndex]

  return (
    <div
      className={className}
      onClick={() => setWordIndex((v) => (v + 1) % words.length)}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width,
          y: (event.clientY - rect.top) / rect.height,
          active: true,
        }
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
        background: '#08090c',
        perspective: 900,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      {/* Dim ghost silhouette behind */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(38px) brightness(0.18) saturate(1.4)',
        }}
      />
      <div
        ref={glyphRef}
        style={{
          position: 'relative',
          fontFamily: 'Fraunces, Georgia, serif',
          fontWeight: 600,
          fontSize: 'clamp(74px, 15vw, 196px)',
          lineHeight: 0.9,
          letterSpacing: '-0.05em',
          backgroundImage: `url(${src})`,
          backgroundSize: '150% 150%',
          backgroundPosition: '50% 50%',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          color: 'transparent',
          WebkitTextStroke: '1px rgba(244, 241, 234, 0.2)',
          filter: 'drop-shadow(0 20px 50px rgba(0,0,0,0.8))',
          padding: '0 16px',
        }}
      >
        {label}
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
        Move to pan inside letters · Click to change word
      </div>
    </div>
  )
}

export const textMask: EffectDefinition = {
  id: 'text-mask',
  name: 'Text mask',
  summary: 'Oversized display typography masks a live parallax-shifting photograph inside the letterforms.',
  drivers: ['pointer', 'time'],
  componentName: 'TextMask',
  Component: TextMask,
}
