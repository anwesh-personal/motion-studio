import { effectArt } from '../../lib/photos'
import type { ReactNode } from 'react'
import type { EffectDefinition } from '../../types'

const panes = [
  { title: 'Left', color: '#24343f' },
  { title: 'Center', color: '#3e5a42' },
  { title: 'Right', color: '#6e322c' },
]

/** The frame splits so a few scenes sit side by side. */
export function SplitScreen({ children, className }: { children?: ReactNode[]; className?: string }) {
  const slots = children ?? panes.map((pane) => (
    <div key={pane.title} style={{ background: pane.color, color: '#f4f1ea', display: 'grid', placeItems: 'center', fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: 36 }}>{pane.title}</div>
  ))
  return (
    <div className={className} style={{ width: '100%', height: '100%', minHeight: 480, display: 'grid', gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))`, gap: 6, padding: 8, boxSizing: 'border-box', background: `center / cover no-repeat url(${effectArt('split-screen')})` }}>
      {slots}
    </div>
  )
}

export const splitScreen: EffectDefinition = {
  id: 'split-screen',
  name: 'Split screen',
  summary: 'The frame splits so a few scenes sit side by side.',
  drivers: ['time'],
  componentName: 'SplitScreen',
  Component: SplitScreen,
}
