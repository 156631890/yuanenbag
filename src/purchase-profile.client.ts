import type { PurchaseProfile } from './purchase-profile-types'
const loaders = import.meta.glob<PurchaseProfile>('./purchase-profiles/*.json', { import: 'default' })
const cache = new Map<string, PurchaseProfile | Promise<PurchaseProfile>>()

export function purchaseProfile(slug: string): PurchaseProfile | Promise<PurchaseProfile> {
  const cached = cache.get(slug)
  if (cached) return cached
  // Reuse this page's server-rendered copy instead of loading the entire catalog.
  const seed = document.querySelector<HTMLScriptElement>(`script[data-purchase-profile="${slug}"]`)
  if (seed) {
    const profile = JSON.parse(seed.textContent || '{}') as PurchaseProfile
    if (profile.slug === slug && profile.measure?.en) {
      cache.set(slug, profile)
      return profile
    }
  }
  const load = loaders[`./purchase-profiles/${slug}.json`]
  if (!load) throw new Error(`Missing product purchase profile: ${slug}`)
  // A suspended render must keep receiving the same promise on every retry.
  const pending = load()
  cache.set(slug, pending)
  return pending
}
