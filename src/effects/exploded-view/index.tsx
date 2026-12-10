import type { ReactNode } from 'react'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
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

function defaultLayers(src: string): ExplodedLayer[] {
  return [
    {
      id: 'shadow',
      label: '01 · Base Plane',
      labelSide: 'left',
      rest: { x: 0, y: 0, z: -20 },
      explode: { x: -46, y: 84, z: -130 },
      node: (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 18,
            background: `center / cover no-repeat url(${src})`,
            filter: 'brightness(0.35) saturate(0.5) blur(3px)',
            border: '1px solid rgba(244,241,234,0.16)',
            boxShadow: '0 24px 50px rgba(0,0,0,0.65)',
          }}
        />
      ),
    },
    {
      id: 'plate',
      label: '02 · Backplate',
      labelSide: 'right',
      rest: { x: 0, y: 0, z: 0 },
      explode: { x: 42, y: 34, z: -40 },
      node: (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: 18,
            background: `center / cover no-repeat url(${src})`,
            filter: 'brightness(0.75) contrast(1.05)',
            border: '1px solid rgba(244,241,234,0.22)',
          }}
        />
      ),
    },
    {
      id: 'core',
      label: '03 · Optical Core',
      labelSide: 'left',
      rest: { x: 0, y: 0, z: 10 },
      explode: { x: -24, y: -14, z: 45 },
      node: (
        <div
          style={{
            position: 'absolute',
            inset: '12% 14%',
            borderRadius: 14,
            background: `center / 138% no-repeat url(${src})`,
            boxShadow: '0 18px 40px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.28)',
          }}
        />
      ),
    },
    {
      id: 'wireframe',
      label: '04 · Telemetry Grid',
      labelSide: 'right',
      rest: { x: 0, y: 0, z: 20 },
      explode: { x: 54, y: -56, z: 115 },
      node: (
        <div
          style={{
            position: 'absolute',
            inset: '8%',
            borderRadius: 14,
            border: '1px dashed rgba(231, 255, 106, 0.7)',
            backgroundImage:
              'linear-gradient(rgba(231,255,106,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(231,255,106,0.12) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      ),
    },
    {
      id: 'glass',
      label: '05 · Specular Lens',
      labelSide: 'left',
      rest: { x: 0, y: 0, z: 30 },
      explode: { x: -18, y: -96, z: 185 },
      node: (
        <div
          style={{
            position: 'absolute',
            inset: '20% 24%',
            borderRadius: '50%',
            background: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.34), rgba(231,255,106,0.08) 55%, rgba(255,255,255,0.02))',
            border: '1px solid rgba(255,255,255,0.42)',
            backdropFilter: 'blur(3px)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.35)',
          }}
        />
      ),
    },
  ]
}

function mix(rest: number, explode: number, amount: number) {
  return rest + (explode - rest) * amount
}

function Scene({ layers, progress, src }: { layers: ExplodedLayer[]; progress: number; src: string }) {
  const amount = riseAndSnap(progress)
  const frameRef = useRef<HTMLDivElement>(null)
  const tiltRef = useRef<HTMLDivElement>(null)
  const aim = useRef({ x: 0.25, y: -0.15 })
  const tilt = useRef({ x: 0.25, y: -0.15 })
  const size = useElementSize(frameRef)
  const fit = size.width > 0 ? Math.min(1, Math.max(0.45, (size.width - 40) / 720)) : 1

  useAnimationFrame(() => {
    tilt.current.x += (aim.current.x - tilt.current.x) * 0.12
    tilt.current.y += (aim.current.y - tilt.current.y) * 0.12
    if (tiltRef.current) {
      tiltRef.current.style.transform = `rotateX(${(-tilt.current.y * 24 + 18 * amount).toFixed(2)}deg) rotateY(${(tilt.current.x * 26 - 24 * amount).toFixed(2)}deg)`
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
        aim.current = { x: 0.22, y: -0.12 }
      }}
      style={{ position: 'relative', width: '100%', height: '100%', background: '#07080c', color: '#f4f1ea', overflow: 'hidden' }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-15%',
          background: `center / cover no-repeat url(${src})`,
          filter: 'blur(48px) brightness(0.22) saturate(1.2)',
        }}
      />
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', perspective: 1100 }}>
        <div
          ref={tiltRef}
          style={{
            position: 'relative',
            width: Math.round(320 * fit),
            height: Math.round(220 * fit),
            transformStyle: 'preserve-3d',
          }}
        >
          {layers.map((layer) => {
            const x = mix(layer.rest.x, layer.explode.x, amount) * fit
            const y = mix(layer.rest.y, layer.explode.y, amount) * fit
            const z = mix(layer.rest.z, layer.explode.z, amount) * fit
            const side = layer.labelSide ?? 'right'
            return (
              <div
                key={layer.id}
                style={{
                  position: 'absolute',
                  inset: 0,
                  transform: `translate3d(${x}px, ${y}px, ${z}px)`,
                  transformStyle: 'preserve-3d',
                }}
              >
                {layer.node}
                <span
                  style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    opacity: Math.min(1, amount * 1.4),
                    font: '600 10px ui-monospace, SFMono-Regular, Menlo, monospace',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    whiteSpace: 'nowrap',
                    color: '#e7ff6a',
                    background: 'rgba(8, 10, 14, 0.78)',
                    border: '1px solid rgba(231, 255, 106, 0.3)',
                    borderRadius: 999,
                    padding: '4px 10px',
                    ...(side === 'left' ? { right: 'calc(100% + 18px)' } : { left: 'calc(100% + 18px)' }),
                  }}
                >
                  {layer.label}
                </span>
              </div>
            )
          })}
        </div>
      </div>
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll to explode · Move to orbit</EffectHint>
    </div>
  )
}

/** Scroll to explode an artwork into 5 labelled 3D optical layers, then reassemble cleanly. */
export function ExplodedView({
  src = effectArt('exploded-view'),
  layers,
  progress,
  className,
}: {
  src?: string
  layers?: ExplodedLayer[]
  progress?: number
  className?: string
}) {
  const activeLayers = layers ?? defaultLayers(src)
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <Scene layers={activeLayers} progress={progress} src={src} />
      </div>
    )
  }
  return (
    <ScrollScene className={className}>
      {(value) => <Scene layers={activeLayers} progress={value} src={src} />}
    </ScrollScene>
  )
}

export const explodedView: EffectDefinition = {
  id: 'exploded-view',
  name: 'Exploded view',
  summary: 'Scroll to separate the artwork into 5 labelled 3D optical plates that orbit with the pointer.',
  drivers: ['scroll'],
  componentName: 'ExplodedView',
  Component: ExplodedView,
}
