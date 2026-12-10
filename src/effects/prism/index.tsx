import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { EffectDefinition } from '../../types'

/** A glass wedge throws a rainbow that follows the pointer. */
export function Prism({ className }: { className?: string }) {
  const slabRef = useRef<HTMLDivElement>(null)
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = ((event.clientX - rect.left) / rect.width) * 100
        if (slabRef.current) slabRef.current.style.backgroundPosition = `${x}% 50%`
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('prism')})` }}
    >
      <div
        ref={slabRef}
        style={{
          width: 180,
          height: 240,
          clipPath: 'polygon(50% 0, 100% 100%, 0 100%)',
          background: 'linear-gradient(90deg, #ff5a7a, #ffd36a, #d6ff6a, #7ad0ff, #b9a0ff, #ff5a7a)',
          backgroundSize: '220% 100%',
          filter: 'blur(0.2px)',
          boxShadow: '0 0 40px rgba(180, 200, 255, 0.35)',
        }}
      />
    </div>
  )
}

export const prism: EffectDefinition = {
  id: 'prism',
  name: 'Prism',
  summary: 'A glass wedge throws a rainbow that follows the pointer.',
  drivers: ['pointer'],
  componentName: 'Prism',
  Component: Prism,
}
