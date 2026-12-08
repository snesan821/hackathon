/** True when the app runs on bundled sample data with no accounts or database. */
export function isMockMode(): boolean {
  return process.env.RALLYPOINT_MOCK_MODE === 'true'
}

/** Where "browse" links go: the sample board in mock mode, the real Discover page otherwise. */
export function boardHref(query?: string): string {
  const base = isMockMode() ? '/demo' : '/discover'
  return query ? base + '?' + query : base
}
