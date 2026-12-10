import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react'
import { driverLabel, effects, type EffectDriver } from 'motion-studio'
import { aiPrompt } from '../prompts'
import { imageFor } from '../lib/photos'
import { downloadSocialCard, effectShareUrl, renderSocialCard, shareCopy, socialLinks } from '../share'
import { cliCommand, standaloneCode, usageSnippet } from '../standalone'
import { tipsFor } from '../tips'
import { Logo } from './Logo'
import './studio.css'

const drivers: EffectDriver[] = ['pointer', 'time', 'scroll', 'hover', 'drag']
const featuredIds = ['villa-tour', 'orbital-graph', 'gesture-particles', 'neural-loom', 'xray-scanner', 'celestial-horizon']
const HOME_TITLE = 'Motion Studio — Anwesh Rath'

function initialSelection(): { id: string; cards: boolean } {
  const fallback = effects[0]?.id ?? ''
  if (typeof window === 'undefined') return { id: fallback, cards: true }
  const id = new URLSearchParams(window.location.search).get('effect')
  if (id && effects.some((effect) => effect.id === id)) return { id, cards: false }
  return { id: fallback, cards: true }
}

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
    note: 'Import any of the 72 React components directly as a package.',
    cmd: 'npm install github:anwesh-personal/motion-studio',
  },
  {
    id: 'clone',
    label: 'Run Studio locally',
    note: 'Clone and run this interactive 72-effect studio on localhost.',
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
  const [boot] = useState(initialSelection)
  const [query, setQuery] = useState('')
  const [driver, setDriver] = useState<EffectDriver | 'all' | 'premium'>('all')
  const [openId, setOpenId] = useState(boot.id)
  const [cards, setCards] = useState(boot.cards)
  const [rail, setRail] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 960 : true))
  const [reduced, setReduced] = useState(false)
  const [stageKey, setStageKey] = useState(0)
  const [installTab, setInstallTab] = useState<(typeof installOptions)[number]['id']>('cli')
  const [workTab, setWorkTab] = useState<WorkbenchTab>('code')
  const [shareId, setShareId] = useState<string | null>(null)
  const [shareNonce, setShareNonce] = useState(0)
  const [canShare, setCanShare] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const shareRef = useRef<HTMLDialogElement>(null)
  const shareCanvasRef = useRef<HTMLCanvasElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  function resetScroll() {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
    if (document.scrollingElement) document.scrollingElement.scrollTop = 0
    if (mainRef.current) {
      mainRef.current.scrollTop = 0
      mainRef.current.scrollLeft = 0
    }
    if (stageRef.current) {
      stageRef.current.scrollTop = 0
      stageRef.current.scrollLeft = 0
    }
    mainRef.current?.querySelectorAll<HTMLElement>('.code-box').forEach((el) => {
      el.scrollTop = 0
      el.scrollLeft = 0
    })
  }

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    setCanShare(typeof navigator.share === 'function')
  }, [])

  useLayoutEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    const active = document.activeElement
    if (
      active instanceof HTMLElement &&
      active !== document.body &&
      active.tagName !== 'INPUT' &&
      active.tagName !== 'TEXTAREA' &&
      !active.closest('dialog')
    ) {
      active.blur()
    }
    resetScroll()
    const frame = requestAnimationFrame(resetScroll)
    return () => cancelAnimationFrame(frame)
  }, [openId, cards, stageKey])

  useEffect(() => {
    if (!cards) {
      const current = effects.find((effect) => effect.id === openId)
      if (current) document.title = `${current.name} — Motion Studio`
    }
    const onPop = () => {
      const id = new URLSearchParams(window.location.search).get('effect')
      const found = id ? effects.find((effect) => effect.id === id) : undefined
      if (found) {
        setOpenId(found.id)
        setCards(false)
        setStageKey((k) => k + 1)
        document.title = `${found.name} — Motion Studio`
      } else {
        setCards(true)
        document.title = HOME_TITLE
      }
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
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
  const featured = featuredIds
    .map((id) => effects.find((effect) => effect.id === id))
    .filter((effect): effect is NonNullable<typeof effect> => Boolean(effect))
  const shareEffect = effects.find((effect) => effect.id === shareId) ?? null
  const shareUrls = shareEffect ? effectShareUrl(shareEffect) : null
  const shareIntents = shareEffect ? socialLinks(shareEffect) : null

  function choose(id: string, tab?: WorkbenchTab) {
    const effect = effects.find((item) => item.id === id)
    if (!effect) return
    setOpenId(effect.id)
    setCards(false)
    setStageKey((k) => k + 1)
    if (tab) setWorkTab(tab)
    if (window.innerWidth < 960) setRail(false)
    window.history.replaceState(null, '', '?effect=' + effect.id)
    document.title = `${effect.name} — Motion Studio`
  }

  function showDashboard() {
    const already = cards
    setCards(true)
    window.history.replaceState(null, '', window.location.pathname)
    document.title = HOME_TITLE
    if (already) resetScroll()
  }

  function goHome() {
    const already = cards
    setCards(true)
    window.history.replaceState(null, '', '/')
    document.title = HOME_TITLE
    if (already) resetScroll()
  }

  function step(delta: number) {
    const next = effects[(openIndex + delta + effects.length) % effects.length]
    if (next) choose(next.id)
  }

  function openShare(id: string) {
    setShareId(id)
    setShareNonce((n) => n + 1)
  }

  async function nativeShare() {
    if (!shareEffect || !navigator.share) return
    const urls = effectShareUrl(shareEffect)
    try {
      await navigator.share({
        title: `${shareEffect.name} — Motion Studio`,
        text: shareCopy(shareEffect),
        url: urls.canonical,
      })
    } catch {
      /* dismissed */
    }
  }

  useEffect(() => {
    if (!shareEffect || shareNonce === 0) return
    const dialog = shareRef.current
    if (dialog && !dialog.open) dialog.showModal()
    const canvas = shareCanvasRef.current
    if (!canvas) return
    const id = shareEffect.id
    let alive = true
    void renderSocialCard(canvas, shareEffect, () => alive && id === shareEffect.id)
    return () => {
      alive = false
    }
  }, [shareEffect, shareNonce])

  useEffect(() => {
    if (cards) return
    const onKey = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (shareRef.current?.open || dialogRef.current?.open) return
      if (event.key === 'ArrowRight') step(1)
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'Escape') showDashboard()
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

      <div className="main" ref={mainRef}>
        <header className="top">
          <div className="top-left">
            <button type="button" className="brand-lockup" onClick={goHome} aria-label="Motion Studio, back to dashboard">
              <Logo />
              <span className="brand-type">
                <strong>Motion Studio</strong>
                <em>by Anwesh Rath</em>
              </span>
            </button>
            <button type="button" className="ghost" aria-pressed={rail} onClick={() => setRail((value) => !value)}>
              {rail ? 'Hide index' : 'Index'}
            </button>
          </div>
          <div className="top-actions">
            <div className="seg" role="group" aria-label="View mode">
              <button type="button" aria-pressed={cards} onClick={showDashboard}>
                Dashboard
              </button>
              <button
                type="button"
                aria-pressed={!cards}
                onClick={() => {
                  if (cards && open) choose(open.id)
                  else resetScroll()
                }}
              >
                Stage
              </button>
            </div>
            <a className="ghost" href="https://github.com/anwesh-personal/motion-studio" target="_blank" rel="noreferrer">
              ★ GitHub
            </a>
            <button type="button" className="ghost" onClick={() => dialogRef.current?.showModal()}>
              Add
            </button>
          </div>
        </header>

        {cards ? (
          <div className="board">
            <header className="hero">
              <div className="hero-glow" aria-hidden="true" />
              <p className="dash-eyebrow">Creative coding catalog</p>
              <h1>Motion Studio</h1>
              <p>Standalone React + TypeScript effects. Copy the component, install with one command, or hand the prompt to an agent.</p>
              <div className="stat-pills">
                <span>{stats.total} Effects</span>
                <span>{stats.premiumCount} Premium</span>
                <span>0 Runtime Deps</span>
                <span>v1.1.0 · MIT</span>
              </div>
            </header>

            <section className="bento" aria-label="Featured effects and install">
              <div className="dash-card feature-card">
                <div className="dash-eyebrow">Featured</div>
                <div className="feature-grid">
                  {featured.map((effect) => (
                    <button key={effect.id} type="button" className="feature-tile" onClick={() => choose(effect.id)}>
                      <img src={imageFor(effect.id)} alt="" />
                      <span>{effect.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="dash-card dash-install">
                <div className="dash-eyebrow">Install</div>
                <div className="mini-tabs" role="tablist" aria-label="Install method">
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
                <p className="dash-note">{activeInstall.note}</p>
                <div className="cmd-row">
                  <code>{activeInstall.cmd}</code>
                  <CopyButton text={activeInstall.cmd} idle="Copy" done="Copied!" />
                </div>
                <div className="dash-eyebrow mix-label">Interaction</div>
                <div className="mix" role="group" aria-label="Filter by interaction">
                  {stats.byDriver.map(({ driver: d, count }) => {
                    const active = driver === d
                    return (
                      <button
                        key={d}
                        type="button"
                        className={active ? 'mix-pill active' : 'mix-pill'}
                        aria-pressed={active}
                        onClick={() => setDriver(active ? 'all' : d)}
                      >
                        <span className="mix-top">
                          <span>{driverLabel[d]}</span>
                          <span className="mix-val">{count}</span>
                        </span>
                        <span className="mix-track" aria-hidden="true">
                          <span className="mix-fill" style={{ width: `${Math.round((count / stats.maxDriver) * 100)}%` }} />
                        </span>
                      </button>
                    )
                  })}
                </div>
              </div>
            </section>

            <div className="filters">
              <label className="search">
                <span>Search</span>
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={`Filter ${effects.length} effects`}
                />
              </label>
              <div className="chips" role="group" aria-label="Catalog scope">
                <button type="button" aria-pressed={driver === 'all'} onClick={() => setDriver('all')}>
                  All ({effects.length})
                </button>
                <button type="button" className="chip-pro" aria-pressed={driver === 'premium'} onClick={() => setDriver('premium')}>
                  Premium ({stats.premiumCount})
                </button>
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
                        <button type="button" className="ghost small" onClick={() => openShare(effect.id)}>
                          Share
                        </button>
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
                  <button type="button" className="ghost" onClick={() => openShare(open.id)}>
                    Share
                  </button>
                  <CopyButton text={code} idle="Copy .tsx" done="Copied!" />
                </div>
              </div>
              <div className="stage" ref={stageRef}>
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
                      <pre className="code-box compact">{`# Teach your AI IDE all 72 effects + rules:\nnpx github:anwesh-personal/motion-studio init-agent --target all\n\n# Then ask your agent:\n"Add ${open.name} to my hero section using /hero.jpg"`}</pre>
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

      <dialog ref={shareRef} className="share-dialog" aria-labelledby="share-title">
        {shareEffect && shareUrls && shareIntents ? (
          <>
            <div className="share-head">
              <div>
                <p className="dash-eyebrow">Share</p>
                <h2 id="share-title">{shareEffect.name}</h2>
                <p>{shareEffect.summary}</p>
              </div>
              <button type="button" className="ghost" onClick={() => shareRef.current?.close()}>
                Close
              </button>
            </div>
            <canvas
              ref={shareCanvasRef}
              className="share-canvas"
              width={1200}
              height={630}
              aria-label={`${shareEffect.name} social preview, 1200 by 630`}
            />
            <p className="share-meta">1200×630 social card</p>
            {shareUrls.local ? (
              <p className="dash-note">Social buttons use the GitHub repo. Copy Link keeps this page’s ?effect= URL.</p>
            ) : null}
            <div className="share-link">
              <code>{shareUrls.deepLink}</code>
            </div>
            <div className="share-actions">
              <button type="button" className="solid" onClick={() => void downloadSocialCard(shareEffect)}>
                Download PNG Card
              </button>
              <CopyButton text={shareUrls.deepLink} idle="Copy Link" done="Copied" />
              <CopyButton text={shareCopy(shareEffect)} idle="Copy Post Text" done="Copied" />
            </div>
            <div className="share-social">
              <a className="ghost" href={shareIntents.x} target="_blank" rel="noreferrer">X</a>
              <a className="ghost" href={shareIntents.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              <a className="ghost" href={shareIntents.reddit} target="_blank" rel="noreferrer">Reddit</a>
              <a className="ghost" href={shareIntents.whatsapp} target="_blank" rel="noreferrer">WhatsApp</a>
              {canShare ? (
                <button type="button" className="ghost" onClick={() => void nativeShare()}>
                  Share…
                </button>
              ) : null}
            </div>
          </>
        ) : (
          <h2 id="share-title">Share</h2>
        )}
      </dialog>
    </div>
  )
}
