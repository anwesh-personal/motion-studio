import { useState } from 'react'
import type { EffectDefinition } from '../../types'
import { effectArt } from '../../lib/photos'

export type AccordionPanel = {
  id: string
  title: string
  caption: string
  background: string
}

const frame = effectArt('image-accordion')
const samplePanels: AccordionPanel[] = [
  { id: 'left', title: 'Left', caption: 'Frame', background: `left center / cover url(${frame})` },
  { id: 'mid-left', title: 'Near', caption: 'Frame', background: `30% center / cover url(${frame})` },
  { id: 'center', title: 'Center', caption: 'Frame', background: `center / cover url(${frame})` },
  { id: 'mid-right', title: 'Far', caption: 'Frame', background: `70% center / cover url(${frame})` },
  { id: 'right', title: 'Right', caption: 'Frame', background: `right center / cover url(${frame})` },
]

/** Hover or focus a frame and it opens while the others squeeze shut. */
export function ImageAccordion({
  panels = samplePanels,
  className,
}: {
  panels?: AccordionPanel[]
  className?: string
}) {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div
      className={className}
      onMouseLeave={() => setOpen(null)}
      style={{ display: 'flex', gap: 8, width: '100%', height: '100%', minHeight: 480, padding: 12, boxSizing: 'border-box', background: '#0c0c0b' }}
    >
      {panels.map((panel) => {
        const active = open === panel.id
        return (
          <button
            key={panel.id}
            type="button"
            onMouseEnter={() => setOpen(panel.id)}
            onFocus={() => setOpen(panel.id)}
            aria-expanded={active}
            style={{
              flex: active ? 4.2 : open ? 0.72 : 1,
              minWidth: 0,
              border: 0,
              padding: 0,
              borderRadius: 16,
              overflow: 'hidden',
              cursor: 'pointer',
              position: 'relative',
              color: '#f4f1ea',
              background: panel.background,
              transition: 'flex 480ms cubic-bezier(0.22, 1, 0.36, 1)',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 16,
                bottom: 16,
                right: 16,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                writingMode: active ? 'horizontal-tb' : 'vertical-rl',
                transform: active ? 'none' : 'rotate(180deg)',
              }}
            >
              <span style={{ fontFamily: 'Iowan Old Style, Palatino, Georgia, serif', fontSize: active ? 36 : 20 }}>{panel.title}</span>
              {active ? <span style={{ font: '500 12px ui-sans-serif, system-ui, sans-serif', letterSpacing: '0.12em', textTransform: 'uppercase' }}>{panel.caption}</span> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

export const imageAccordion: EffectDefinition = {
  id: 'image-accordion',
  name: 'Image accordion',
  summary: 'Hover a frame and it opens. The others squeeze shut.',
  drivers: ['hover'],
  componentName: 'ImageAccordion',
  Component: ImageAccordion,
}
