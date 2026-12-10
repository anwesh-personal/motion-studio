import type { EffectDefinition } from './types'
import { buildStandaloneSource, buildUsageSnippet } from './lib/bundle.mjs'

const rawEffects = import.meta.glob('./effects/*/index.tsx', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

export function standaloneCode(effect: EffectDefinition): string {
  const key = `./effects/${effect.id}/index.tsx`
  const raw = rawEffects[key]
  if (!raw) return `// Source not found for ${effect.id}`
  return buildStandaloneSource(raw, {
    id: effect.id,
    name: effect.name,
    componentName: effect.componentName,
  })
}

export function usageSnippet(effect: EffectDefinition): string {
  const key = `./effects/${effect.id}/index.tsx`
  const raw = rawEffects[key] ?? ''
  const hasSrc = /\bsrc\b\s*[?=:]/.test(raw)
  return buildUsageSnippet(
    { id: effect.id, name: effect.name, componentName: effect.componentName },
    hasSrc,
  )
}

export function cliCommand(effect: EffectDefinition): string {
  return `npx github:anwesh-personal/motion-studio add ${effect.id}`
}
