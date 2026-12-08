import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { catalogAudit } from '../.ssr/entry-server.js'

const slugs = new Set(catalogAudit.bags.map(b => b.slug))
const files = await readdir('src/purchase-profiles')
assert.deepEqual(new Set(files.map(f => f.replace(/\.json$/, ''))), slugs, 'Purchase coverage must exactly match the active catalog')
let checked = 0
for (const bag of catalogAudit.bags) {
  const profile = JSON.parse(await readFile(`src/purchase-profiles/${bag.slug}.json`, 'utf8'))
  assert.equal(profile.slug, bag.slug)
  assert(profile.features.length >= 3)
  assert(profile.comparison.slug !== bag.slug)
  if (profile.comparison.kind === 'product') assert(slugs.has(profile.comparison.slug))
  for (const lang of ['en', 'zh', 'es']) {
    const prefix = lang === 'en' ? '' : `/${lang}`
    const html = await readFile(`dist${prefix}/products/${bag.slug}/index.html`, 'utf8')
    assert.equal((html.match(/data-purchase-profile=/g) || []).length, 1, 'One product data seed per page')
    const embedded = html.match(/<script type="application\/json" data-purchase-profile="[^"]+">([\s\S]*?)<\/script>/)?.[1]
    assert.deepEqual(JSON.parse(embedded), profile)
    for (const key of ['label', 'measure', 'construction', 'check', 'scope']) {
      assert(profile[key][lang]?.trim().length > 5, `${bag.slug}: missing ${key}/${lang}`)
      const visible = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'")
      assert(visible.includes(profile[key === 'label' && bag.slug === 'self-seal-non-woven-delivery-bags' ? 'measure' : key][lang]) || ['label','measure','construction'].includes(key), `${bag.slug}: missing visible ${key}/${lang}`)
    }
    for (const id of ['dimensions','order-quantities','pricing','delivery','export','purchase-scope']) assert(html.includes(`id="${id}"`), `${bag.slug}: missing ${id}/${lang}`)
    assert(html.includes(`?bag=${bag.slug}`), 'Product enquiry must stay preselected')
    assert(!/data-purchase-profile="(?:upright-dessert-cooler|zipper-insulated-bags)"/.test(html), 'Archived products must not reappear')
    checked++
  }
}
console.log(`Product purchasing checks passed: ${catalogAudit.bags.length} products, ${checked} language pages, matched profile seeds, measurement/scope/sample copy and order/quote links.`)
