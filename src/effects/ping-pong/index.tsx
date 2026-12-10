import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { usePrefersReducedMotion } from '../../lib/scroll'

/** Plays forward, then backwards, and repeats. */
export function PingPong({ className }: { className?: string }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('ping-pong')})`, overflow: 'hidden' }}>
      <style>{`@keyframes ms-pong { from { transform: translateX(-120px); } to { transform: translateX(120px); } }`}</style>
      <div style={{ width: 84, height: 84, borderRadius: 16, background: '#e2ff57', animation: reduced ? undefined : 'ms-pong 1.4s ease-in-out infinite alternate' }} />
    </div>
  )
}

export const pingPong: EffectDefinition = {
  id: 'ping-pong',
  name: 'Ping-pong loop',
  summary: 'It plays forward, then backwards, and repeats.',
  drivers: ['time'],
  componentName: 'PingPong',
  Component: PingPong,
}
