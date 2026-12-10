import { useRef } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { EffectHint, ScrollScene, useAnimationFrame } from '../../lib/scroll'

const COLS = 6
const ROWS = 4

function Morph({ progress, src }: { progress: number; src: string }) {
  const tilesRef = useRef<(HTMLDivElement | null)[]>([])
  const pointer = useRef({ x: 0.5, y: 0.5, active: false })
  const progressRef = useRef(progress)
  progressRef.current = progress

  useAnimationFrame(() => {
    const p = progressRef.current
    const burst = Math.sin(p * Math.PI)
    const alt = p > 0.52

    tilesRef.current.forEach((tile, idx) => {
      if (!tile) return
      const c = idx % COLS
      const r = Math.floor(idx / COLS)
      const nx = (c + 0.5) / COLS - 0.5
      const ny = (r + 0.5) / ROWS - 0.5
      const dist = pointer.current.active
        ? Math.hypot((c + 0.5) / COLS - pointer.current.x, (r + 0.5) / ROWS - pointer.current.y)
        : 1
      const hoverBoost = pointer.current.active && dist < 0.34 ? (1 - dist / 0.34) * 0.55 : 0
      const energy = Math.min(1, burst + hoverBoost)

      const tx = nx * energy * 180
      const ty = ny * energy * 120
      const tz = energy * (120 + ((idx * 37) % 90))
      const rx = ny * energy * 95
      const ry = nx * energy * 110 + (alt ? 180 : 0)
      tile.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`
    })
  })

  return (
    <div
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
        display: 'grid',
        placeItems: 'center',
        background: '#08090d',
        overflow: 'hidden',
        perspective: 1100,
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: `repeat(${COLS}, 1fr)`,
          gridTemplateRows: `repeat(${ROWS}, 1fr)`,
          gap: 5,
          width: 'min(90%, 620px)',
          height: 360,
          transformStyle: 'preserve-3d',
        }}
      >
        {Array.from({ length: COLS * ROWS }, (_, idx) => {
          const c = idx % COLS
          const r = Math.floor(idx / COLS)
          const pos = `${(c / (COLS - 1)) * 100}% ${(r / (ROWS - 1)) * 100}%`
          return (
            <div
              key={idx}
              ref={(el) => {
                tilesRef.current[idx] = el
              }}
              style={{
                position: 'relative',
                transformStyle: 'preserve-3d',
                transition: 'transform 120ms ease-out',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  borderRadius: 6,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: pos,
                  border: '1px solid rgba(255,255,255,0.14)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: 6,
                  backgroundImage: `url(${src})`,
                  backgroundSize: `${COLS * 100}% ${ROWS * 100}%`,
                  backgroundPosition: pos,
                  filter: 'hue-rotate(155deg) contrast(1.2) saturate(1.5)',
                  border: '1px solid rgba(231,255,106,0.45)',
                }}
              />
            </div>
          )
        })}
      </div>
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll to morph · Hover to lift tiles</EffectHint>
    </div>
  )
}

/** Scroll to burst the photograph's 24 editorial tiles into 3D space and reform into an alternate grade. */
export function ArticleMorph({ src = effectArt('article-morph'), progress, className }: { src?: string; progress?: number; className?: string }) {
  if (typeof progress === 'number') {
    return (
      <div className={className} style={{ height: '100%', minHeight: 480 }}>
        <Morph progress={progress} src={src} />
      </div>
    )
  }
  return <ScrollScene className={className}>{(value) => <Morph progress={value} src={src} />}</ScrollScene>
}

export const articleMorph: EffectDefinition = {
  id: 'article-morph',
  name: 'Article morph',
  summary: 'Twenty-four photographic tiles burst into 3D space on scroll and reform into an alternate editorial plate.',
  drivers: ['scroll', 'pointer'],
  componentName: 'ArticleMorph',
  Component: ArticleMorph,
}
