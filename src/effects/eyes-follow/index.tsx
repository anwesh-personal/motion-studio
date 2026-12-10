import { useEffect, useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Expressive glass-shaded irises with natural blinking and catchlights smoothly track your pointer. */
export function EyesFollow({ src = effectArt('eyes-follow'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const leftIris = useRef<HTMLDivElement>(null)
  const rightIris = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0, active: false })
  const smooth = useRef({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)

  useEffect(() => {
    let timer = 0
    const schedule = () => {
      timer = window.setTimeout(() => {
        setBlink(true)
        window.setTimeout(() => {
          setBlink(false)
          schedule()
        }, 150)
      }, 2800 + Math.random() * 2600)
    }
    schedule()
    return () => window.clearTimeout(timer)
  }, [])

  useAnimationFrame((time) => {
    const host = hostRef.current
    if (!host) return
    const rect = host.getBoundingClientRect()
    const targetX = pointer.current.active ? pointer.current.x : rect.left + rect.width * (0.5 + Math.cos(time / 1200) * 0.25)
    const targetY = pointer.current.active ? pointer.current.y : rect.top + rect.height * (0.5 + Math.sin(time / 950) * 0.16)
    smooth.current.x += (targetX - smooth.current.x) * 0.18
    smooth.current.y += (targetY - smooth.current.y) * 0.18

    ;[leftIris, rightIris].forEach((ref) => {
      const el = ref.current
      if (!el || !el.parentElement) return
      const er = el.parentElement.getBoundingClientRect()
      const dx = smooth.current.x - (er.left + er.width / 2)
      const dy = smooth.current.y - (er.top + er.height / 2)
      const dist = Math.hypot(dx, dy) || 1
      const reach = Math.min(22, dist * 0.12)
      el.style.transform = `translate(${((dx / dist) * reach).toFixed(1)}px, ${((dy / dist) * reach).toFixed(1)}px)`
    })
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onClick={() => {
        setBlink(true)
        window.setTimeout(() => setBlink(false), 160)
      }}
      onPointerMove={(event) => {
        pointer.current = { x: event.clientX, y: event.clientY, active: true }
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
        cursor: 'pointer',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
          filter: 'brightness(0.42) saturate(1.1)',
        }}
      />

      <div
        style={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          gap: 34,
          padding: '34px 44px',
          borderRadius: 999,
          background: 'rgba(10, 12, 18, 0.56)',
          backdropFilter: 'blur(18px)',
          border: '1px solid rgba(255,255,255,0.16)',
          boxShadow: '0 28px 70px rgba(0, 0, 0, 0.7)',
        }}
      >
        {[leftIris, rightIris].map((ref, idx) => (
          <div
            key={idx}
            style={{
              position: 'relative',
              width: 112,
              height: 112,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 38% 32%, #ffffff 0%, #eae5dc 68%, #b9b1a5 100%)',
              boxShadow: 'inset 0 6px 16px rgba(0,0,0,0.35), 0 8px 20px rgba(0,0,0,0.5)',
              display: 'grid',
              placeItems: 'center',
              overflow: 'hidden',
              transform: blink ? 'scaleY(0.06)' : 'scaleY(1)',
              transition: 'transform 110ms ease',
            }}
          >
            {/* Detailed colored iris + dark pupil + specular catchlight */}
            <div
              ref={ref}
              style={{
                position: 'relative',
                width: 54,
                height: 54,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 50% 50%, #090b0f 0 36%, #3f6d4f 38%, #1d3528 76%, #0c1410 100%)',
                boxShadow: '0 0 0 2px rgba(231,255,106,0.35), 0 4px 10px rgba(0,0,0,0.45)',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 9,
                  left: 11,
                  width: 11,
                  height: 11,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.92)',
                }}
              />
              <span
                style={{
                  position: 'absolute',
                  bottom: 11,
                  right: 13,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: 'rgba(255,255,255,0.55)',
                }}
              />
            </div>
          </div>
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
        Move to lead gaze · Click to blink
      </div>
    </div>
  )
}

export const eyesFollow: EffectDefinition = {
  id: 'eyes-follow',
  name: 'Eyes that follow',
  summary: 'Shaded irises with natural blinking and specular catchlights smoothly track your pointer.',
  drivers: ['pointer'],
  componentName: 'EyesFollow',
  Component: EyesFollow,
}
