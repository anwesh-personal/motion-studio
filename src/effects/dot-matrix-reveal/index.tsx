import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { drawCover, useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { EffectHint, PictureStatus, ScrollScene, useAnimationFrame, useElementSize } from '../../lib/scroll'

function Dots({ progress, src }: { progress: number; src: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sampled = useRef<{ w: number; h: number; data: Uint8ClampedArray; canvas: HTMLCanvasElement } | null>(null)
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const progressRef = useRef(progress)
  progressRef.current = progress
  const size = useElementSize(hostRef)
  const loaded = useLoadedImage(src)

  useEffect(() => {
    const image = loaded.image
    if (!image || size.width < 2 || size.height < 2) return
    const w = 640
    const h = 400
    const source = document.createElement('canvas')
    source.width = w
    source.height = h
    const sctx = source.getContext('2d', { willReadFrequently: true })
    if (!sctx) return
    drawCover(sctx, image, w, h)
    sampled.current = { w, h, data: sctx.getImageData(0, 0, w, h).data, canvas: source }
  }, [loaded.image, size.height, size.width])

  useAnimationFrame((time) => {
    const canvas = canvasRef.current
    const sample = sampled.current
    if (!canvas || !sample) return
    const { w, h, data } = sample
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.fillStyle = '#07080d'
    ctx.fillRect(0, 0, w, h)

    const sharp = progressRef.current
    const px = pointer.current.x * w
    const py = pointer.current.y * h
    const gap = 10

    for (let y = gap / 2; y < h; y += gap) {
      for (let x = gap / 2; x < w; x += gap) {
        const i = (Math.floor(y) * w + Math.floor(x)) * 4
        const r = data[i]
        const g = data[i + 1]
        const b = data[i + 2]
        const dist = Math.hypot(x - px, y - py)
        const hoverReveal = pointer.current.active && dist < 130 ? (1 - dist / 130) * 0.9 : 0
        const mix = Math.min(1, Math.max(sharp, hoverReveal))
        const wave = Math.sin(time / 480 + x * 0.02 + y * 0.02) * (1 - mix) * 0.6
        const radius = 1.6 + mix * 3.1 + wave

        const cr = Math.round(130 + (r - 130) * mix)
        const cg = Math.round(150 + (g - 150) * mix)
        const cb = Math.round(190 + (b - 190) * mix)
        ctx.fillStyle = `rgba(${cr}, ${cg}, ${cb}, ${(0.35 + mix * 0.65).toFixed(2)})`
        ctx.beginPath()
        ctx.arc(x, y, Math.max(0.8, radius), 0, Math.PI * 2)
        ctx.fill()
      }
    }

    if (sharp > 0.72) {
      ctx.globalAlpha = (sharp - 0.72) / 0.28
      ctx.drawImage(sample.canvas, 0, 0)
      ctx.globalAlpha = 1
    }
  })

  return (
    <div
      ref={hostRef}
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
      style={{ position: 'relative', width: '100%', height: '100%', background: '#07080d' }}
    >
      <canvas ref={canvasRef} aria-label="Dot matrix reveal" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
      {loaded.status !== 'ready' ? <PictureStatus status={loaded.status === 'failed' ? 'failed' : 'loading'} /> : null}
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll to resolve · Hover to spotlight</EffectHint>
    </div>
  )
}

/** Scroll, and a breathing LED dot matrix sharpens into the full photograph; hover previews sharpness locally. */
export function DotMatrixReveal({ src = effectArt('dot-matrix-reveal'), progress, className }: { src?: string; progress?: number; className?: string }) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <Dots progress={progress} src={src} />
      </div>
    )
  }
  return <ScrollScene className={className}>{(value) => <Dots progress={value} src={src} />}</ScrollScene>
}

export const dotMatrixReveal: EffectDefinition = {
  id: 'dot-matrix-reveal',
  name: 'Dot matrix reveal',
  summary: 'A living LED dot matrix sharpens into the photograph on scroll and blooms into color beneath your pointer.',
  drivers: ['scroll', 'pointer'],
  componentName: 'DotMatrixReveal',
  Component: DotMatrixReveal,
}
