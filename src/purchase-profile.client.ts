import type { PurchaseProfile } from './purchase-profile-types'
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
  // Only client-side previews without server HTML need the loader map.
  const pending = import('./purchase-profile-loader').then(m=>m.loadProfile(slug))
  cache.set(slug, pending)
  return pending
}
