import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame } from '../../lib/scroll'

/** Move or drag from the top-right corner to peel the photograph back like heavy gloss stock. */
export function PageCurl({ src = effectArt('page-curl'), className }: { src?: string; className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const frontRef = useRef<HTMLDivElement>(null)
  const flapRef = useRef<HTMLDivElement>(null)
  const shadowRef = useRef<HTMLDivElement>(null)
  const aim = useRef(0.18)
  const smooth = useRef(0.18)
  const active = useRef(false)

  useAnimationFrame((time) => {
    if (!active.current) {
      aim.current = 0.22 + Math.sin(time / 950) * 0.08
    }
    smooth.current += (aim.current - smooth.current) * 0.14
    const cut = smooth.current * 100
    if (frontRef.current) {
      frontRef.current.style.clipPath = `polygon(0 0, ${(100 - cut).toFixed(2)}% 0, 100% ${cut.toFixed(2)}%, 100% 100%, 0 100%)`
    }
    if (flapRef.current) {
      flapRef.current.style.width = `${cut.toFixed(2)}%`
      flapRef.current.style.height = `${cut.toFixed(2)}%`
    }
    if (shadowRef.current) {
      shadowRef.current.style.width = `${(cut + 8).toFixed(2)}%`
      shadowRef.current.style.height = `${(cut + 8).toFixed(2)}%`
    }
  })

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = 1 - (event.clientX - rect.left) / rect.width
        const y = (event.clientY - rect.top) / rect.height
        aim.current = Math.min(0.86, Math.max(0.06, (x + y) * 0.56))
        active.current = true
      }}
      onPointerLeave={() => {
        active.current = false
      }}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        overflow: 'hidden',
        background: '#0b0d13',
        touchAction: 'none',
        cursor: 'grab',
      }}
    >
      {/* Hidden underside editorial dark plate */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 80% 20%, rgba(231, 255, 106, 0.16), transparent 55%), linear-gradient(135deg, #0d111a, #171d2b)',
          display: 'grid',
          placeItems: 'center',
          padding: 32,
          color: '#f4f1ea',
        }}
      >
        <div style={{ textAlign: 'right', maxWidth: 420, marginLeft: 'auto', marginBottom: 'auto' }}>
          <div style={{ font: '600 11px ui-monospace, monospace', letterSpacing: '0.18em', color: '#e7ff6a', textTransform: 'uppercase' }}>
            Verso · Hidden Plate
          </div>
          <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 'clamp(32px, 5vw, 56px)', lineHeight: 1.02, marginTop: 8 }}>
            Under the sheet
          </div>
          <p style={{ color: 'rgba(244,241,234,0.68)', font: '400 14px/1.6 Outfit, sans-serif', marginTop: 10 }}>
            Peeling the photograph reveals a contrasting dark editorial sheet with realistic crease shading.
          </p>
        </div>
      </div>

      {/* Front photographic page that curls away */}
      <div
        ref={frontRef}
        style={{
          position: 'absolute',
          inset: 0,
          background: `center / cover no-repeat url(${src})`,
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(180deg, rgba(8,10,14,0.12), rgba(8,10,14,0.55))',
          }}
        />
      </div>

      {/* Soft cast shadow along the diagonal crease */}
      <div
        ref={shadowRef}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          pointerEvents: 'none',
          background: 'linear-gradient(225deg, transparent 46%, rgba(0,0,0,0.65) 52%, transparent 64%)',
        }}
      />

      {/* Curled glossy paper underside flap */}
      <div
        ref={flapRef}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          pointerEvents: 'none',
          clipPath: 'polygon(0 0, 100% 100%, 0 100%)',
          background:
            'linear-gradient(45deg, #c9c1b2 0%, #f7f4ee 36%, #ffffff 48%, #b2a999 78%, #6d665b 100%)',
          boxShadow: '-14px 14px 36px rgba(0, 0, 0, 0.45)',
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(244,241,234,0.16)',
          borderRadius: 999,
          padding: '6px 12px',
          color: '#f4f1ea',
          font: '500 11px Outfit, sans-serif',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          pointerEvents: 'none',
        }}
      >
        Move across the corner to peel
      </div>
    </div>
  )
}

export const pageCurl: EffectDefinition = {
  id: 'page-curl',
  name: 'Page curl',
  summary: 'Move across the corner to peel the photograph back with a curved specular paper fold and crease shadow.',
  drivers: ['pointer'],
  componentName: 'PageCurl',
  Component: PageCurl,
}
