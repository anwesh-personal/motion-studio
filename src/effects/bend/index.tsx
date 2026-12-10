import { effectArt } from '../../lib/photos'
import { useRef } from 'react'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'

/** The card bends in perspective toward the pointer. */
export function BendCard({ children, className }: { children?: ReactNode; className?: string }) {
  const cardRef = useRef<HTMLDivElement>(null)
  return (
    <div
      className={className}
      onPointerMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        if (cardRef.current) cardRef.current.style.transform = `rotateX(${-y * 28}deg) rotateY(${x * 32}deg)`
      }}
      onPointerLeave={() => {
        if (cardRef.current) cardRef.current.style.transform = 'rotateX(0deg) rotateY(0deg)'
      }}
      style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', placeItems: 'center', background: `center / cover no-repeat url(${effectArt('bend')})`, perspective: 800 }}
    >
      <div ref={cardRef} style={{ width: 240, height: 300, borderRadius: 18, background: 'linear-gradient(160deg, #f4f1ea, #c9b89a)', color: '#1c1916', display: 'grid', placeItems: 'center', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 40, transition: 'transform 160ms ease', transformStyle: 'preserve-3d' }}>
        {children ?? 'Bend'}
      </div>
    </div>
  )
}

export const bendCard: EffectDefinition = {
  id: 'bend',
  name: '3D bend',
  summary: 'The card bends in perspective toward the pointer.',
  drivers: ['pointer'],
  componentName: 'BendCard',
  Component: BendCard,
}
