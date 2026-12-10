import { effectArt } from '../../lib/photos'
import type { CSSProperties, ReactNode } from 'react'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { EffectHint, ScrollScene, riseAndSnap, useAnimationFrame, useElementSize } from '../../lib/scroll'

type Vec3 = { x: number; y: number; z: number }

export type ExplodedLayer = {
  id: string
  label: string
  rest: Vec3
  explode: Vec3
  labelSide?: 'left' | 'right'
  node: ReactNode
}

const piece = (style: CSSProperties): CSSProperties => ({
  position: 'absolute',
  left: '50%',
  top: '50%',
  ...style,
})

const dish: ExplodedLayer[] = [
  {
    id: 'plate',
    label: 'Plate',
    labelSide: 'left',
    rest: { x: 0, y: 24, z: 0 },
    explode: { x: 0, y: 86, z: -90 },
    node: (
      <div
        style={piece({
          width: 240,
          height: 240,
          marginLeft: -120,
          marginTop: -120,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #fbf8f3, #d5cec2 72%, #b7afa3)',
          boxShadow: 'inset 0 0 0 12px #ece7df, 0 18px 28px rgba(0,0,0,0.28)',
        })}
      />
    ),
  },
  {
    id: 'base',
    label: 'Base',
    labelSide: 'right',
    rest: { x: 0, y: 8, z: 10 },
    explode: { x: 150, y: 24, z: 20 },
    node: (
      <div
        style={piece({
          width: 148,
          height: 148,
          marginLeft: -74,
          marginTop: -74,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 40% 40%, #f6f1e4, #e4d3b0)',
        })}
      />
    ),
  },
  {
    id: 'greens',
    label: 'Greens',
    labelSide: 'left',
    rest: { x: 16, y: -8, z: 20 },
    explode: { x: -160, y: -10, z: 50 },
    node: (
      <div style={piece({ width: 120, height: 70, marginLeft: -60, marginTop: -35 })}>
        <span style={{ position: 'absolute', width: 54, height: 36, borderRadius: '50%', background: '#3f6b45', left: 0, top: 10 }} />
        <span style={{ position: 'absolute', width: 48, height: 32, borderRadius: '50%', background: '#2f5136', left: 36, top: 0 }} />
        <span style={{ position: 'absolute', width: 40, height: 28, borderRadius: '50%', background: '#6e8f55', left: 62, top: 28 }} />
      </div>
    ),
  },
  {
    id: 'protein',
    label: 'Protein',
    labelSide: 'right',
    rest: { x: -8, y: -6, z: 30 },
    explode: { x: 120, y: -78, z: 80 },
    node: (
      <div
        style={piece({
          width: 96,
          height: 64,
          marginLeft: -48,
          marginTop: -32,
          borderRadius: 18,
          background: 'linear-gradient(160deg, #a85a4c, #6e322c)',
        })}
      />
    ),
  },
  {
    id: 'sauce',
    label: 'Sauce',
    labelSide: 'left',
    rest: { x: 28, y: 4, z: 36 },
    explode: { x: -130, y: -88, z: 110 },
    node: (
      <div
        style={piece({
          width: 42,
          height: 42,
          marginLeft: -21,
          marginTop: -21,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 35%, #eaff8a, #b6d64a)',
        })}
      />
    ),
  },
  {
    id: 'garnish',
    label: 'Garnish',
    labelSide: 'right',
    rest: { x: -6, y: -22, z: 44 },
    explode: { x: 20, y: -140, z: 150 },
    node: (
      <div style={piece({ width: 28, height: 28, marginLeft: -14, marginTop: -14 })}>
        <span style={{ position: 'absolute', width: 8, height: 8, borderRadius: '50%', background: '#1a1814', left: 0, top: 8 }} />
        <span style={{ position: 'absolute', width: 7, height: 7, borderRadius: '50%', background: '#1a1814', left: 12, top: 0 }} />
        <span style={{ position: 'absolute', width: 6, height: 6, borderRadius: '50%', background: '#3a342c', left: 16, top: 14 }} />
      </div>
    ),
  },
]

function mix(rest: number, explode: number, amount: number) {
  return rest + (explode - rest) * amount
}

function Scene({ layers, progress }: { layers: ExplodedLayer[]; progress: number }) {
  const amount = riseAndSnap(progress)
  const frameRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0, y: 0 })
  const tilt = useRef({ x: 0, y: 0 })
  const size = useElementSize(frameRef)
  const fit = size.width > 0 ? Math.min(1, Math.max(0.42, (size.width - 36) / 680)) : 1
  useAnimationFrame(() => {
    tilt.current.x += (aim.current.x - tilt.current.x) * 0.14
    tilt.current.y += (aim.current.y - tilt.current.y) * 0.14
    if (tiltRef.current) {
      tiltRef.current.style.transform = `rotateX(${(-tilt.current.y * 16).toFixed(2)}deg) rotateY(${(tilt.current.x * 18).toFixed(2)}deg)`
    }
  })
  return (
    <div
      ref={frameRef}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        aim.current = {
          x: (event.clientX - rect.left) / rect.width - 0.5,
          y: (event.clientY - rect.top) / rect.height - 0.5,
        }
      }}
      onPointerLeave={() => {
        aim.current = { x: 0, y: 0 }
      }}
      style={{ position: 'relative', width: '100%', height: '100%', background: `center / cover no-repeat url(${effectArt('exploded-view')})`, color: '#f4f1ea' }}
    >
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', perspective: 900 }}>
        <div ref={tiltRef} style={{ position: 'relative', width: 280, height: 280, transformStyle: 'preserve-3d' }}>
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '62%',
              width: 180,
              height: 28,
              marginLeft: -90,
              borderRadius: '50%',
              background: 'rgba(0,0,0,0.4)',
              filter: 'blur(8px)',
              opacity: 0.75 - amount * 0.45,
            }}
          />
          {layers.map((layer) => {
            const x = mix(layer.rest.x, layer.explode.x, amount) * fit
            const y = mix(layer.rest.y, layer.explode.y, amount) * fit
            const z = mix(layer.rest.z, layer.explode.z, amount) * fit
            const side = layer.labelSide ?? 'right'
            const labelGap = 108 * fit + 16
            return (
              <div key={layer.id} style={{ position: 'absolute', inset: 0, transform: `translate3d(${x}px, ${y}px, ${z}px)`, transformStyle: 'preserve-3d' }}>
                {layer.node}
                <span
                  style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: amount,
                    font: '500 12px ui-sans-serif, system-ui, sans-serif',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    ...(side === 'left' ? { right: `calc(50% + ${labelGap}px)` } : { left: `calc(50% + ${labelGap}px)` }),
                  }}
                >
                  {layer.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll</EffectHint>
    </div>
  )
}

/** Scroll a subject apart into labelled parts, then let it reassemble. */
export function ExplodedView({
  layers = dish,
  progress,
  className,
}: {
  layers?: ExplodedLayer[]
  progress?: number
  className?: string
}) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <Scene layers={layers} progress={progress} />
      </div>
    )
  }
  return (
    <ScrollScene className={className}>
      {(value) => <Scene layers={layers} progress={value} />}
    </ScrollScene>
  )
}

export const explodedView: EffectDefinition = {
  id: 'exploded-view',
  name: 'Exploded view',
  summary: 'Scroll, and the subject breaks into labelled parts, then reassembles.',
  drivers: ['scroll'],
  componentName: 'ExplodedView',
  Component: ExplodedView,
}
