import { useRef, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

const chambers = [
  { name: 'Atrium', sub: 'Chamber 01 · Entry', filter: 'contrast(1.05) saturate(1.1)', scale: 1, pos: '50% 50%' },
  { name: 'Gallery', sub: 'Chamber 02 · Vault', filter: 'hue-rotate(-24deg) contrast(1.14) saturate(1.25)', scale: 1.18, pos: '42% 48%' },
  { name: 'Sanctum', sub: 'Chamber 03 · Deep', filter: 'hue-rotate(28deg) contrast(1.18) brightness(0.92)', scale: 1.35, pos: '58% 45%' },
  { name: 'Observatory', sub: 'Chamber 04 · Apex', filter: 'saturate(0.35) contrast(1.3) brightness(1.06)', scale: 1.1, pos: '50% 35%' },
]

/** Click or scroll to fly through nested architectural portals into the next depth chamber. */
export function WalkThroughZoom({ src = effectArt('walk-through-zoom'), className }: { src?: string; className?: string }) {
  const [index, setIndex] = useState(0)
  const [flying, setFlying] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const smooth = useRef({ x: 0, y: 0 })

  useAnimationFrame(() => {
    smooth.current.x += (pointer.current.x - smooth.current.x) * 0.1
    smooth.current.y += (pointer.current.y - smooth.current.y) * 0.1
    if (stageRef.current) {
      stageRef.current.style.transform = `rotateX(${(-smooth.current.y * 8).toFixed(2)}deg) rotateY(${(smooth.current.x * 10).toFixed(2)}deg)`
    }
  })

  function stepThrough() {
    if (flying) return
    setFlying(true)
    window.setTimeout(() => {
      setIndex((v) => (v + 1) % chambers.length)
      setFlying(false)
    }, 640)
  }

  const current = chambers[index]
  const next = chambers[(index + 1) % chambers.length]
  const far = chambers[(index + 2) % chambers.length]

  return (
    <div
      className={className}
      onClick={stepThrough}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        pointer.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        }
      }}
      onPointerLeave={() => {
        pointer.current = { x: 0, y: 0 }
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: '#06070a',
        perspective: 1100,
        cursor: 'pointer',
        userSelect: 'none',
      }}
    >
      <div
        ref={stageRef}
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Deepest upcoming chamber */}
        <div
          style={{
            position: 'absolute',
            inset: '26% 30%',
            borderRadius: 16,
            overflow: 'hidden',
            border: '1px solid rgba(244,241,234,0.2)',
            background: `${far.pos} / cover no-repeat url(${src})`,
            filter: `${far.filter} brightness(0.55)`,
            transform: flying ? 'scale(1.55)' : 'scale(0.85)',
            opacity: flying ? 0.9 : 0.45,
            transition: flying ? 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 640ms ease' : 'none',
          }}
        />

        {/* Next chamber waiting inside the doorway */}
        <div
          style={{
            position: 'absolute',
            inset: flying ? 0 : '18% 22%',
            borderRadius: flying ? 0 : 18,
            overflow: 'hidden',
            border: flying ? '0px solid transparent' : '2px solid rgba(231, 255, 106, 0.55)',
            boxShadow: '0 24px 80px rgba(0, 0, 0, 0.75), inset 0 0 60px rgba(0,0,0,0.5)',
            transition: flying ? 'inset 640ms cubic-bezier(0.22, 1, 0.36, 1), border-radius 640ms ease' : 'none',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `${next.pos} / cover no-repeat url(${src})`,
              filter: next.filter,
              transform: `scale(${flying ? 1.02 : next.scale})`,
              transition: flying ? 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.08), rgba(0,0,0,0.62))',
              display: 'grid',
              placeItems: 'center',
            }}
          >
            <div style={{ textAlign: 'center', color: '#f4f1ea', padding: 16 }}>
              <div style={{ font: '500 11px Outfit, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#e7ff6a' }}>
                {next.sub}
              </div>
              <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(28px, 4.5vw, 52px)', lineHeight: 1.05, marginTop: 4 }}>
                {next.name}
              </div>
            </div>
          </div>
        </div>

        {/* Current outer archway that rushes past the camera when walking through */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            transform: flying ? 'scale(3.4)' : 'scale(1)',
            opacity: flying ? 0 : 1,
            transition: flying ? 'transform 640ms cubic-bezier(0.4, 0, 0.2, 1), opacity 520ms ease' : 'none',
          }}
        >
          {/* Four frame walls with a true see-through portal cutout via clipPath evenodd */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: `${current.pos} / cover no-repeat url(${src})`,
              filter: `${current.filter} brightness(0.75)`,
              clipPath:
                'polygon(evenodd, 0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 22% 18%, 22% 82%, 78% 82%, 78% 18%, 22% 18%)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: '18% 22%',
              borderRadius: 16,
              boxShadow: '0 0 0 2px rgba(244,241,234,0.22), 0 0 80px rgba(0,0,0,0.85)',
            }}
          />
        </div>
      </div>

      {/* HUD */}
      <div
        style={{
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: 16,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          pointerEvents: 'none',
          zIndex: 5,
        }}
      >
        <span
          style={{
            background: 'rgba(8, 10, 14, 0.7)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(244,241,234,0.16)',
            borderRadius: 999,
            padding: '7px 14px',
            color: '#f4f1ea',
            font: '500 11px Outfit, system-ui, sans-serif',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
          }}
        >
          {current.name} → Click to walk through
        </span>
        <span
          style={{
            background: 'rgba(8, 10, 14, 0.7)',
            border: '1px solid rgba(231,255,106,0.35)',
            borderRadius: 999,
            padding: '6px 12px',
            color: '#e7ff6a',
            font: '600 11px ui-monospace, monospace',
          }}
        >
          0{index + 1} / 0{chambers.length}
        </span>
      </div>
    </div>
  )
}

export const walkThroughZoom: EffectDefinition = {
  id: 'walk-through-zoom',
  name: 'Walk-through zoom',
  summary: 'Click anywhere to fly the camera through the portal archway into the next depth chamber.',
  drivers: ['pointer'],
  componentName: 'WalkThroughZoom',
  Component: WalkThroughZoom,
}
