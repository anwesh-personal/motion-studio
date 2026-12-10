import { effectArt } from '../../lib/photos'
import { useState } from 'react'
import type { EffectDefinition } from '../../types'

const books = [
  { spine: '#6e322c', title: 'Field notes' },
  { spine: '#24343f', title: 'North' },
  { spine: '#3e5a42', title: 'Timber' },
  { spine: '#1c1916', title: 'Atlas' },
]

/** Hover pulls a book forward. Click flips it open. */
export function BookFlip({ className }: { className?: string }) {
  const [open, setOpen] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  return (
    <div className={className} onMouseLeave={() => setHover(null)} style={{ width: '100%', height: '100%', minHeight: 480, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, background: `center / cover no-repeat url(${effectArt('book-flip')})`, perspective: 900 }}>
      {books.map((book, index) => (
        <button
          key={book.title}
          type="button"
          aria-expanded={open === index}
          onMouseEnter={() => setHover(index)}
          onFocus={() => setHover(index)}
          onClick={() => setOpen((value) => (value === index ? null : index))}
          style={{
            width: open === index ? 220 : 54,
            height: 280,
            border: 0,
            borderRadius: 4,
            cursor: 'pointer',
            background: open === index ? '#f3efe6' : book.spine,
            color: open === index ? '#1c1916' : '#f4f1ea',
            transform: hover === index || open === index ? 'translateY(-16px) rotateY(-8deg)' : 'none',
            transition: 'width 360ms ease, transform 280ms ease, background 280ms ease',
            fontFamily: 'Iowan Old Style, Palatino, Georgia, serif',
            fontSize: open === index ? 28 : 14,
            writingMode: open === index ? 'horizontal-tb' : 'vertical-rl',
          }}
        >
          {book.title}
        </button>
      ))}
    </div>
  )
}

export const bookFlip: EffectDefinition = {
  id: 'book-flip',
  name: 'Book flip',
  summary: 'Hover pulls a book forward. Click flips it open.',
  drivers: ['hover', 'pointer'],
  componentName: 'BookFlip',
  Component: BookFlip,
}
