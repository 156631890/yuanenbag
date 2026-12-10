import assert from 'node:assert/strict'
import { readFile, access } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { paths, notFoundPaths, seoAudit } from '../.ssr/entry-server.js'

const manifest = JSON.parse(await readFile('dist/.vite/manifest.json', 'utf8'))
const imageManifest = JSON.parse(await readFile('src/responsive-image-manifest.json', 'utf8'))
const imageCandidates = Object.values(imageManifest).flatMap(image=>image.variants.map(variant=>variant.file))
const entry = await readFile(`dist/${manifest['index.html'].file}`, 'utf8')
const editorialIndex = JSON.parse(await readFile('src/editorial-index.json', 'utf8'))
const editorialImages = JSON.parse(await readFile('src/editorial-images.json', 'utf8'))
const editorialRoutes = JSON.parse(await readFile('src/editorial-routes.json', 'utf8'))
assert.deepEqual(editorialRoutes, editorialIndex.map(({ kind, slug }) => ({ kind, slug })), 'Editorial route index is stale.')
const globalMetadataModule = manifest['src/editorial-index.json']
assert(globalMetadataModule?.isDynamicEntry, 'Global archive metadata must remain an on-demand fallback.')
const globalCardImageModule = manifest['src/editorial-images.json']
assert(globalCardImageModule?.isDynamicEntry, 'Global card image index must remain an on-demand fallback.')
assert.equal(editorialIndex.length, seoAudit.editorialArticles.length, 'Editorial metadata index is stale.')
assert.equal(Object.keys(editorialImages).length, editorialIndex.length, 'Editorial image index is stale.')
for (const article of seoAudit.editorialArticles) {
  const { kind, slug, publishedAt, updatedAt, title, description, image } = article
  assert.deepEqual(editorialIndex.find(item => item.slug === slug), { kind, slug, publishedAt, ...(updatedAt ? { updatedAt } : {}), title, description })
  assert.deepEqual(editorialImages[slug], { file: image.file, alt: image.alt })
  assert(!entry.includes(image.file), `Card images must remain in the editorial page module: ${slug}`)
  assert(manifest[`src/articles/${slug}.ts`]?.isDynamicEntry, `Article body must have its own dynamic module: ${slug}`)
  assert(!entry.includes(article.sections[0].paragraphs[0].en), `Article body leaked into the initial script: ${slug}`)
  assert(!entry.includes(article.description.en), `Editorial descriptions leaked into the initial script: ${slug}`)
}
for (const file of imageCandidates) {
  assert(!entry.includes(file), 'The initial script must reuse page image attributes instead of embedding the global image manifest.')
}
const routeModules = ['src/ContainerLinerSections.tsx','src/TrolleyBagSections.tsx','src/WineBagSections.tsx','src/DrumCoverSections.tsx','src/IBCCoverSections.tsx','src/CageCoverSections.tsx','src/BubbleRollSections.tsx','src/PalletCoverSections.tsx','src/InsulationRollSections.tsx','src/CatalogBrowser.tsx','src/Enquiry.tsx','src/ProductSections.tsx','src/ExpandedOrderGuide.tsx','src/ExpandedComparisonGuide.tsx','src/ExpandedIceGuide.tsx']
for (const key of routeModules) {
  assert(manifest[key]?.isDynamicEntry, `Missing separate page module: ${key}`)
  assert.notEqual(manifest[key].file, manifest['index.html'].file)
}
let largestInitialBytes = 0
for (const path of [...paths,...notFoundPaths]) {
  const file = path.endsWith('/404/') ? `dist${path.replace(/404\/$/, '404.html')}` : `dist${path}index.html`
  const html = await readFile(file,'utf8')
  const initialScripts = new Set([
    ...[...html.matchAll(/<script\b[^>]*src="([^"]+\.js)"/g)].map(match=>match[1]),
    ...[...html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*href="([^"]+\.js)"/g)].map(match=>match[1]),
  ])
  assert(![...initialScripts].some(source => source.endsWith(`/${globalCardImageModule.file}`)), `Global card image index preloaded unnecessarily: ${path}`)
  assert(![...initialScripts].some(source => source.endsWith(`/${globalMetadataModule.file}`)), `Global archive metadata preloaded unnecessarily: ${path}`)
  let bytes = 0, gzipBytes = 0
  for (const source of initialScripts) {
    assert(source.startsWith('/') && source.includes('/assets/'), `Unexpected script URL: ${source}`)
    const local = source.slice(source.lastIndexOf('/assets/'))
    await access(`dist${local}`)
    const data = await readFile(`dist${local}`)
    bytes += data.length
    gzipBytes += gzipSync(data,{level:9}).length
  }
  largestInitialBytes = Math.max(largestInitialBytes,bytes)
  assert(bytes <= 700_000, `Initial scripts exceed the 700 kB budget: ${path} (${bytes})`)
  assert(gzipBytes <= 210_000, `Compressed initial scripts exceed the 210 kB budget: ${path}`)
  assert(!html.includes('<!--$!-->'), `Static page content suspended during rendering: ${path}`)
  const article = seoAudit.editorialArticles.find(article => path.endsWith(`/${article.kind === 'guide' ? 'guides' : 'industry-news'}/${article.slug}/`))
  for (const candidate of seoAudit.editorialArticles) {
    const bodyModule = manifest[`src/articles/${candidate.slug}.ts`].file
    assert.equal([...initialScripts].some(source => source.endsWith(`/${bodyModule}`)), candidate === article, `Incorrect article body preload: ${path} (${candidate.slug})`)
  }
  const needed = path.endsWith('/products/insulated-shipping-container-liners/') ? 'src/ContainerLinerSections.tsx'
    : path.endsWith('/products/') ? 'src/CatalogBrowser.tsx'
    : path.endsWith('/products/insulated-pallet-covers/') ? 'src/PalletCoverSections.tsx'
    : path.endsWith('/products/insulated-shopping-trolley-bags/') ? 'src/TrolleyBagSections.tsx'
    : path.endsWith('/products/insulated-wine-bags/') ? 'src/WineBagSections.tsx'
    : path.endsWith('/products/insulated-drum-covers/') ? 'src/DrumCoverSections.tsx'
    : path.endsWith('/products/insulated-ibc-covers/') ? 'src/IBCCoverSections.tsx'
    : path.endsWith('/products/insulated-roll-cage-covers/') ? 'src/CageCoverSections.tsx'
    : path.endsWith('/products/foil-bubble-insulation-rolls/') ? 'src/BubbleRollSections.tsx'
    : path.endsWith('/products/epe-foam-foil-insulation-rolls/') ? 'src/InsulationRollSections.tsx'
    : path.includes('/products/') && !path.includes('/collections/') ? 'src/ProductSections.tsx'
    : path.endsWith('/contact/') ? 'src/Enquiry.tsx'
    : path.endsWith('/guides/custom-bag-order-checklist/') ? 'src/ExpandedOrderGuide.tsx'
    : path.endsWith('/guides/bag-material-comparison/') ? 'src/ExpandedComparisonGuide.tsx'
    : path.endsWith('/guides/ice-pack-selection/') ? 'src/ExpandedIceGuide.tsx'
    : undefined
  for (const key of routeModules) {
    assert.equal([...initialScripts].some(source=>source.endsWith(`/${manifest[key].file}`)), key===needed, `Incorrect page module preload: ${path} (${key})`)
  }
}
const routes = JSON.parse(await readFile('vercel.json','utf8')).routes
const cacheRule = routes.find(route=>route.src?.startsWith('/assets/'))
assert(cacheRule?.continue)
assert.equal(cacheRule.headers['Cache-Control'],'public, max-age=31536000, immutable')
const pattern = new RegExp(`^${cacheRule.src}$`)
for (const module of Object.values(manifest)) {
  assert(pattern.test(`/${module.file}`), `Versioned script is not covered by the cache rule: ${module.file}`)
  for (const css of module.css || []) assert(pattern.test(`/${css}`))
}
assert(!pattern.test('/index.html') && !pattern.test('/assets/app.js'), 'Only versioned assets may receive immutable caching.')
console.log(`Performance checks passed for ${paths.length+notFoundPaths.length} pages: page-specific preloads, complete static content, cache rules and an initial script maximum of ${largestInitialBytes} bytes.`)
