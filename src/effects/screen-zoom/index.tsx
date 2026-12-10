import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

/** A tilted 3D studio display floats in dark space; click to fly straight inside the screen until it fills the frame. */
export function ScreenZoom({ src = effectArt('screen-zoom'), className }: { src?: string; className?: string }) {
  const [inside, setInside] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })

  return (
    <div
      className={className}
      onClick={() => setInside((v) => !v)}
      onPointerMove={(event) => {
        if (inside) return
        const rect = event.currentTarget.getBoundingClientRect()
        setTilt({
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        })
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 480,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        background: 'radial-gradient(circle at 50% 42%, #182032, #07080c 72%)',
        perspective: 1200,
        cursor: 'pointer',
      }}
    >
      {/* 3D Studio Display Frame */}
      <div
        style={{
          position: 'relative',
          width: inside ? '100%' : 'min(78%, 420px)',
          height: inside ? '100%' : 265,
          borderRadius: inside ? 0 : 18,
          padding: inside ? 0 : 10,
          background: inside ? 'transparent' : 'linear-gradient(145deg, #2a2f3d, #11131a)',
          boxShadow: inside
            ? 'none'
            : '0 40px 90px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255, 255, 255, 0.16), 0 0 60px rgba(231, 255, 106, 0.08)',
          transform: inside
            ? 'rotateX(0deg) rotateY(0deg) scale(1)'
            : `rotateX(${(12 - tilt.y * 18).toFixed(1)}deg) rotateY(${(-14 + tilt.x * 22).toFixed(1)}deg)`,
          transition: 'all 780ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: inside ? 0 : 10,
            overflow: 'hidden',
            background: `center / cover no-repeat url(${src})`,
            transition: 'border-radius 780ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
        >
          {/* Minimal browser/OS top dots inside the display */}
          <div
            style={{
              position: 'absolute',
              top: 12,
              left: 14,
              display: 'flex',
              gap: 6,
              opacity: inside ? 0.9 : 0.65,
              transition: 'opacity 400ms ease',
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#ff5f57' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#febc2e' }} />
            <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#28c840' }} />
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: inside
                ? 'linear-gradient(180deg, rgba(7,8,12,0.12), rgba(7,8,12,0.62))'
                : 'linear-gradient(180deg, rgba(7,8,12,0.08), rgba(7,8,12,0.52))',
              display: 'grid',
              placeItems: 'center',
              color: '#f4f1ea',
              padding: 24,
              textAlign: 'center',
            }}
          >
            <div>
              <div style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#e7ff6a' }}>
                {inside ? 'Fullscreen Viewport' : 'Display Preview'}
              </div>
              <div
                style={{
                  fontFamily: 'Fraunces, Georgia, serif',
                  fontSize: inside ? 'clamp(42px, 7vw, 76px)' : 28,
                  lineHeight: 1.02,
                  marginTop: 6,
                  transition: 'font-size 600ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              >
                {inside ? 'Inside the Screen' : 'Click to Fly In'}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 16,
          bottom: 16,
          background: 'rgba(8, 10, 14, 0.72)',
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
        {inside ? 'Click to pull back out' : 'Click screen to zoom in'}
      </div>
    </div>
  )
}

export const screenZoom: EffectDefinition = {
  id: 'screen-zoom',
  name: 'Screen zoom',
  summary: 'Click the floating 3D display to fly smoothly inside until the screen becomes the full viewport.',
  drivers: ['pointer'],
  componentName: 'ScreenZoom',
  Component: ScreenZoom,
}
