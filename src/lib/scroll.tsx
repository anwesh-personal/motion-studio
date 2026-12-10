import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'

export function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}

/** The nearest scrollable ancestor, or null when the page itself scrolls. */
export function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null
  while (el && el !== document.documentElement) {
    const overflow = getComputedStyle(el).overflowY
    if (overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay') return el
    el = el.parentElement
  }
  return null
}

export function useAnimationFrame(callback: (time: number) => void, enabled = true) {
  const callbackRef = useRef(callback)
  callbackRef.current = callback
  const reduced = usePrefersReducedMotion()

  useEffect(() => {
    if (!enabled) return
    if (reduced) {
      callbackRef.current(0)
      return
    }
    let frame = 0
    const loop = (time: number) => {
      callbackRef.current(time)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [enabled, reduced])
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  return reduced
}

export function useElementScrollProgress(ref: RefObject<HTMLElement | null>, enabled = true) {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!enabled) return
    const el = ref.current
    if (!el) return
    let frame = 0
    const measure = () => {
      const scroller = getScrollParent(el)
      const rect = el.getBoundingClientRect()
      if (!scroller) {
        const total = el.offsetHeight - window.innerHeight
        setProgress(clamp(-rect.top / Math.max(total, 1)))
        return
      }
      const scrollerRect = scroller.getBoundingClientRect()
      const total = el.offsetHeight - scroller.clientHeight
      setProgress(clamp((scrollerRect.top - rect.top) / Math.max(total, 1)))
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    measure()
    const scroller = getScrollParent(el) ?? window
    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      scroller.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [enabled, ref])

  return progress
}

export function useScrollportHeight(ref: RefObject<HTMLElement | null>) {
  const [height, setHeight] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const parent = getScrollParent(el)
      setHeight(parent ? parent.clientHeight : window.innerHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    const parent = getScrollParent(el)
    if (parent) observer.observe(parent)
    window.addEventListener('resize', measure)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [ref])
  return height
}

export function useElementSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      setSize({ width: rect.width, height: rect.height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref])
  return size
}

/** 0 at rest, rises through the middle, returns to 0 so the picture reassembles. */
export function riseAndSnap(progress: number) {
  if (progress < 0.68) {
    const t = progress / 0.68
    return 1 - (1 - t) ** 3
  }
  const t = (progress - 0.68) / 0.32
  return 1 - t * t
}

export function ScrollScene({
  className,
  track = 2.7,
  children,
}: {
  className?: string
  track?: number
  children: (progress: number) => ReactNode
}) {
  const rootRef = useRef<HTMLElement>(null)
  const progress = useElementScrollProgress(rootRef)
  const height = useScrollportHeight(rootRef)
  const frame = height > 0 ? height : undefined

  return (
    <section
      ref={rootRef}
      className={className}
      style={{
        position: 'relative',
        height: frame ? frame * track : '100%',
        minHeight: frame ? undefined : 480,
      }}
    >
      <div
        style={{
          position: 'sticky',
          top: 0,
          height: frame ?? '100%',
          minHeight: frame ? undefined : 480,
          overflow: 'hidden',
        }}
      >
        {children(progress)}
      </div>
    </section>
  )
}

export function EffectHint({ children, style }: { children: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 16,
        bottom: 16,
        zIndex: 5,
        font: '500 12px ui-sans-serif, system-ui, sans-serif',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: '#f4f1ea',
        background: 'rgba(0,0,0,0.5)',
        padding: '6px 10px',
        borderRadius: 999,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  )
}

export function PictureStatus({ status }: { status: 'loading' | 'failed' }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        color: '#f4f1ea',
        background: '#12110f',
        font: '500 14px ui-sans-serif, system-ui, sans-serif',
      }}
    >
      {status === 'loading' ? 'Loading image' : 'Image failed to load'}
    </div>
  )
}
