import { useEffect, useMemo, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame, usePrefersReducedMotion } from '../../lib/scroll'

const MARKERS = [
  { id: 'hrv', label: 'HRV', unit: 'ms', base: 42, delta: 16 },
  { id: 'vo2', label: 'VO2 Max', unit: 'ml', base: 38, delta: 9 },
  { id: 'sleep', label: 'Deep Sleep', unit: 'h', base: 1.1, delta: 0.8 },
  { id: 'pace', label: 'Cellular Pace', unit: 'au', base: 74, delta: -14 },
] as const

const PROTOCOLS: readonly { id: string; label: string; hits: readonly string[] }[] = [
  { id: 'zone', label: 'Zone 2 block', hits: ['hrv', 'vo2'] },
  { id: 'seal', label: 'Night seal', hits: ['sleep', 'pace'] },
  { id: 'breath', label: 'Breath cadence', hits: ['hrv', 'pace'] },
  { id: 'cold', label: 'Cold contrast', hits: ['vo2', 'sleep'] },
]

/** Toggle protocols and watch the age-delta rings and score ease to the new reading. */
export function LongevityMatrix({ src = effectArt('longevity-matrix'), className }: { src?: string; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState<string[]>(['zone'])
  const [shown, setShown] = useState(71)
  const chrono = 41
  const live = useMemo(() => {
    const values = MARKERS.map((marker) => {
      const hit = PROTOCOLS.some((protocol) => active.includes(protocol.id) && protocol.hits.includes(marker.id))
      const value = marker.base + (hit ? marker.delta : 0)
      return { ...marker, value, hit }
    })
    const bio = 39.8 - active.length * 0.85
    const score = Math.round(64 + active.length * 7.5)
    return { values, bio, score }
  }, [active])

  useAnimationFrame(() => {
    setShown((current) => {
      if (reduced) return live.score
      const next = current + (live.score - current) * 0.12
      return Math.abs(next - live.score) < 0.4 ? live.score : next
    })
  })

  useEffect(() => {
    if (reduced) setShown(live.score)
  }, [live.score, reduced])

  const bioPct = Math.max(0.2, Math.min(0.92, 1 - (chrono - live.bio) / 12))
  const score = Math.round(shown)

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#0c0e12', color: '#f7f3ea' }}>
      <img src={src} alt="Longevity rings" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(6,8,10,0.2), transparent 30%, transparent 62%, rgba(6,8,10,0.35))', pointerEvents: 'none' }} />
      <header style={{ position: 'absolute', left: 20, top: 16, zIndex: 2 }}>
        <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#f0d7a4' }}>Age delta</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 32 }}>Longevity Matrix</div>
      </header>
      <svg viewBox="0 0 200 200" style={{ position: 'absolute', left: '42%', top: '46%', width: 280, height: 280, transform: 'translate(-50%, -50%)', overflow: 'visible' }}>
        <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="8" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="#f2f4f8" strokeWidth="8" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 78 * 0.78} ${2 * Math.PI * 78}`} transform="rotate(-90 100 100)" />
        <circle cx="100" cy="100" r="60" fill="none" stroke="rgba(255, 196, 120, 0.25)" strokeWidth="10" />
        <circle
          cx="100"
          cy="100"
          r="60"
          fill="none"
          stroke="#ffc56a"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${2 * Math.PI * 60 * bioPct} ${2 * Math.PI * 60}`}
          transform="rotate(-90 100 100)"
          style={{ transition: reduced ? 'none' : 'stroke-dasharray 700ms ease' }}
        />
        <text x="100" y="94" textAnchor="middle" fill="#f7f1e6" fontFamily="Fraunces, Georgia, serif" fontSize="28">
          {live.bio.toFixed(1)}
        </text>
        <text x="100" y="114" textAnchor="middle" fill="#f0d7a4" fontFamily="Outfit, sans-serif" fontSize="9" letterSpacing="1.5">
          BIO / {chrono} CHRONO
        </text>
      </svg>
      <div style={{ position: 'absolute', left: 16, right: 16, bottom: 16, display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 8, zIndex: 2 }}>
        {live.values.map((marker) => (
          <button
            key={marker.id}
            type="button"
            onClick={() => {
              const protocol = PROTOCOLS.find((item) => item.hits.includes(marker.id) && !active.includes(item.id)) ?? PROTOCOLS.find((item) => item.hits.includes(marker.id))
              if (!protocol) return
              setActive((current) => (current.includes(protocol.id) ? current.filter((id) => id !== protocol.id) : [...current, protocol.id]))
            }}
            style={{
              textAlign: 'left',
              cursor: 'pointer',
              color: '#f6f2ea',
              background: marker.hit ? 'rgba(20, 16, 10, 0.72)' : 'rgba(8, 10, 12, 0.55)',
              border: `1px solid ${marker.hit ? 'rgba(255, 198, 110, 0.7)' : 'rgba(255,255,255,0.14)'}`,
              borderRadius: 14,
              padding: '10px 12px',
              backdropFilter: 'blur(10px)',
            }}
          >
            <div style={{ font: '500 10px Outfit, system-ui, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', color: '#f0d7a4' }}>{marker.label}</div>
            <div style={{ marginTop: 4, fontFamily: 'Fraunces, Georgia, serif', fontSize: 22 }}>
              {marker.id === 'sleep' ? marker.value.toFixed(1) : Math.round(marker.value)}
              <span style={{ font: '500 11px Outfit, sans-serif', marginLeft: 4 }}>{marker.unit}</span>
            </div>
          </button>
        ))}
      </div>
      <div style={{ position: 'absolute', right: 16, top: 16, width: 210, display: 'grid', gap: 6, zIndex: 2 }}>
        <div style={{ font: '600 12px JetBrains Mono, ui-monospace, monospace', color: '#fff6e8' }}>Score {score}</div>
        {PROTOCOLS.map((protocol) => {
          const on = active.includes(protocol.id)
          return (
            <button
              key={protocol.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive((current) => (current.includes(protocol.id) ? current.filter((id) => id !== protocol.id) : [...current, protocol.id]))}
              style={{
                cursor: 'pointer',
                textAlign: 'left',
                borderRadius: 999,
                border: `1px solid ${on ? '#ffc56a' : 'rgba(255,255,255,0.2)'}`,
                background: on ? 'rgba(40, 26, 8, 0.8)' : 'rgba(8,10,12,0.45)',
                color: '#fff6e8',
                padding: '6px 10px',
                font: '600 11px Outfit, system-ui, sans-serif',
              }}
            >
              {protocol.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export const longevityMatrix: EffectDefinition = {
  id: 'longevity-matrix',
  name: 'Longevity Matrix',
  summary: 'Toggle biomarker protocols and watch the age-delta rings and longevity score ease together.',
  drivers: ['pointer', 'time'],
  componentName: 'LongevityMatrix',
  Component: LongevityMatrix,
}
