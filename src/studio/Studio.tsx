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
    window.setTimeout(() => setState('idle'), 1200)
  }

  const label = state === 'copied' ? done : state === 'failed' ? 'Copy failed' : idle
  return (
    <button type="button" className={quiet ? 'ghost' : 'solid'} onClick={copy}>
      {label}
    </button>
  )
}

export function Studio() {
  const [query, setQuery] = useState('')
  const [driver, setDriver] = useState<EffectDriver | 'all'>('all')
  const [openId, setOpenId] = useState<string | null>(effects[0]?.id ?? null)
  const [cards, setCards] = useState(true)
  const [rail, setRail] = useState(true)
  const [reduced, setReduced] = useState(false)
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
      const matchesDriver = driver === 'all' || effect.drivers.includes(driver)
      const hay = `${effect.name} ${effect.summary}`.toLowerCase()
      return matchesDriver && (needle.length === 0 || hay.includes(needle))
    })
  }, [driver, query])

  const open = effects.find((effect) => effect.id === openId) ?? effects[0]
  const View = open?.Component
  const prompt = open ? aiPrompt(open) : ''

  function choose(id: string) {
    setOpenId(id)
    setCards(false)
  }

  return (
    <div className={rail ? 'shell' : 'shell rail-closed'}>
      <aside className="rail" aria-label="Effects" hidden={!rail}>
        <div className="rail-head">Index</div>
        <div className="rail-list">
          {effects.map((effect, index) => (
            <button
              key={effect.id}
              type="button"
              aria-current={effect.id === open?.id ? 'true' : undefined}
              onClick={() => choose(effect.id)}
            >
              <span>{String(index + 1).padStart(2, '0')}</span>
              <span>
                <strong>
                  {effect.name}
                  {effect.premium ? <i className="premium">Premium</i> : null}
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
            <button type="button" className="ghost icon" aria-pressed={rail} onClick={() => setRail((value) => !value)}>
              {rail ? 'Hide index' : 'Show index'}
            </button>
            <a className="brand" href="https://www.anwe.sh">
              Anwesh Rath
              <span>anwe.sh</span>
            </a>
          </div>
          <div className="title-block">
            <h1>Motion Studio</h1>
            <p>{effects.length} effects. Copy a prompt. Paste it into any project.</p>
          </div>
          <div className="top-actions">
            <button type="button" className="ghost" aria-pressed={cards} onClick={() => setCards(true)}>
              Cards
            </button>
            <button type="button" className="ghost" aria-pressed={!cards} onClick={() => setCards(false)}>
              Effect
            </button>
            <button type="button" className="ghost" onClick={() => dialogRef.current?.showModal()}>
              Add
            </button>
          </div>
        </header>

        {cards ? (
          <div className="board">
            <div className="filters">
              <label>
                Find
                <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or behaviour" />
              </label>
              <div className="chips" role="group" aria-label="Filter by interaction">
                <button type="button" aria-pressed={driver === 'all'} onClick={() => setDriver('all')}>All</button>
                {drivers.map((item) => (
                  <button key={item} type="button" aria-pressed={driver === item} onClick={() => setDriver(item)}>
                    {driverLabel[item]}
                  </button>
                ))}
              </div>
            </div>
            {visible.length === 0 ? <p className="empty">Nothing matches.</p> : null}
            <div className="grid">
              {visible.map((effect) => {
                const index = effects.findIndex((item) => item.id === effect.id)
                return (
                  <article key={effect.id} className={effect.id === open?.id ? 'card current' : 'card'}>
                    <button type="button" className="card-hit" onClick={() => choose(effect.id)}>
                      <img src={imageFor(effect.id)} alt="" />
                      <span className="card-copy">
                        <span className="num">{String(index + 1).padStart(2, '0')}</span>
                        <strong>
                          {effect.name}
                          {effect.premium ? <i className="premium">Premium</i> : null}
                        </strong>
                        <em>{effect.summary}</em>
                      </span>
                    </button>
                    <div className="card-foot">
                      <span>{effect.drivers.map((item) => driverLabel[item]).join(' · ')}</span>
                      <CopyButton text={aiPrompt(effect)} idle="Prompt" done="Copied" quiet />
                    </div>
                  </article>
                )
              })}
            </div>
            {reduced ? <p className="empty">Reduced motion is on. Idle animation stays still.</p> : null}
          </div>
        ) : open && View ? (
          <div className="stage-wrap">
            <div className="stage-bar">
              <div>
                <h2>
                  {open.name}
                  {open.premium ? <i className="premium">Premium</i> : null}
                </h2>
                <p>{open.summary}</p>
              </div>
              <CopyButton text={prompt} idle="Copy prompt" done="Copied" />
            </div>
            <div className="stage">
              <View />
            </div>
            <pre className="prompt">{prompt}</pre>
          </div>
        ) : null}
        <footer className="foot">
          <div>
            <strong>Anwesh Rath</strong>
            <span>Motion Studio</span>
          </div>
          <nav aria-label="Anwesh Rath">
            <a href="https://www.anwe.sh">anwe.sh</a>
            <a href="https://github.com/anweshrath">GitHub</a>
            <a href="https://www.linkedin.com/in/anweshrath">LinkedIn</a>
            <a href="https://aistandards.inc">AI Standards</a>
            <a href="https://aistandards.blog">Blog</a>
          </nav>
        </footer>
      </div>

      <dialog ref={dialogRef} aria-labelledby="add-title">
        <h2 id="add-title">Add an effect</h2>
        <p>One folder, one line in the catalog, one sentence in the prompt file. The index and the cards both read that catalog.</p>
        <pre className="prompt">{`1. src/effects/<id>/index.tsx
2. Append the definition in src/catalog.ts
3. Add one sentence for that id in src/prompts.ts

The copied prompt must stand alone. It must not tell anyone to import this studio.`}</pre>
        <div className="dialog-actions">
          <button type="button" className="solid" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  )
}
