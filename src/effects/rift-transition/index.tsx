import { effectArt } from '../../lib/photos'
import type { EffectDefinition } from '../../types'
import { EffectHint, ScrollScene } from '../../lib/scroll'

function Rift({ progress }: { progress: number }) {
  const strips = 16
  const open = Math.sin(progress * Math.PI)
  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', background: `center / cover no-repeat url(${effectArt('rift-transition')})`, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: '#f4f1ea', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 56 }}>Next room</div>
      <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
        {Array.from({ length: strips }, (_, index) => (
          <span key={index} style={{ flex: 1, background: '#1d2433', transform: `scaleX(${1 - open * 0.85})`, transition: 'transform 80ms linear' }} />
        ))}
      </div>
      <EffectHint style={{ opacity: progress < 0.08 ? 1 : 0 }}>Scroll</EffectHint>
    </div>
  )
}

/** Scroll, and the section tears open through thin cracks. */
export function RiftTransition({ progress, className }: { progress?: number; className?: string }) {
  if (typeof progress === 'number') return <div className={className} style={{ height: '100%', minHeight: 480 }}><Rift progress={progress} /></div>
  return <ScrollScene className={className}>{(value) => <Rift progress={value} />}</ScrollScene>
}

export const riftTransition: EffectDefinition = {
  id: 'rift-transition',
  name: 'Rift transition',
  summary: 'Scroll, and the section tears open through thin cracks.',
  drivers: ['scroll'],
  componentName: 'RiftTransition',
  Component: RiftTransition,
}
