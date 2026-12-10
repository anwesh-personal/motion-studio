/** One picture per effect. The card and the effect use this same file. */
export function effectArt(id: string): string {
  return `/art/${id}.jpg`
}

export function imageFor(id: string): string {
  return effectArt(id)
}
