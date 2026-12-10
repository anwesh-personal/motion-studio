import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** The letters get thinner, then bolder, in one smooth pass. */
export function VariableFont({ text = 'Weight', className }: { text?: string; className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('variable-font')})`, color: '#f4f1ea' }}>
      <style>{`@keyframes ms-weight { 0%, 100% { font-weight: 300; letter-spacing: 0.18em; transform: scaleX(0.92); } 50% { font-weight: 800; letter-spacing: -0.04em; transform: scaleX(1.08); } }`}</style>
      <div style={{ fontFamily: 'Avenir Next, Segoe UI, sans-serif', fontSize: 'clamp(56px, 10vw, 120px)', animation: reduced ? undefined : 'ms-weight 2.8s ease-in-out infinite' }}>{text}</div>
    </div>
  )
}

export const variableFont: EffectDefinition = {
  id: 'variable-font',
  name: 'Variable font',
  summary: 'The letters get thinner, then bolder, in one smooth pass.',
  drivers: ['time'],
  componentName: 'VariableFont',
  Component: VariableFont,
}
