import { use } from 'react'
import { purchaseProfile } from '#purchase-profile'

export function usePurchaseProfile(slug: string) {
  const profile = purchaseProfile(slug)
  return profile instanceof Promise ? use(profile) : profile
}
