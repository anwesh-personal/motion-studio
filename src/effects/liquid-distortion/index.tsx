import { useEffect, useId, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { paintRidge } from '../../lib/artwork'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { EffectHint, PictureStatus, ScrollScene, riseAndSnap, useElementSize } from '../../lib/scroll'

function LiquidFrame({
  progress,
  src,
  paint,
}: {
  progress: number
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)
  const rawId = useId().replace(/:/g, '')
  const filterId = `liquid-${rawId}`
  const amount = riseAndSnap(progress)
  const scale = amount * 78
  const frequency = 0.006 + amount * 0.02

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2 || size.height < 2) return
    if (src && loaded.status !== 'ready') return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(size.width * dpr)
    const h = Math.round(size.height * dpr)
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (loaded.image) {
      ctx.drawImage(loaded.image, 0, 0, w, h)
      return
    }
    ;(paint ?? ((context, width, height) => paintRidge(context, width, height, 1, 'color')))(ctx, w, h)
  }, [loaded.image, loaded.status, paint, size.height, size.width, src])

  return (
    <div ref={hostRef} style={{ position: 'relative', width: '100%', height: '100%', background: '#12110f', overflow: 'hidden' }}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency={`${frequency} ${frequency * 1.35}`} numOctaves="2" seed="4" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale={scale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      {src && loaded.status !== 'ready' ? (
        <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} />
      ) : (
        <div style={{ width: '100%', height: '100%', filter: scale > 0.4 ? `url(#${filterId})` : 'none' }}>
          <canvas ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }} />
          <div
            style={{
              position: 'absolute',
              left: 28,
              bottom: 56,
              color: '#f4f1ea',
              fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
              fontSize: 'clamp(42px, 7vw, 92px)',
              letterSpacing: '-0.04em',
              lineHeight: 0.9,
              textShadow: '0 10px 30px rgba(0,0,0,0.35)',
            }}
          >
            Melt
            <br />
            then settle
          </div>
        </div>
      )}
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll</EffectHint>
    </div>
  )
}

/** Scroll-driven liquid warp that settles sharp again at the end of the track. */
export function LiquidDistortion({
  src = effectArt('liquid-distortion'),
  paint,
  progress,
  className,
}: {
  src?: string
  paint?: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
  progress?: number
  className?: string
}) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <LiquidFrame progress={progress} src={src} paint={paint} />
      </div>
    )
  }
  return (
    <ScrollScene className={className}>
      {(value) => <LiquidFrame progress={value} src={src} paint={paint} />}
    </ScrollScene>
  )
}

export const liquidDistortion: EffectDefinition = {
  id: 'liquid-distortion',
  name: 'Liquid distortion',
  summary: 'Scroll, and the picture ripples and melts, then settles sharp.',
  drivers: ['scroll'],
  componentName: 'LiquidDistortion',
  Component: LiquidDistortion,
}
