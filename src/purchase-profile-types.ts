import type { Text } from './data'

export type PurchaseProfile = {
  slug: string
  family: string
  english: {name:string;material:string;question:string;answer:string;request:string;illustrated?:boolean}
  intro: Text
  label: Text
  measure: Text
  check: Text
  scope: Text
  construction: Text
  features: { title: Text; body: Text }[]
  orderCondition?: Text
  quote?: Text
  quoteLink?: { path: string; label: Text }
  comparison: { slug: string; kind: string; reason: Text }
}
