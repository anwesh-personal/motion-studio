import { useRef, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Oversized kinetic outline type bends in 3D behind a floating framed hero photograph. */
export function BackgroundText({
  text = 'KINETIC',
  src = effectArt('background-text'),
  children,
  className,
}: {
  text?: string
  src?: string
  children?: ReactNode
  className?: string
}) {
  const typeRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0, active: false })
  const smooth = useRef({ x: 0, y: 0 })

  useAnimationFrame((time) => {
    if (!aim.current.active) {
      aim.current.x = Math.cos(time / 1500) * 0.24
      aim.current.y = Math.sin(time / 1200) * 0.16
    }
    smooth.current.x += (aim.current.x - smooth.current.x) * 0.12
    smooth.current.y += (aim.current.y - smooth.current.y) * 0.12
    const x = smooth.current.x
    const y = smooth.current.y
    if (typeRef.current) {
      typeRef.current.style.transform = `translate3d(${(-x * 46).toFixed(1)}px, ${(-y * 30).toFixed(1)}px, -80px) rotateX(${(-y * 20).toFixed(1)}deg) rotateY(${(x * 24).toFixed(1)}deg)`
    }
    if (cardRef.current) {
      cardRef.current.style.transform = `translate3d(${(x * 34).toFixed(1)}px, ${(y * 24).toFixed(1)}px, 40px) rotateX(${(y * 12).toFixed(1)}deg) rotateY(${(-x * 14).toFixed(1)}deg)`
    }
  })

  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        aim.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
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
        background: 'radial-gradient(circle at 50% 45%, #161b28, #07080c 75%)',
        perspective: 1000,
        display: 'grid',
        placeItems: 'center',
      }}
    >
      {/* Massive kinetic outline typography plane behind */}
      <div
        ref={typeRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-12%',
          display: 'grid',
          alignContent: 'center',
          justifyItems: 'center',
          gap: 6,
          pointerEvents: 'none',
          userSelect: 'none',
        }}
      >
        {[0, 1, 2, 3].map((row) => (
          <div
            key={row}
            style={{
              fontFamily: 'Fraunces, Georgia, serif',
              fontSize: 'clamp(72px, 13vw, 152px)',
              lineHeight: 0.82,
              letterSpacing: '-0.05em',
              color: row === 1 ? 'rgba(231, 255, 106, 0.14)' : 'transparent',
              WebkitTextStroke: row === 1 ? '1.5px rgba(231, 255, 106, 0.65)' : '1px rgba(244, 241, 234, 0.28)',
              whiteSpace: 'nowrap',
            }}
          >
            {text} · {text}
          </div>
        ))}
      </div>

      {/* Floating framed foreground hero artwork */}
      <div
        ref={cardRef}
        style={{
          position: 'relative',
          zIndex: 2,
          width: 'min(74vw, 310px)',
          height: 360,
          borderRadius: 20,
          overflow: 'hidden',
          background: `center / cover no-repeat url(${src})`,
          border: '1px solid rgba(255,255,255,0.24)',
          boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(231,255,106,0.18)',
          display: 'flex',
          alignItems: 'flex-end',
          padding: 18,
        }}
      >
        {children ?? (
          <span
            style={{
              background: 'rgba(8, 10, 14, 0.72)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.16)',
              borderRadius: 999,
              padding: '6px 12px',
              color: '#f4f1ea',
              font: '500 11px Outfit, sans-serif',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            Foreground Subject
          </span>
        )}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.7)',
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
        Move for opposing 3D depth
      </div>
    </div>
  )
}

export const backgroundText: EffectDefinition = {
  id: 'background-text',
  name: 'Background text',
  summary: 'Oversized outline display type bends behind a floating hero plate in opposing 3D parallax.',
  drivers: ['pointer'],
  componentName: 'BackgroundText',
  Component: BackgroundText,
}
