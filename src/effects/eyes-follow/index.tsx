import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'

/** The pupils follow the pointer. */
export function EyesFollow({ className }: { className?: string }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const leftRef = useRef<HTMLSpanElement>(null)
  const rightRef = useRef<HTMLSpanElement>(null)

  function look(clientX: number, clientY: number) {
    ;[leftRef, rightRef].forEach((ref) => {
      const eye = ref.current
      if (!eye) return
      const rect = eye.getBoundingClientRect()
      const dx = clientX - (rect.left + rect.width / 2)
      const dy = clientY - (rect.top + rect.height / 2)
      const dist = Math.hypot(dx, dy) || 1
      const reach = Math.min(14, dist)
      eye.style.transform = `translate(${(dx / dist) * reach}px, ${(dy / dist) * reach}px)`
    })
  }

  return (
    <div
      ref={hostRef}
      className={className}
      onPointerMove={(event) => look(event.clientX, event.clientY)}
      style={{ width: '100%', height: '100%', minHeight: 480, display: 'flex', gap: 28, alignItems: 'center', justifyContent: 'center', background: `center / cover no-repeat url(${effectArt('eyes-follow')})` }}
    >
      {[leftRef, rightRef].map((ref, index) => (
        <span key={index} style={{ width: 92, height: 92, borderRadius: '50%', background: '#fff', border: '3px solid #1c1916', display: 'grid', placeItems: 'center' }}>
          <span ref={ref} style={{ width: 28, height: 28, borderRadius: '50%', background: '#1c1916' }} />
        </span>
      ))}
    </div>
  )
}

export const eyesFollow: EffectDefinition = {
  id: 'eyes-follow',
  name: 'Eyes that follow',
  summary: 'The pupils follow the pointer.',
  drivers: ['pointer'],
  componentName: 'EyesFollow',
  Component: EyesFollow,
}
