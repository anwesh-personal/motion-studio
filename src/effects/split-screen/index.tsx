import { useState, type ReactNode } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

const panes = [
  { id: 'west', title: 'West', sub: 'Study I', pos: '15% 45%', filter: 'contrast(1.08) saturate(1.15)' },
  { id: 'center', title: 'Core', sub: 'Study II', pos: '50% 50%', filter: 'contrast(1.12) hue-rotate(-14deg)' },
  { id: 'east', title: 'East', sub: 'Study III', pos: '85% 55%', filter: 'contrast(1.15) saturate(0.75)' },
]

/** Interactive kinetic triptych slicing the artwork into three living panes that expand and counter-pan on hover. */
export function SplitScreen({
  children,
  src = effectArt('split-screen'),
  className,
}: {
  children?: ReactNode[]
  src?: string
  className?: string
}) {
  const [active, setActive] = useState<number | null>(1)

  if (children) {
    return (
      <div
        className={className}
        style={{
          width: '100%',
          height: '100%',
          minHeight: 480,
          display: 'grid',
          gridTemplateColumns: `repeat(${children.length}, minmax(0, 1fr))`,
          gap: 8,
          padding: 10,
          boxSizing: 'border-box',
          background: '#07080c',
        }}
      >
        {children}
      </div>
    )
  }

  return (
    <div
      className={className}
      onMouseLeave={() => setActive(1)}
      style={{
        display: 'flex',
        gap: 10,
        width: '100%',
        height: '100%',
        minHeight: 480,
        padding: 12,
        boxSizing: 'border-box',
        background: '#07080c',
        overflow: 'hidden',
      }}
    >
      {panes.map((pane, idx) => {
        const focused = active === idx
        return (
          <div
            key={pane.id}
            onMouseEnter={() => setActive(idx)}
            style={{
              position: 'relative',
              flex: focused ? 2.1 : 1,
              borderRadius: 16,
              overflow: 'hidden',
              border: focused ? '1px solid rgba(231,255,106,0.45)' : '1px solid rgba(255,255,255,0.12)',
              transition: 'flex 560ms cubic-bezier(0.22, 1, 0.36, 1), border-color 300ms ease',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: `${pane.pos} / cover no-repeat url(${src})`,
                filter: focused ? pane.filter : `${pane.filter} brightness(0.55)`,
                transform: focused ? 'scale(1.06)' : 'scale(1)',
                transition: 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), filter 420ms ease',
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, transparent 45%, rgba(7,8,12,0.86) 100%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'flex-end',
                padding: 20,
                color: '#f4f1ea',
              }}
            >
              <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.18em', color: '#e7ff6a', textTransform: 'uppercase' }}>
                {pane.sub}
              </span>
              <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: focused ? 40 : 26, lineHeight: 1.05, transition: 'font-size 400ms ease' }}>
                {pane.title}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

export const splitScreen: EffectDefinition = {
  id: 'split-screen',
  name: 'Split screen',
  summary: 'Three synchronized photographic panels sit side by side, expanding and zooming smoothly on hover.',
  drivers: ['hover', 'time'],
  componentName: 'SplitScreen',
  Component: SplitScreen,
}
