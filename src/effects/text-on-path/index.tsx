import { useId, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Luminous typography glides continuously along an undulating bezier ribbon that bends toward your pointer. */
export function TextOnPath({
  text = 'MOTION FOLLOWS THE CURVE  ·  LIGHT IN SPACE  ·  MOTION FOLLOWS THE CURVE  ·  ',
  src = effectArt('text-on-path'),
  className,
}: {
  text?: string
  src?: string
  className?: string
}) {
  const uid = useId().replace(/:/g, '')
  const pathRef = useRef<SVGPathElement>(null)
  const guideRef = useRef<SVGPathElement>(null)
  const tpRef = useRef<SVGTextPathElement>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const smooth = useRef({ x: 0.5, y: 0.5 })

  useAnimationFrame((time) => {
    if (!pointer.current.active) {
      pointer.current.y = 0.5 + Math.sin(time / 1100) * 0.25
    }
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.1
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.1

    const cy1 = 40 + smooth.current.y * 220 + Math.sin(time / 700) * 24
    const cy2 = 300 - smooth.current.y * 220 + Math.cos(time / 700) * 24
    const d = `M -40 180 C 160 ${cy1.toFixed(1)}, 340 ${cy2.toFixed(1)}, 520 ${(360 - cy1).toFixed(1)} S 760 ${cy1.toFixed(1)}, 860 180`
    if (pathRef.current) pathRef.current.setAttribute('d', d)
    if (guideRef.current) guideRef.current.setAttribute('d', d)
    if (tpRef.current) {
      const offset = -((time * 0.012) % 45)
      tpRef.current.setAttribute('startOffset', `${offset.toFixed(2)}%`)
    }
  })

  return (
    <div
      className={className}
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
        background: '#07090d',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.38) contrast(1.1)',
        }}
      />
      <svg viewBox="0 0 800 360" style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%' }} role="img" aria-label={text}>
        <defs>
          <path ref={pathRef} id={`tp-${uid}`} d="M -40 180 C 160 60, 340 300, 520 120 S 760 60, 860 180" />
        </defs>
        <path
          ref={guideRef}
          d="M -40 180 C 160 60, 340 300, 520 120 S 760 60, 860 180"
          fill="none"
          stroke="rgba(231, 255, 106, 0.35)"
          strokeWidth="1.5"
        />
        <text fill="#f4f1ea" fontSize="28" fontFamily="Fraunces, Georgia, serif" letterSpacing="3">
          <textPath ref={tpRef} href={`#tp-${uid}`}>
            {text}
            {text}
          </textPath>
        </text>
      </svg>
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
        Move vertically to flex spline
      </div>
    </div>
  )
}

export const textOnPath: EffectDefinition = {
  id: 'text-on-path',
  name: 'Text on a path',
  summary: 'Continuous display typography glides along a living spline wave that bends organically with your pointer.',
  drivers: ['time', 'pointer'],
  componentName: 'TextOnPath',
  Component: TextOnPath,
}
