import type { PurchaseProfile } from './purchase-profile-types'
const loaders = import.meta.glob<PurchaseProfile>('./purchase-profiles/*.json', { import: 'default' })
export function loadProfile(slug:string) {
  const load=loaders[`./purchase-profiles/${slug}.json`]
  if(!load) throw new Error(`Missing product purchase profile: ${slug}`)
  return load()
}
