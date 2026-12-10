import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { driverLabel, effects, type EffectDriver } from 'motion-studio'
import { aiPrompt } from '../prompts'
import { imageFor } from '../lib/photos'
import { cliCommand, standaloneCode, usageSnippet } from '../standalone'
import { tipsFor } from '../tips'
import './studio.css'

const drivers: EffectDriver[] = ['pointer', 'time', 'scroll', 'hover', 'drag']
const spotlightIds = ['orbital-graph', 'gesture-particles', 'book-flip', 'sky-tear', 'particle-portrait', 'walk-through-zoom']

const installOptions = [
  {
    id: 'cli',
    label: 'CLI (npx)',
    note: 'Pull any standalone .tsx straight into your repo (shadcn-style, zero runtime deps).',
    cmd: 'npx github:anwesh-personal/motion-studio add book-flip sky-tear',
  },
  {
    id: 'agents',
    label: 'Cursor / Codex / AG',
    note: 'Install the Motion Studio skill & rules for Cursor, Codex, Antigravity & Claude Code.',
    cmd: 'npx github:anwesh-personal/motion-studio init-agent --target all',
  },
  {
    id: 'npm',
    label: 'npm install',
    note: 'Import any of the 55 React components directly as a package.',
    cmd: 'npm install github:anwesh-personal/motion-studio',
  },
  {
    id: 'clone',
    label: 'Run Studio locally',
    note: 'Clone and run this interactive 55-effect studio on localhost.',
    cmd: 'git clone https://github.com/anwesh-personal/motion-studio.git && cd motion-studio && npm i && npm run dev',
  },
] as const

type WorkbenchTab = 'code' | 'cli' | 'prompt' | 'tips'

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

function downloadFile(filename: string, contents: string) {
  const blob = new Blob([contents], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function Studio() {
  const [query, setQuery] = useState('')
  const [driver, setDriver] = useState<EffectDriver | 'all' | 'premium'>('all')
  const [openId, setOpenId] = useState<string>(effects[0]?.id ?? '')
  const [cards, setCards] = useState(true)
  const [rail, setRail] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 960 : true))
  const [reduced, setReduced] = useState(false)
  const [stageKey, setStageKey] = useState(0)
  const [installTab, setInstallTab] = useState<(typeof installOptions)[number]['id']>('cli')
  const [workTab, setWorkTab] = useState<WorkbenchTab>('code')
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  const stats = useMemo(() => {
    const premiumCount = effects.filter((e) => e.premium).length
    const byDriver = drivers.map((d) => ({
      driver: d,
      count: effects.filter((e) => e.drivers.includes(d)).length,
    }))
    const maxDriver = Math.max(1, ...byDriver.map((item) => item.count))
    return { total: effects.length, premiumCount, byDriver, maxDriver }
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
  const code = useMemo(() => (open ? standaloneCode(open) : ''), [open])
  const usage = useMemo(() => (open ? usageSnippet(open) : ''), [open])
  const tips = useMemo(() => (open ? tipsFor(open) : null), [open])
  const activeInstall = installOptions.find((o) => o.id === installTab) ?? installOptions[0]

  function choose(id: string, tab?: WorkbenchTab) {
    setOpenId(id)
    setCards(false)
    setStageKey((k) => k + 1)
    if (tab) setWorkTab(tab)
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
            <p>{effects.length} standalone React effects · Code · CLI · AI Prompts</p>
          </div>
          <div className="top-actions">
            <div className="seg" role="group" aria-label="View mode">
              <button type="button" aria-pressed={cards} onClick={() => setCards(true)}>
                Dashboard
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
            {/* Dashboard Bento Overview */}
            <section className="dash" aria-label="Studio dashboard">
              <div className="dash-card dash-kpis">
                <div className="dash-eyebrow">Catalog Telemetry</div>
                <div className="kpi-grid">
                  <div>
                    <strong>{stats.total}</strong>
                    <span>Effects</span>
                  </div>
                  <div>
                    <strong>{stats.premiumCount}</strong>
                    <span>Premium</span>
                  </div>
                  <div>
                    <strong>0</strong>
                    <span>Runtime Deps</span>
                  </div>
                  <div>
                    <strong>MIT</strong>
                    <span>Open Source</span>
                  </div>
                </div>
                <div className="spotlight">
                  <span>Spotlight</span>
                  <div className="spot-pills">
                    {spotlightIds.map((id) => {
                      const item = effects.find((e) => e.id === id)
                      if (!item) return null
                      return (
                        <button key={id} type="button" onClick={() => choose(id, 'code')}>
                          {item.name} →
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>

              <div className="dash-card dash-install">
                <div className="dash-head">
                  <div className="dash-eyebrow">Install Anywhere · Manual or AI</div>
                  <div className="mini-tabs" role="tablist">
                    {installOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        role="tab"
                        aria-selected={installTab === opt.id}
                        onClick={() => setInstallTab(opt.id)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <p className="dash-note">{activeInstall.note}</p>
                <div className="cmd-row">
                  <code>{activeInstall.cmd}</code>
                  <CopyButton text={activeInstall.cmd} idle="Copy" done="Copied!" />
                </div>
              </div>

              <div className="dash-card dash-bars">
                <div className="dash-eyebrow">Interaction Mix · Click to Filter</div>
                <div className="bar-list">
                  {stats.byDriver.map(({ driver: d, count }) => {
                    const active = driver === d
                    return (
                      <button
                        key={d}
                        type="button"
                        className={active ? 'bar-row active' : 'bar-row'}
                        onClick={() => setDriver(active ? 'all' : d)}
                      >
                        <span className="bar-name">{driverLabel[d]}</span>
                        <span className="bar-track">
                          <span className="bar-fill" style={{ width: `${Math.round((count / stats.maxDriver) * 100)}%` }} />
                        </span>
                        <span className="bar-val">{count}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            {/* Filter Bar */}
            <div className="filters">
              <label className="search">
                <span>Search</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Filter ${effects.length} effects by name or feel...`}
                />
              </label>
              <div className="chips" role="group" aria-label="Filter by interaction">
                <button type="button" aria-pressed={driver === 'all'} onClick={() => setDriver('all')}>
                  All ({effects.length})
                </button>
                <button type="button" className="chip-pro" aria-pressed={driver === 'premium'} onClick={() => setDriver('premium')}>
                  Premium ({stats.premiumCount})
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
                      <div className="card-actions">
                        <button type="button" className="ghost small" onClick={() => choose(effect.id, 'code')}>
                          Code
                        </button>
                        <CopyButton text={aiPrompt(effect)} idle="Prompt" done="Copied" quiet />
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
            {reduced ? <p className="empty">Reduced motion is active. Idle loops stay calm.</p> : null}
          </div>
        ) : open && View ? (
          <div className="stage-shell">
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
                  <CopyButton text={code} idle="Copy .tsx" done="Copied!" />
                </div>
              </div>
              <div className="stage">
                <View key={`${open.id}-${stageKey}`} />
              </div>
            </div>

            {/* 4-Tab Developer & AI Workbench */}
            <section className="workbench" aria-label="Use and customize this effect">
              <div className="wb-bar">
                <div className="mini-tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={workTab === 'code'} onClick={() => setWorkTab('code')}>
                    Standalone Code (.tsx)
                  </button>
                  <button type="button" role="tab" aria-selected={workTab === 'cli'} onClick={() => setWorkTab('cli')}>
                    CLI &amp; Agents
                  </button>
                  <button type="button" role="tab" aria-selected={workTab === 'prompt'} onClick={() => setWorkTab('prompt')}>
                    Prompt for AI
                  </button>
                  <button type="button" role="tab" aria-selected={workTab === 'tips'} onClick={() => setWorkTab('tips')}>
                    Customize &amp; Tips
                  </button>
                </div>

                <div className="wb-actions">
                  {workTab === 'code' ? (
                    <>
                      <button
                        type="button"
                        className="ghost small"
                        onClick={() => downloadFile(`${open.componentName}.tsx`, code)}
                      >
                        Download {open.componentName}.tsx
                      </button>
                      <CopyButton text={code} idle="Copy full .tsx" done="Copied!" />
                    </>
                  ) : workTab === 'cli' ? (
                    <CopyButton text={cliCommand(open)} idle="Copy CLI command" done="Copied!" />
                  ) : workTab === 'prompt' ? (
                    <CopyButton text={prompt} idle="Copy AI prompt" done="Copied!" />
                  ) : null}
                </div>
              </div>

              {workTab === 'code' ? (
                <div className="wb-body">
                  <div className="wb-split">
                    <div className="wb-block">
                      <div className="wb-label">
                        <span>1. Quick Usage</span>
                        <CopyButton text={usage} idle="Copy usage" done="Copied" quiet />
                      </div>
                      <pre className="code-box compact">{usage}</pre>
                    </div>
                    <div className="wb-block">
                      <div className="wb-label">
                        <span>2. Or pull via CLI (zero deps)</span>
                        <CopyButton text={cliCommand(open)} idle="Copy CLI" done="Copied" quiet />
                      </div>
                      <pre className="code-box compact">{`${cliCommand(open)}\n# Writes src/components/motion/${open.componentName}.tsx`}</pre>
                    </div>
                  </div>
                  <div className="wb-block">
                    <div className="wb-label">
                      <span>{open.componentName}.tsx — 100% standalone, zero internal imports</span>
                      <span className="muted-tag">{code.split('\n').length} lines</span>
                    </div>
                    <pre className="code-box">{code}</pre>
                  </div>
                </div>
              ) : workTab === 'cli' ? (
                <div className="wb-body">
                  <div className="wb-split">
                    <div className="wb-block">
                      <div className="wb-label">
                        <span>CLI — Add this component</span>
                        <CopyButton text={cliCommand(open)} idle="Copy" done="Copied" quiet />
                      </div>
                      <pre className="code-box compact">{`${cliCommand(open)}\n\n# Custom folder (Next.js / Remix / Vite):\n${cliCommand(open)} --dir components/motion`}</pre>
                    </div>
                    <div className="wb-block">
                      <div className="wb-label">
                        <span>Cursor · Codex · Antigravity · Claude Code</span>
                        <CopyButton text="npx github:anwesh-personal/motion-studio init-agent --target all" idle="Copy" done="Copied" quiet />
                      </div>
                      <pre className="code-box compact">{`# Teach your AI IDE all 55 effects + rules:\nnpx github:anwesh-personal/motion-studio init-agent --target all\n\n# Then ask your agent:\n"Add ${open.name} to my hero section using /hero.jpg"`}</pre>
                    </div>
                  </div>
                  <div className="wb-block">
                    <div className="wb-label">
                      <span>Direct npm install from GitHub</span>
                      <CopyButton text="npm install github:anwesh-personal/motion-studio" idle="Copy" done="Copied" quiet />
                    </div>
                    <pre className="code-box compact">{`npm install github:anwesh-personal/motion-studio\n\nimport { ${open.componentName} } from 'motion-studio'`}</pre>
                  </div>
                </div>
              ) : workTab === 'prompt' ? (
                <div className="wb-body">
                  <p className="dash-note">
                    Paste this into Cursor, Codex, Antigravity, Claude Code, v0, or ChatGPT. It builds the effect from scratch with zero dependency on Motion Studio.
                  </p>
                  <pre className="code-box">{prompt}</pre>
                </div>
              ) : tips ? (
                <div className="wb-body tips-grid">
                  <div className="wb-block">
                    <div className="wb-label"><span>Props</span></div>
                    <div className="prop-list">
                      {tips.props.map((p) => (
                        <code key={p} className="prop-pill">{p}</code>
                      ))}
                    </div>
                    <div className="wb-label" style={{ marginTop: 16 }}><span>Best used for</span></div>
                    <p className="dash-note" style={{ margin: 0 }}>{tips.bestFor}</p>
                  </div>
                  <div className="wb-block">
                    <div className="wb-label"><span>Customization ideas &amp; pro tips</span></div>
                    <ul className="tip-list">
                      {tips.ideas.map((idea, idx) => (
                        <li key={idx}>{idea}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </section>
          </div>
        ) : null}

        <footer className="foot">
          <div>
            <strong>Anwesh Rath</strong>
            <span>Motion Studio · {effects.length} zero-dependency interactive web effects</span>
          </div>
          <nav aria-label="Anwesh Rath links">
            <a href="https://github.com/anwesh-personal/motion-studio" target="_blank" rel="noreferrer">★ Star Repo</a>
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
        <p>One folder, one registration line in the catalog, one prompt sentence. The sidebar index, dashboard, cards, standalone bundler, and CLI all pick it up automatically.</p>
        <pre className="code-box compact">{`1. Create src/effects/<id>/index.tsx
2. Register it in src/catalog.ts
3. Add its mechanism line in src/prompts.ts (and tips in src/tips.ts)
4. Place its matching art at public/art/<id>.jpg`}</pre>
        <div className="dialog-actions">
          <button type="button" className="solid" onClick={() => dialogRef.current?.close()}>Close</button>
        </div>
      </dialog>
    </div>
  )
}
