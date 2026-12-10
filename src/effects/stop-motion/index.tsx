import { effectArt } from '../../lib/photos'
import { useEffect, useState } from 'react'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** Movement holds each pose, about eight frames a second. */
export function StopMotion({ className }: { className?: string }) {
  const [step, setStep] = useState(0)
  const reduced = usePrefersReducedMotion()
  useEffect(() => {
    if (reduced) return
    const timer = window.setInterval(() => setStep((value) => (value + 1) % 8), 125)
    return () => window.clearInterval(timer)
  }, [reduced])
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('stop-motion')})` }}>
      <div style={{ width: 72, height: 72, borderRadius: 8, background: '#6e322c', transform: `translateX(${(step - 3.5) * 36}px) rotate(${step * 12}deg)` }} />
    </div>
  )
}

export const stopMotion: EffectDefinition = {
  id: 'stop-motion',
  name: 'Stop-motion',
  summary: 'The pose changes about eight times a second, so it feels handmade.',
  drivers: ['time'],
  componentName: 'StopMotion',
  Component: StopMotion,
}
