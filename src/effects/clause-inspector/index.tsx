import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'
import { useAnimationFrame, usePrefersReducedMotion } from '../../lib/scroll'

type Verdict = 'open' | 'accepted' | 'rejected'

const CLAUSES = [
  {
    id: 'notice',
    section: '04.2',
    weight: 18,
    risky: 'The vendor may revise service terms without notice and apply them to work already delivered.',
    safe: 'Revisions apply only to future orders and require fourteen days of written notice.',
  },
  {
    id: 'retain',
    section: '07.1',
    weight: 20,
    risky: 'Collected recordings may be retained indefinitely and shared with unnamed affiliates.',
    safe: 'Recordings are kept for ninety days and shared only with named subprocessors under contract.',
  },
  {
    id: 'liability',
    section: '11.4',
    weight: 16,
    risky: 'Liability for data loss is capped at fees paid in the prior thirty days, excluding recovery costs.',
    safe: 'Liability covers direct recovery costs up to twelve months of fees, and never bars gross negligence.',
  },
  {
    id: 'exit',
    section: '14.0',
    weight: 12,
    risky: 'Either party may terminate for convenience and delete exported records the same day.',
    safe: 'Termination for convenience includes a thirty-day export window before any deletion.',
  },
] as const

/** Strike risky clauses, accept the rewrite, and watch the risk meter fall. */
export function ClauseInspector({ src = effectArt('clause-inspector'), className }: { src?: string; className?: string }) {
  const reduced = usePrefersReducedMotion()
  const [redline, setRedline] = useState(false)
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({})
  const [shown, setShown] = useState(78)
  const openWeight = CLAUSES.reduce((sum, clause) => {
    const verdict = verdicts[clause.id] ?? 'open'
    if (redline || verdict === 'accepted') return sum
    return sum + clause.weight
  }, 0)
  const target = 12 + openWeight
  const label = target >= 60 ? 'High' : target >= 30 ? 'Watch' : 'Safe'

  useAnimationFrame(() => {
    setShown((current) => {
      if (reduced) return target
      const next = current + (target - current) * 0.14
      return Math.abs(next - target) < 0.35 ? target : next
    })
  })

  useEffect(() => {
    if (reduced) setShown(target)
  }, [reduced, target])

  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: '#050607', color: '#f4f7f5' }}>
      <img src={src} alt="Glass document plates" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
      <section
        style={{
          position: 'absolute',
          left: '5%',
          top: '8%',
          width: 'min(560px, 58%)',
          maxHeight: '84%',
          overflow: 'auto',
          background: 'rgba(10, 16, 18, 0.62)',
          border: '1px solid rgba(180, 255, 220, 0.28)',
          borderRadius: 18,
          padding: '16px 16px 12px',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
          <div>
            <div style={{ font: '500 11px Outfit, system-ui, sans-serif', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9dffe0' }}>Master services</div>
            <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 28 }}>Live Clause Diff</div>
          </div>
          <button
            type="button"
            aria-pressed={redline}
            onClick={() => setRedline((value) => !value)}
            style={{
              cursor: 'pointer',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.2)',
              background: redline ? '#e7fff4' : 'transparent',
              color: redline ? '#10211a' : '#e7fff4',
              padding: '8px 12px',
              font: '600 11px Outfit, system-ui, sans-serif',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}
          >
            AI Redline
          </button>
        </div>
        <div style={{ display: 'grid', gap: 10, marginTop: 14 }}>
          {CLAUSES.map((clause) => {
            const verdict = verdicts[clause.id] ?? 'open'
            const showSafe = redline || verdict === 'accepted' || verdict === 'rejected'
            return (
              <article key={clause.id} style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 8 }}>
                <div style={{ font: '600 11px JetBrains Mono, ui-monospace, monospace', color: '#9dffe0' }}>{clause.section}</div>
                <p style={{ margin: '6px 0 0', font: '400 14px Fraunces, Georgia, serif', lineHeight: 1.45, color: showSafe ? 'rgba(255, 180, 170, 0.9)' : '#f7f4ef', textDecoration: showSafe ? 'line-through' : 'none' }}>
                  {clause.risky}
                </p>
                {showSafe ? <p style={{ margin: '6px 0 0', font: '500 14px Outfit, system-ui, sans-serif', lineHeight: 1.45, color: '#9dffc2' }}>{clause.safe}</p> : null}
                <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={() => setVerdicts((current) => ({ ...current, [clause.id]: 'accepted' }))}
                    style={{ cursor: 'pointer', border: 0, borderRadius: 999, background: verdict === 'accepted' ? '#1f8f5b' : 'rgba(255,255,255,0.08)', color: '#f4fff8', padding: '5px 10px', font: '600 11px Outfit, sans-serif' }}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => setVerdicts((current) => ({ ...current, [clause.id]: 'rejected' }))}
                    style={{ cursor: 'pointer', border: 0, borderRadius: 999, background: verdict === 'rejected' ? '#8f2d32' : 'rgba(255,255,255,0.08)', color: '#fff4f2', padding: '5px 10px', font: '600 11px Outfit, sans-serif' }}
                  >
                    Reject
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
      <aside
        style={{
          position: 'absolute',
          right: '6%',
          bottom: '12%',
          width: 210,
          background: 'rgba(28, 10, 12, 0.62)',
          border: '1px solid rgba(255, 150, 150, 0.35)',
          borderRadius: 16,
          padding: 14,
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ font: '500 10px Outfit, system-ui, sans-serif', letterSpacing: '0.16em', textTransform: 'uppercase', color: '#ffb4b0' }}>Risk</div>
        <div style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: 28, marginTop: 4 }}>
          {label} ({Math.round(shown)})
        </div>
        <div style={{ marginTop: 8, height: 8, borderRadius: 99, background: 'rgba(255,255,255,0.12)', overflow: 'hidden' }}>
          <div style={{ width: `${Math.round(shown)}%`, height: '100%', background: shown > 50 ? '#ff5d6c' : '#3dcc8a', transition: reduced ? 'none' : 'width 300ms linear' }} />
        </div>
      </aside>
    </div>
  )
}

export const clauseInspector: EffectDefinition = {
  id: 'clause-inspector',
  name: 'Live Clause Diff',
  summary: 'Toggle redlines or accept clauses and watch the risk meter fall from high to safe.',
  drivers: ['pointer', 'hover', 'time'],
  componentName: 'ClauseInspector',
  Component: ClauseInspector,
}
