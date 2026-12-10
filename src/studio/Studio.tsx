import { useEffect, useRef, useState } from 'react'
import { driverLabel, effects } from 'motion-studio'
import './studio.css'

const recipe = `1. Add src/effects/<id>/index.tsx
2. Export the component and an EffectDefinition
3. Append that definition in src/catalog.ts

The studio reads the catalog. Nothing else is registered.

export const yourStyle: EffectDefinition = {
  id: "your-style",
  name: "Your style",
  summary: "What a person does, and what the picture does.",
  drivers: ["pointer"],
  componentName: "YourStyle",
  Component: YourStyle,
}`

export function Studio() {
  const [id, setId] = useState(effects[0]?.id ?? '')
  const effect = effects.find((item) => item.id === id) ?? effects[0]
  const stageRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => setReduced(media.matches)
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [])

  useEffect(() => {
    stageRef.current?.scrollTo(0, 0)
  }, [effect?.id])

  if (!effect) {
    return <p className="note">No styles in the catalog.</p>
  }

  const snippet = `import { ${effect.componentName} } from "motion-studio"`
  const View = effect.Component

  async function copySnippet() {
    try {
      await navigator.clipboard.writeText(snippet)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    window.setTimeout(() => setCopyState('idle'), 1400)
  }

  return (
    <div className="app">
      <header className="top">
        <div>
          <h1>Motion Studio</h1>
          <p>Named web effects as components. Drop one into a page, or add the next style to the catalog.</p>
        </div>
        <div className="top-actions">
          <span className="count">{effects.length} styles</span>
          <button className="ghost" type="button" onClick={() => dialogRef.current?.showModal()}>
            Add a style
          </button>
        </div>
      </header>
      <nav className="nav" aria-label="Effects">
        {effects.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-current={item.id === effect.id ? 'true' : undefined}
            onClick={() => setId(item.id)}
          >
            <span className="index">{String(index + 1).padStart(2, '0')}</span>
            <span className="effect-name">{item.name}</span>
            <span className="drivers">{item.drivers.map((driver) => driverLabel[driver]).join(' · ')}</span>
          </button>
        ))}
      </nav>
      <main className="main">
        <div className="meta">
          <div>
            <h2>{effect.name}</h2>
            <p>{effect.summary}</p>
            {reduced ? <p className="note">Reduced motion is on. Idle animation stays still.</p> : null}
          </div>
          <div className="import">
            <code>{snippet}</code>
            <button className="solid" type="button" onClick={copySnippet}>
              {copyState === 'copied' ? 'Copied' : copyState === 'failed' ? 'Copy failed' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="stage" ref={stageRef}>
          <View />
        </div>
      </main>
      <dialog ref={dialogRef} aria-labelledby="add-style-title">
        <h2 id="add-style-title">Add a style</h2>
        <p>A style is one folder plus one line in the catalog. The studio list updates from that catalog.</p>
        <pre className="recipe">{recipe}</pre>
        <div className="dialog-actions">
          <button className="solid" type="button" onClick={() => dialogRef.current?.close()}>
            Close
          </button>
        </div>
      </dialog>
    </div>
  )
}
