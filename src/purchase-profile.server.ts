import type { PurchaseProfile } from './purchase-profile-types'
const profiles = import.meta.glob<PurchaseProfile>('./purchase-profiles/*.json', { eager: true, import: 'default' })

export function purchaseProfile(slug: string): PurchaseProfile | Promise<PurchaseProfile> {
  const profile = profiles[`./purchase-profiles/${slug}.json`]
  if (!profile) throw new Error(`Missing product purchase profile: ${slug}`)
  return profile
}
