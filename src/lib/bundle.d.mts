export interface StandaloneMeta {
  id: string
  name: string
  componentName: string
}

export function buildStandaloneSource(effectRaw: string, meta: StandaloneMeta): string
export function buildUsageSnippet(meta: StandaloneMeta, hasSrcProp?: boolean): string
