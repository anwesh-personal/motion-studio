import { useId, useRef, useState, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { clamp } from '../../lib/scroll'

function HousePlate({ mode }: { mode: 'sketch' | 'built' }) {
  const built = mode === 'built'
  const uid = useId().replace(/:/g, '')
  const ink = built ? '#241f1c' : '#2a2622'
  return (
    <svg viewBox="0 0 800 500" width="100%" height="100%" role="img" aria-label={built ? 'Built pavilion' : 'Sketch of a pavilion'}>
      <defs>
        <linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9eb4c6" />
          <stop offset="1" stopColor="#e4d5c4" />
        </linearGradient>
      </defs>
      <rect width="800" height="500" fill={built ? `url(#${uid}-sky)` : '#f3efe6'} />
      {built ? (
        <path d="M0 340 L240 320 L310 390 L520 350 L640 410 L800 370 L800 500 L0 500 Z" fill="#6d675f" />
      ) : (
        <path d="M0 340 L240 320 L310 390 L520 350 L640 410 L800 370" fill="none" stroke={ink} strokeWidth="1.5" />
      )}
      {built ? <rect x="168" y="188" width="460" height="18" fill="#2c2825" /> : <rect x="168" y="188" width="460" height="18" fill="none" stroke={ink} strokeWidth="1.5" />}
      {built ? <rect x="190" y="206" width="420" height="150" fill="#efe2d2" /> : <rect x="190" y="206" width="420" height="150" fill="none" stroke={ink} strokeWidth="1.5" />}
      {[0, 1, 2, 3].map((column) => (
        <rect
          key={column}
          x={210 + column * 100}
          y={222}
          width={78}
          height={116}
          fill={built ? 'rgba(186, 214, 224, 0.55)' : 'none'}
          stroke={ink}
          strokeWidth="1.5"
        />
      ))}
      {!built && (
        <g fill="none" stroke={ink} strokeWidth="1" strokeDasharray="4 4" opacity="0.7">
          <path d="M190 160 V206" />
          <path d="M610 160 V206" />
          <path d="M190 160 H610" />
        </g>
      )}
      {built ? <circle cx="96" cy="300" r="34" fill="#3e5a42" /> : <circle cx="96" cy="300" r="34" fill="none" stroke={ink} strokeWidth="1.5" />}
      <path d="M96 300 V390" stroke={ink} strokeWidth={built ? 4 : 1.5} />
    </svg>
  )
}

/** Drag a divider to wipe one hero into another. */
export function BeforeAfterHero({
  before,
  after,
  beforeLabel = 'Sketch',
  afterLabel = 'Built',
  initial = 0.5,
  className,
}: {
  before?: ReactNode
  after?: ReactNode
  beforeLabel?: string
  afterLabel?: string
  initial?: number
  className?: string
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const [ratio, setRatio] = useState(initial)
  const dragging = useRef(false)

  function setFromClientX(clientX: number) {
    const rect = hostRef.current?.getBoundingClientRect()
    if (!rect || rect.width === 0) return
    setRatio(clamp((clientX - rect.left) / rect.width))
  }

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', touchAction: 'none', background: '#f3efe6' }}
      onPointerDown={(event) => {
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        setFromClientX(event.clientX)
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return
        setFromClientX(event.clientX)
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
    >
      <div style={{ position: 'absolute', inset: 0 }}>{before ?? <HousePlate mode="sketch" />}</div>
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${ratio * 100}%)` }}>{after ?? <img src={effectArt('before-after-hero')} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>
      <div style={{ position: 'absolute', top: 16, left: 16, font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{beforeLabel}</div>
      <div style={{ position: 'absolute', top: 16, right: 16, font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase' }}>{afterLabel}</div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Before and after divider"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(ratio * 100)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') setRatio((value) => clamp(value - 0.04))
          if (event.key === 'ArrowRight') setRatio((value) => clamp(value + 0.04))
        }}
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: `${ratio * 100}%`,
          width: 2,
          transform: 'translateX(-1px)',
          background: '#f4f1ea',
          boxShadow: '0 0 0 1px rgba(0,0,0,0.35)',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: '#12110f',
            color: '#f4f1ea',
            display: 'grid',
            placeItems: 'center',
            font: '500 11px ui-sans-serif, system-ui, sans-serif',
            letterSpacing: '0.08em',
          }}
        >
          Drag
        </span>
      </div>
    </div>
  )
}

export const beforeAfterHero: EffectDefinition = {
  id: 'before-after-hero',
  name: 'Before / after hero',
  summary: 'Drag the divider to wipe a sketch into the built picture.',
  drivers: ['drag'],
  componentName: 'BeforeAfterHero',
  Component: BeforeAfterHero,
}
