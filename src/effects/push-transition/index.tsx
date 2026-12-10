import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'

const scenes = [
  { title: 'One', color: '#24343f' },
  { title: 'Two', color: '#6e322c' },
  { title: 'Three', color: '#3e5a42' },
]

/** The next scene slides in and shoves the old one out. */
export function PushTransition({ panels, className }: { panels?: ReactNode[]; className?: string }) {
  const [index, setIndex] = useState(0)
  const count = panels?.length ?? scenes.length
  const slides: ReactNode[] = panels ?? scenes.map((scene) => (
    <div key={scene.title} style={{ height: '100%', display: 'grid', placeItems: 'center', background: scene.color, color: '#f4f1ea', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 72 }}>{scene.title}</div>
  ))
  return (
    <div className={className} style={{ position: 'relative', width: '100%', height: '100%', minHeight: 480, overflow: 'hidden', background: `center / cover no-repeat url(${effectArt('push-transition')})` }}>
      <div style={{ display: 'flex', height: '100%', width: `${count * 100}%`, transform: `translateX(-${index * (100 / count)}%)`, transition: 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)' }}>
        {slides.map((slide, slideIndex) => (
          <div key={slideIndex} style={{ flex: `0 0 ${100 / count}%`, minWidth: 0, height: '100%' }}>
            {slide}
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setIndex((value) => (value + 1) % count)} style={{ position: 'absolute', left: 16, bottom: 16, border: 0, borderRadius: 999, padding: '8px 14px', background: '#f4f1ea', cursor: 'pointer' }}>
        Push
      </button>
    </div>
  )
}

export const pushTransition: EffectDefinition = {
  id: 'push-transition',
  name: 'Push transition',
  summary: 'The next scene slides in and shoves the old one out.',
  drivers: ['pointer'],
  componentName: 'PushTransition',
  Component: PushTransition,
}
