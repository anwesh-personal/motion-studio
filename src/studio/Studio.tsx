import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { driverLabel, effects, type EffectDriver } from 'motion-studio'
import { aiPrompt } from '../prompts'
import { imageFor } from '../lib/photos'
import './studio.css'

const drivers: EffectDriver[] = ['scroll', 'pointer', 'drag', 'hover', 'time']

function CopyButton({ text, idle, done, quiet = false }: { text: string; idle: string; done: string; quiet?: boolean }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function copy(event: MouseEvent) {
    event.stopPropagation()
    try {
      await navigator.clipboard.writeText(text)
      setState('copied')
    } catch {
      setState('failed')
    }
    window.setTimeout(() => setState('idle'), 1400)
  }

  const label = state === 'copied' ? done : state === 'failed' ? 'Failed' : idle
  return (
    <button type="button" className={quiet ? 'ghost small' : 'solid'} onClick={copy}>
      {label}
    </button>
  )
}

export function Studio() {
  const [query, setQuery] = useState('')
  const [driver, setDriver] = useState<EffectDriver | 'all' | 'premium'>('all')
  const [openId, setOpenId] = useState<string>(effects[0]?.id ?? '')
  const [cards, setCards] = useState(true)
  const [rail, setRail] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 960 : true))
  const [reduced, setReduced] = useState(false)
  const [stageKey, setStageKey] = useState(0)
  const [showPrompt, setShowPrompt] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return effects.filter((effect) => {
      const matchesDriver =
        driver === 'all' ? true : driver === 'premium' ? Boolean(effect.premium) : effect.drivers.includes(driver)
      const hay = `${effect.name} ${effect.summary} ${effect.id}`.toLowerCase()
      return matchesDriver && (needle.length === 0 || hay.includes(needle))
    })
  }, [driver, query])

  const openIndex = Math.max(0, effects.findIndex((effect) => effect.id === openId))
  const open = effects[openIndex] ?? effects[0]
  const View = open?.Component
  const prompt = open ? aiPrompt(open) : ''

  function choose(id: string) {
    setOpenId(id)
    setCards(false)
    setStageKey((k) => k + 1)
    if (window.innerWidth < 960) setRail(false)
  }

  function step(delta: number) {
    const next = effects[(openIndex + delta + effects.length) % effects.length]
    if (next) choose(next.id)
  }

  useEffect(() => {
    if (cards) return
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'Escape') setCards(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className={rail ? 'shell' : 'shell rail-closed'}>
      {rail ? <div className="scrim" aria-hidden="true" onClick={() => setRail(false)} /> : null}
      <aside className="rail" aria-label="Effects index" hidden={!rail}>
        <div className="rail-head">
          <span>Index · {effects.length}</span>
          <button type="button" className="rail-close" onClick={() => setRail(false)} aria-label="Close index">
            ×
          </button>
        </div>
        <div className="rail-list">
          {effects.map((effect, index) => (
            <button
              key={effect.id}
              type="button"
              aria-current={effect.id === open?.id && !cards ? 'true' : undefined}
              onClick={() => choose(effect.id)}
            >
              <span className="idx">{String(index + 1).padStart(2, '0')}</span>
              <span>
                <strong>
                  {effect.name}
                  {effect.premium ? <i className="premium">Pro</i> : null}
                </strong>
                <em>{effect.drivers.map((item) => driverLabel[item]).join(' · ')}</em>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <div className="main">
        <header className="top">
          <div className="top-left">
            <button type="button" className="ghost" aria-pressed={rail} onClick={() => setRail((value) => !value)}>
              {rail ? 'Hide index' : 'Index'}
            </button>
            <a className="brand" href="https://www.anwe.sh" target="_blank" rel="noreferrer">
              Anwesh Rath
              <span>anwe.sh</span>
            </a>
          </div>
          <div className="title-block">
            <h1>Motion Studio</h1>
            <p>{effects.length} interactive web effects · Copy standalone IDE prompts</p>
          </div>
          <div className="top-actions">
            <div className="seg" role="group" aria-label="View mode">
              <button type="button" aria-pressed={cards} onClick={() => setCards(true)}>
                Cards
              </button>
              <button type="button" aria-pressed={!cards} onClick={() => setCards(false)}>
                Stage
              </button>
            </div>
            <button type="button" className="ghost" onClick={() => dialogRef.current?.showModal()}>
              Add
            </button>
          </div>
        </header>

        {cards ? (
          <div className="board">
            <div className="filters">
              <label className="search">
                <span>Search</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Filter 55 effects by name or feel..."
                />
              </label>
              <div className="chips" role="group" aria-label="Filter by interaction">
                <button type="button" aria-pressed={driver === 'all'} onClick={() => setDriver('all')}>
                  All ({effects.length})
                </button>
                <button type="button" className="chip-pro" aria-pressed={driver === 'premium'} onClick={() => setDriver('premium')}>
                  Premium
                </button>
                {drivers.map((item) => (
                  <button key={item} type="button" aria-pressed={driver === item} onClick={() => setDriver(item)}>
                    {driverLabel[item]}
                  </button>
                ))}
              </div>
            </div>
            {visible.length === 0 ? <p className="empty">No effects match that filter.</p> : null}
            <div className="grid">
              {visible.map((effect) => {
                const index = effects.findIndex((item) => item.id === effect.id)
                return (
                  <article key={effect.id} className={effect.id === open?.id ? 'card current' : 'card'}>
                    <button type="button" className="card-hit" onClick={() => choose(effect.id)}>
                      <div className="card-media">
                        <img src={imageFor(effect.id)} alt="" loading="lazy" />
                      </div>
                      <span className="card-copy">
                        <span className="card-meta">
                          <span className="num">{String(index + 1).padStart(2, '0')}</span>
                          {effect.premium ? <i className="premium">Premium</i> : null}
                        </span>
                        <strong>{effect.name}</strong>
                        <em>{effect.summary}</em>
                      </span>
                    </button>
                    <div className="card-foot">
                      <span>{effect.drivers.map((item) => driverLabel[item]).join(' · ')}</span>
                      <CopyButton text={aiPrompt(effect)} idle="Prompt for AI" done="Copied" quiet />
                    </div>
                  </article>
                )
              })}
            </div>
            {reduced ? <p className="empty">Reduced motion is active. Idle loops stay calm.</p> : null}
          </div>
        ) : open && View ? (
          <div className="stage-wrap">
            <div className="stage-bar">
              <div className="stage-title">
                <span className="num">{String(openIndex + 1).padStart(2, '0')} / {effects.length}</span>
                <div>
                  <h2>
                    {open.name}
                    {open.premium ? <i className="premium">Premium</i> : null}
                  </h2>
                  <p>{open.summary}</p>
                </div>
              </div>
              <div className="stage-controls">
                <button type="button" className="ghost" onClick={() => step(-1)} title="Previous effect (Left arrow)">
                  ← Prev
                </button>
                <button type="button" className="ghost" onClick={() => step(1)} title="Next effect (Right arrow)">
                  Next →
                </button>
                <button type="button" className="ghost" onClick={() => setStageKey((k) => k + 1)}>
                  Replay
                </button>
                <button type="button" className="ghost" aria-pressed={showPrompt} onClick={() => setShowPrompt((v) => !v)}>
                  {showPrompt ? 'Hide prompt' : 'View prompt'}
                </button>
                <CopyButton text={prompt} idle="Copy AI prompt" done="Copied!" />
              </div>
            </div>
            <div className="stage">
              <View key={`${open.id}-${stageKey}`} />
            </div>
            {showPrompt ? <pre className="prompt">{prompt}</pre> : null}
          </div>
        ) : null}

        <footer className="foot">
          <div>
            <strong>Anwesh Rath</strong>
            <span>Motion Studio · Modular web-effect library</span>
          </div>
          <nav aria-label="Anwesh Rath links">
            <a href="https://www.anwe.sh" target="_blank" rel="noreferrer">anwe.sh</a>
            <a href="https://github.com/anweshrath" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/anweshrath" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://aistandards.inc" target="_blank" rel="noreferrer">AI Standards</a>
            <a href="https://aistandards.blog" target="_blank" rel="noreferrer">Blog</a>
          </nav>
        </footer>
      </div>

      <dialog ref={dialogRef} aria-labelledby="add-title">
        <h2 id="add-title">Add an effect</h2>
        <p>One folder, one registration line in the catalog, one prompt sentence. Both the sidebar index and the card gallery pick it up automatically.</p>
        <pre className="prompt">{`1. Create src/effects/<id>/index.tsx
2. Register it in src/catalog.ts
3. Add its mechanism line in src/prompts.ts
4. Place its matching art at public/art/<id>.jpg

Every prompt must stand alone and never depend on Motion Studio.`}</pre>
        <div className="dialog-actions">
          <button type="button" className="solid" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  )
}
