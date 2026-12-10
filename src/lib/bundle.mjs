// Pure ESM standalone component bundler shared by the browser Studio and the Node CLI.
// Given an effect's raw index.tsx source and raw helper files, produces one 100% self-contained
// React + TypeScript file with zero internal imports and only the exact helpers actually used.

const HELPER_DEPS = {
  // scroll.tsx helpers
  clamp: [],
  getScrollParent: [],
  usePrefersReducedMotion: [],
  useAnimationFrame: ['usePrefersReducedMotion'],
  useElementScrollProgress: ['clamp', 'getScrollParent'],
  useScrollportHeight: ['getScrollParent'],
  useElementSize: [],
  riseAndSnap: [],
  ScrollScene: ['useElementScrollProgress', 'useScrollportHeight'],
  EffectHint: [],
  PictureStatus: [],
  // image.ts helpers
  loadImage: [],
  useLoadedImage: ['loadImage'],
  drawCover: [],
  drawContain: [],
  // artwork.ts helpers
  paintRidge: [],
  paintPortrait: [],
}

const HELPER_REACT_IMPORTS = {
  usePrefersReducedMotion: { values: ['useEffect', 'useState'], types: [] },
  useAnimationFrame: { values: ['useEffect', 'useRef'], types: [] },
  useElementScrollProgress: { values: ['useEffect', 'useState'], types: ['RefObject'] },
  useScrollportHeight: { values: ['useLayoutEffect', 'useState'], types: ['RefObject'] },
  useElementSize: { values: ['useLayoutEffect', 'useState'], types: ['RefObject'] },
  ScrollScene: { values: ['useRef'], types: ['ReactNode'] },
  EffectHint: { values: [], types: ['CSSProperties'] },
  useLoadedImage: { values: ['useEffect', 'useState'], types: [] },
}

const HELPER_SNIPPETS = {
  clamp: `function clamp(n: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, n))
}`,
  getScrollParent: `function getScrollParent(node: HTMLElement | null): HTMLElement | null {
  let el = node?.parentElement ?? null
  while (el && el !== document.documentElement) {
    const overflow = getComputedStyle(el).overflowY
    if (overflow === 'auto' || overflow === 'scroll' || overflow === 'overlay') return el
    el = el.parentElement
  }
  return null
}`,
  usePrefersReducedMotion: `function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])
  return reduced
}`,
  useAnimationFrame: `function useAnimationFrame(callback: (time: number) => void, enabled = true) {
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
}`,
  useElementScrollProgress: `function useElementScrollProgress(ref: RefObject<HTMLElement | null>, enabled = true) {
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
}`,
  useScrollportHeight: `function useScrollportHeight(ref: RefObject<HTMLElement | null>) {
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
}`,
  useElementSize: `function useElementSize(ref: RefObject<HTMLElement | null>) {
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
}`,
  riseAndSnap: `function riseAndSnap(progress: number) {
  if (progress < 0.68) {
    const t = progress / 0.68
    return 1 - (1 - t) ** 3
  }
  const t = (progress - 0.68) / 0.32
  return 1 - t * t
}`,
  ScrollScene: `function ScrollScene({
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
}`,
  EffectHint: `function EffectHint({ children, style }: { children: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 16,
        bottom: 16,
        zIndex: 5,
        font: '500 11px system-ui, sans-serif',
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: '#f4f1ea',
        background: 'rgba(8, 10, 14, 0.72)',
        border: '1px solid rgba(244, 241, 234, 0.14)',
        padding: '6px 12px',
        borderRadius: 999,
        pointerEvents: 'none',
        ...style,
      }}
    >
      {children}
    </div>
  )
}`,
  PictureStatus: `function PictureStatus({ status }: { status: 'loading' | 'failed' }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'grid',
        placeItems: 'center',
        color: '#f4f1ea',
        background: '#090a0d',
        font: '500 13px system-ui, sans-serif',
      }}
    >
      {status === 'loading' ? 'Loading image…' : 'Image failed to load'}
    </div>
  )
}`,
  loadImage: `type ImageStatus = 'empty' | 'loading' | 'ready' | 'failed'

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('image failed'))
    image.src = src
  })
}`,
  useLoadedImage: `function useLoadedImage(src?: string): { status: ImageStatus; image: HTMLImageElement | null } {
  const [state, setState] = useState<{ status: ImageStatus; image: HTMLImageElement | null }>({
    status: src ? 'loading' : 'empty',
    image: null,
  })

  useEffect(() => {
    if (!src) {
      setState({ status: 'empty', image: null })
      return
    }
    let cancel = false
    setState({ status: 'loading', image: null })
    loadImage(src).then(
      (image) => {
        if (!cancel) setState({ status: 'ready', image })
      },
      () => {
        if (!cancel) setState({ status: 'failed', image: null })
      },
    )
    return () => {
      cancel = true
    }
  }, [src])

  return state
}`,
  drawCover: `function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  w: number,
  h: number,
  offsetX = 0,
  offsetY = 0,
  zoom = 1,
) {
  const iw = image.naturalWidth || image.width || 1
  const ih = image.naturalHeight || image.height || 1
  const scale = Math.max(w / iw, h / ih) * zoom
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(image, (w - dw) / 2 + offsetX, (h - dh) / 2 + offsetY, dw, dh)
}`,
  drawContain: `function drawContain(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  w: number,
  h: number,
  pad = 0,
) {
  const iw = image.naturalWidth || image.width || 1
  const ih = image.naturalHeight || image.height || 1
  const availW = Math.max(1, w - pad * 2)
  const availH = Math.max(1, h - pad * 2)
  const scale = Math.min(availW / iw, availH / ih)
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(image, (w - dw) / 2, (h - dh) / 2, dw, dh)
}`,
  paintRidge: `function paintRidge(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: 0 | 1 | 2 | 3 = 0,
  mode: 'color' | 'depth' = 'color',
) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, mode === 'depth' ? '#111' : variant === 1 ? '#1d2433' : '#8ea4b8')
  sky.addColorStop(1, mode === 'depth' ? '#eee' : '#d9c7b0')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const bands = ['#5e7384', '#3e5564', '#24343f']
  bands.forEach((color, idx) => {
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let x = 0; x <= w; x += 8) {
      const y = h * (0.48 + idx * 0.14) + Math.sin(x * 0.008 + idx + variant) * h * 0.08
      ctx.lineTo(x, y)
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fillStyle = color
    ctx.fill()
  })
}`,
  paintPortrait: `function paintPortrait(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#09090b'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#d7b496'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.42, w * 0.22, h * 0.24, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#2a2622'
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.9, w * 0.44, h * 0.28, 0, 0, Math.PI * 2)
  ctx.fill()
}`,
}

function collectHelpers(requested) {
  const ordered = []
  const seen = new Set()
  const visit = (name) => {
    if (seen.has(name) || !(name in HELPER_SNIPPETS)) return
    seen.add(name)
    for (const dep of HELPER_DEPS[name] ?? []) visit(dep)
    ordered.push(name)
  }
  for (const name of requested) visit(name)
  return ordered
}

/**
 * Transform any src/effects/<id>/index.tsx file into a 100% standalone, zero-internal-import
 * React + TypeScript component ready to copy-paste or write via the CLI.
 */
export function buildStandaloneSource(effectRaw, meta) {
  const reactValues = new Set()
  const reactTypes = new Set()
  const requestedHelpers = new Set()

  const lines = effectRaw.split('\n')
  const kept = []

  for (const line of lines) {
    // Capture React imports (both value and type imports)
    const reactMatch = line.match(/^import\s+(type\s+)?\{([^}]+)\}\s+from\s+'react'/)
    if (reactMatch) {
      const wholeIsType = Boolean(reactMatch[1])
      for (const part of reactMatch[2].split(',')) {
        const trimmed = part.trim()
        if (!trimmed) continue
        if (wholeIsType || trimmed.startsWith('type ')) {
          reactTypes.add(trimmed.replace(/^type\s+/, '').trim())
        } else {
          reactValues.add(trimmed)
        }
      }
      continue
    }

    // Capture internal helper imports so we inline ONLY what this component needs
    const libMatch = line.match(/^import\s+\{([^}]+)\}\s+from\s+'\.\.\/\.\.\/lib\/(scroll|image|artwork)'/)
    if (libMatch) {
      for (const part of libMatch[1].split(',')) {
        const name = part.replace(/^type\s+/, '').trim()
        if (name) requestedHelpers.add(name)
      }
      continue
    }

    // Strip catalog types & photos helper imports
    if (/^import\s+.*from\s+'\.\.\/\.\.\/(types|lib\/photos)'/.test(line)) {
      continue
    }

    kept.push(line)
  }

  // Strip the trailing `export const <id>: EffectDefinition = { ... }` catalog registration block
  let body = kept.join('\n')
  body = body.replace(/\n*export const \w+:\s*EffectDefinition\s*=\s*\{[\s\S]*?\}\s*$/, '')

  // Replace effectArt('<id>') with a clear placeholder path so pasted code runs immediately
  body = body.replace(/effectArt\(['"`][^'"`]+['"`]\)/g, "'/your-image.jpg'")
  body = body.replace(/field = '\/art\/galaxy-field\.jpg'/g, "field = '/your-starfield.jpg'")

  // Resolve transitive helper closure & merge any React hooks/types required by those helpers
  const helpers = collectHelpers(requestedHelpers)
  for (const helper of helpers) {
    const req = HELPER_REACT_IMPORTS[helper]
    if (!req) continue
    for (const v of req.values) reactValues.add(v)
    for (const t of req.types) reactTypes.add(t)
  }

  // Remove any type duplicate if also imported as value
  for (const v of reactValues) reactTypes.delete(v)

  const reactParts = [
    ...[...reactValues].sort(),
    ...[...reactTypes].sort().map((t) => `type ${t}`),
  ]

  const header = [
    `// ${meta.name} — standalone React + TypeScript component`,
    `// Zero external dependencies. Drop into any React 18+ project and pass your own image via \`src\`.`,
    `// Source: https://github.com/anwesh-personal/motion-studio`,
  ].join('\n')

  const importLine = reactParts.length > 0 ? `import { ${reactParts.join(', ')} } from 'react'` : ''
  const helperBlock = helpers.length > 0 ? `\n// --- Self-contained helpers ---\n\n${helpers.map((h) => HELPER_SNIPPETS[h]).join('\n\n')}\n` : ''

  return [header, importLine, helperBlock, body.trim(), ''].filter(Boolean).join('\n\n')
}

export function buildUsageSnippet(meta, hasSrcProp = true) {
  const props = hasSrcProp ? ` src="/your-image.jpg"` : ''
  return `import { ${meta.componentName} } from './${meta.componentName}'

export default function Example() {
  return (
    <div style={{ height: 560 }}>
      <${meta.componentName}${props} />
    </div>
  )
}`
}
