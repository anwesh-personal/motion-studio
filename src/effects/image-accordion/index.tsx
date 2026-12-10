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
  { id: 'left', title: 'Dawn', caption: 'Frame 01', background: `10% center / cover url(${frame})` },
  { id: 'mid-left', title: 'Ridge', caption: 'Frame 02', background: `30% center / cover url(${frame})` },
  { id: 'center', title: 'Crest', caption: 'Frame 03', background: `50% center / cover url(${frame})` },
  { id: 'mid-right', title: 'Vale', caption: 'Frame 04', background: `70% center / cover url(${frame})` },
  { id: 'right', title: 'Dusk', caption: 'Frame 05', background: `90% center / cover url(${frame})` },
]

/** Hover or click a frame to expand it fluidly while neighboring panels compress with smooth darkening vignettes. */
export function ImageAccordion({
  panels = samplePanels,
  className,
}: {
  panels?: AccordionPanel[]
  className?: string
}) {
  const [open, setOpen] = useState<string | null>(panels[2]?.id ?? null)
  const [locked, setLocked] = useState<string | null>(null)
  const current = open ?? locked

  return (
    <div
      className={className}
      onMouseLeave={() => setOpen(locked)}
      style={{ display: 'flex', gap: 10, width: '100%', height: '100%', minHeight: 480, padding: 14, boxSizing: 'border-box', background: '#07080c' }}
    >
      {panels.map((panel, index) => {
        const active = current === panel.id
        return (
          <button
            key={panel.id}
            type="button"
            onMouseEnter={() => setOpen(panel.id)}
            onFocus={() => setOpen(panel.id)}
            onClick={() => setLocked((prev) => (prev === panel.id ? null : panel.id))}
            aria-expanded={active}
            style={{
              flex: active ? 4.8 : current ? 0.68 : 1,
              minWidth: 0,
              border: active ? '1px solid rgba(231, 255, 106, 0.5)' : '1px solid rgba(255, 255, 255, 0.14)',
              padding: 0,
              borderRadius: 18,
              overflow: 'hidden',
              cursor: 'pointer',
              position: 'relative',
              color: '#f4f1ea',
              background: panel.background,
              filter: active ? 'brightness(1) saturate(1.12)' : 'brightness(0.55) saturate(0.75)',
              transition:
                'flex 540ms cubic-bezier(0.22, 1, 0.36, 1), filter 420ms ease, border-color 320ms ease',
              textAlign: 'left',
            }}
          >
            <span
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, transparent 42%, rgba(7, 8, 12, 0.88) 100%)',
              }}
            />
            <span
              style={{
                position: 'absolute',
                left: 18,
                bottom: 18,
                right: 18,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                writingMode: active ? 'horizontal-tb' : 'vertical-rl',
                transform: active ? 'none' : 'rotate(180deg)',
              }}
            >
              <span style={{ font: '600 10px ui-monospace, monospace', letterSpacing: '0.16em', color: '#e7ff6a' }}>
                0{index + 1}
              </span>
              <span style={{ fontFamily: 'Fraunces, Georgia, serif', fontSize: active ? 38 : 20, lineHeight: 1 }}>
                {panel.title}
              </span>
              {active ? (
                <span style={{ font: '500 11px Outfit, sans-serif', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(244,241,234,0.75)' }}>
                  {panel.caption}{locked === panel.id ? ' · Locked' : ''}
                </span>
              ) : null}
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
  summary: 'Hover a panel to expand it cleanly while neighbors compress; click to lock a frame open.',
  drivers: ['hover', 'pointer'],
  componentName: 'ImageAccordion',
  Component: ImageAccordion,
}
