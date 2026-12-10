import { useEffect, useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { useLoadedImage } from '../../lib/image'
import { effectArt } from '../../lib/photos'
import { EffectHint, ScrollScene } from '../../lib/scroll'

function Dots({ progress, src }: { progress: number; src: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const loaded = useLoadedImage(src)
  useEffect(() => {
    const canvas = canvasRef.current
    const image = loaded.image
    if (!canvas || !image) return
    const w = 480
    const h = 300
    canvas.width = w
    canvas.height = h
    const source = document.createElement('canvas')
    source.width = w
    source.height = h
    const sourceCtx = source.getContext('2d')
    const ctx = canvas.getContext('2d')
    if (!sourceCtx || !ctx) return
    sourceCtx.drawImage(image, 0, 0, w, h)
    const data = sourceCtx.getImageData(0, 0, w, h).data
    ctx.fillStyle = '#07080c'
    ctx.fillRect(0, 0, w, h)
    const gap = 8
    const sharp = progress
    for (let y = gap; y < h; y += gap) {
      for (let x = gap; x < w; x += gap) {
        const i = (y * w + x) * 4
        const rest = 2.2
        const radius = rest + (1 - sharp) * 1.4
        ctx.globalAlpha = 0.35 + sharp * 0.65
        ctx.fillStyle = sharp > 0.85 ? `rgb(${data[i]}, ${data[i + 1]}, ${data[i + 2]})` : `rgb(${180 + data[i] * sharp}, ${190 + data[i + 1] * sharp}, 255)`
        ctx.beginPath()
        ctx.arc(x, y, radius * (1 - sharp * 0.35), 0, Math.PI * 2)
        ctx.fill()
      }
    }
    if (sharp > 0.72) {
      ctx.globalAlpha = (sharp - 0.72) / 0.28
      ctx.drawImage(source, 0, 0)
    }
    ctx.globalAlpha = 1
  }, [loaded.image, progress])
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: '#07080c' }}>
      <canvas ref={canvasRef} aria-label="Dot matrix reveal" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll</EffectHint>
    </div>
  )
}

/** Scroll, and a field of dots sharpens into the picture. */
export function DotMatrixReveal({ src = effectArt('dot-matrix-reveal'), progress, className }: { src?: string; progress?: number; className?: string }) {
  if (typeof progress === 'number') {
    return <div className={className} style={{ height: '100%', minHeight: 480 }}><Dots progress={progress} src={src} /></div>
  }
  return <ScrollScene className={className}>{(value) => <Dots progress={value} src={src} />}</ScrollScene>
}

export const dotMatrixReveal: EffectDefinition = {
  id: 'dot-matrix-reveal',
  name: 'Dot matrix reveal',
  summary: 'Scroll, and a field of dots sharpens into the picture.',
  drivers: ['scroll'],
  componentName: 'DotMatrixReveal',
  Component: DotMatrixReveal,
}
