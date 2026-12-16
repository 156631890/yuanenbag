import { readdir, readFile, access } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import assert from 'node:assert/strict'
import { loadEnv } from 'vite'
import { isIndexable } from './indexing.mjs'
import { imageSize,productImageFile,paths, notFoundPaths, catalogAudit, documentationAudit } from '../.ssr/entry-server.js'

const orders=JSON.parse(await readFile('src/order-notes.json','utf8'))
assert.equal(orders.length,8)
const orderHub=await readFile('dist/customization/index.html','utf8')
for(const o of orders){
  assert(paths.includes('/customization/'+o.slug+'/') && orderHub.includes('/customization/'+o.slug+'/'))
  assert.equal(o.questions.length,3)
}
const notes=JSON.parse(await readFile('src/materials.json','utf8'))
assert.equal(notes.length,8)
assert.deepEqual(new Set(notes.flatMap(m=>m.products.map(p=>p.slug))),new Set(catalogAudit.bags.map(p=>p.slug)))
for (const m of notes) {
  const path='/materials/'+m.slug+'/'
  assert(paths.includes(path))
  for(const [kind,items] of [['products',m.products],['applications',m.related]]){
    for(const s of items){
      const content=await readFile('dist/'+kind+'/'+s.slug+'/index.html','utf8')
      assert(content.includes(path), 'Missing link from '+s.slug+' to '+path)
    }
  }
}
const applications = JSON.parse(await readFile('src/application-data.json','utf8'))
assert.equal(applications.length,8)
assert.deepEqual(new Set(applications.flatMap(s=>s.products.map(p=>p.slug))),new Set(catalogAudit.bags.map(p=>p.slug)))
for (const scene of applications) {
  assert(paths.includes('/applications/'+scene.slug+'/'))
  assert(applications.some(s=>s.slug===scene.related))
}
const root = resolve('dist')
const standardizedImages=JSON.parse(await readFile('src/standardized-product-images.json','utf8'))
const rawSizes=JSON.parse(await readFile('src/product-image-sizes.json','utf8'))
for(const file of new Set([...Object.keys(rawSizes),...Object.keys(standardizedImages)])){
  assert.equal(productImageFile(file),standardizedImages[file]||file)
  assert.deepEqual(imageSize(file),(!standardizedImages[file]&&rawSizes[file])||{width:1200,height:1200},file)
}
const sourceImagePath=url=>new URL(url).pathname.replace('/images/products/standardized/','/images/products/')
const documentSources=JSON.parse(await readFile('docs/documentation-sources.json','utf8')).documents
assert.equal(documentationAudit.length,6,'Six unique supplied documentation records')
assert.equal(new Set(documentationAudit.map(d=>d.number)).size,6,'Duplicate report or certificate numbers')
for (const document of documentationAudit) {
  const source=documentSources.find(d=>d.id===document.id)
  assert(source && source.number===document.number && source.pageCount===document.pages,`Document provenance mismatch: ${document.id}`)
  await access(join(root,'images/documents',document.image))
  assert(document.holder!=='YUANEN','Keep each original document holder')
}
const files = []
async function collect(dir) {
  for (const entry of await readdir(dir, {withFileTypes:true})) {
    const path = join(dir,entry.name)
    if (entry.isDirectory()) await collect(path)
    else if (dir === root && entry.name === 'google66c59d160930be38.html') {
      assert.equal((await readFile(path, 'utf8')).trim(), 'google-site-verification: google66c59d160930be38.html', 'Google verification file must retain its exact content')
    } else if (entry.name.endsWith('.html')) files.push(path)
  }
}
await collect(root)
assert.equal(files.length,paths.length+notFoundPaths.length,'Expected every configured route and localized 404 document')
const photoImport=JSON.parse(await readFile('docs/sample-photo-import-2026-09.json','utf8'))
const icePhotoImport=JSON.parse(await readFile('docs/ice-photo-import-2026-09.json','utf8'))
const foilPhotoImport=JSON.parse(await readFile('docs/foil-photo-import-2026-09.json','utf8'))
const photoSources=[...photoImport.files,...icePhotoImport.files,...foilPhotoImport.files]
const addedGalleryCounts={'square-zipper-cake-cooler':6,'water-fill-ice-packs':5,'self-absorbing-ice-packs':6,'hand-finished-gusseted-foil-bags':3,'open-top-foil-bags':1}
const photoProducts=catalogAudit.bags.filter(b=>b.collection==='yuanen-photos-2026')
assert(!catalogAudit.bags.some(b=>b.slug==='upright-dessert-cooler'),'User-deleted dessert tote must stay out of the active catalog')
assert(!paths.some(path=>path.includes('/products/upright-dessert-cooler/')),'Deleted product must not generate a route')
for(const lang of ['', 'zh/', 'es/']) assert(!(await readFile(join(root,lang,'contact/index.html'),'utf8')).includes('value="upright-dessert-cooler"'),'Deleted product must not remain an enquiry option')
assert.equal(catalogAudit.bags.filter(b=>b.collection==='yuanen-2026').length,24,'Retain the active cold-chain catalog and cooler variants')
assert.deepEqual(photoProducts.map(b=>b.slug).sort(),['compact-insulated-lunch-bags','double-film-self-absorbing-ice-packs','foil-insulated-box-liners','gold-trim-insulated-cake-bags','gusseted-self-seal-foil-bags','side-absorbing-ice-packs'])
assert.deepEqual(catalogAudit.bags.filter(b=>b.collection==='custom-designs-2026').map(b=>b.slug),['insulated-shipping-container-liners','insulated-shopping-trolley-bags','insulated-wine-bags','epe-foam-foil-insulation-rolls','foil-bubble-insulation-rolls','insulated-drum-covers','insulated-ibc-covers','insulated-roll-cage-covers','insulated-pallet-covers','paper-insulated-delivery-bags','insulated-pizza-delivery-bags','insulated-catering-bags','insulated-meal-prep-bags','insulated-beverage-delivery-bags','insulated-ice-cream-delivery-bags'],'Only the reviewed custom designs may appear')
assert(catalogAudit.bags.every(b=>['yuanen-2026','yuanen-photos-2026','custom-designs-2026'].includes(b.collection)),'Unselected category published')
assert.equal(photoImport.files.filter(f=>f.selected).length,20,'Expected curated sample photographs')
assert.equal(icePhotoImport.files.filter(f=>f.selected).length,14,'Expected curated ice-pack photographs')
assert.equal(foilPhotoImport.files.filter(f=>f.selected).length,8,'Expected curated foil-packaging photographs')
assert.equal(new Set(catalogAudit.bags.map(b=>b.slug)).size,catalogAudit.bags.length,'Duplicate product slugs')
const {commercialProfiles,stockSpecifications}=catalogAudit
const commercialSources=JSON.parse(await readFile('docs/commercial-sources.json','utf8'))
assert.equal(Object.keys(commercialProfiles).length,9,'Commercial terms cover nine supported catalog products')
assert.equal(stockSpecifications.length,commercialSources.stockDisplayRows,'Stock display rows must match the source audit')
const sourceRows=stockSpecifications.flatMap(s=>s.sourceRows)
assert.equal(sourceRows.length,commercialSources.stockSourceRows,'All imported stock rows must be represented')
assert.equal(new Set(sourceRows).size,sourceRows.length,'Stock source rows must not be duplicated')
assert.equal(new Set(stockSpecifications.map(s=>`${s.group}/${s.dimensions}/${s.capacity}`)).size,stockSpecifications.length,'Duplicate stock specifications')
for (const [slug,profile] of Object.entries(commercialProfiles)) {
  const bag=catalogAudit.bags.find(b=>b.slug===slug)
  assert(bag && !slug.endsWith('-cooler'),`Unsupported commercial mapping: ${slug}`)
  assert(stockSpecifications.some(s=>s.group===profile.stocks),`Missing stock sizes: ${slug}`)
  for (const lang of ['en','zh','es']) {
    for (const field of ['moq','sample','lead','dimensions']) assert(profile[field][lang]?.trim(),`Missing commercial translation: ${slug}/${lang}/${field}`)
    for (const option of profile.options) for (const field of ['name','moq','scope','sample','lead']) assert(option[field][lang]?.trim(),`Missing order option: ${slug}/${lang}/${field}`)
  }
  if (bag.type==='ice') {
    assert(profile.fixedSizes,`Ice sizes must be fixed: ${slug}`)
    assert(profile.options[1].moq.en.includes('100,000'),`Custom ice printing requires 100,000 pcs: ${slug}`)
    assert(profile.dimensions.zh.includes('不可更改尺寸'),`Missing size limitation: ${slug}`)
  }
}
// Historical copy debt is explicit; never add new slugs to this exception list.
const legacyProposalNames = new Set(['paper-insulated-delivery-bags','insulated-catering-bags','insulated-meal-prep-bags','insulated-beverage-delivery-bags','insulated-ice-cream-delivery-bags'])
const internalStageName = /打样|定制方案|拟定|sampling|proposal|proposed|custom design|propuesta|propuesto|muestreo/i
for (const product of catalogAudit.bags.filter(b=>b.collection==='custom-designs-2026' && !legacyProposalNames.has(b.slug))) {
  for (const field of ['name','short','seoTitle']) for (const value of Object.values(product[field] || {})) {
    assert(!internalStageName.test(value),`Product name contains internal drafting stage: ${product.slug} ${field}`)
  }
}
for (const bag of catalogAudit.bags) {
  if (bag.collection) {
    if(bag.collection==='yuanen-2026') assert(bag.catalogPage>=6 && bag.catalogPage<=10,`Missing catalog source: ${bag.slug}`)
    else if(bag.collection==='yuanen-photos-2026') for(const file of [bag.image,...bag.gallery]) assert(photoSources.some(f=>f.selected&&f.output===file),`Missing original photo provenance: ${file}`)
    assert(!bag.source,`Own catalog product cannot carry third-party reference attribution: ${bag.slug}`)
    for (const file of [bag.image,...bag.gallery]) await access(join(root,'images/products',bag.collection==='custom-designs-2026'?(standardizedImages[file]||file):file))
  }
  assert(catalogAudit.materialCategories.some(([id])=>id===bag.category),`Invalid category ${bag.slug}`)
  for (const [field,options] of [['styles',catalogAudit.styleOptions],['uses',catalogAudit.usageOptions]]) for (const value of bag[field]) assert(options.some(([id])=>id===value),`Invalid ${field} ${value}`)
  for (const lang of ['en','zh','es']) for (const field of ['name','intro','material','use','question','answer']) assert(bag[field][lang]?.trim(),`Missing ${lang} ${field}: ${bag.slug}`)
}
const titles = new Set()
const canonicals = new Set()
const env = {...loadEnv('production',process.cwd(),'SITE_'),...process.env}
const base = (env.SITE_BASE_PATH || '/').replace(/\/$/, '')
for (const path of paths) await access(resolve(root,`.${path.slice(base.length)}`,'index.html'))
for (const file of files) {
  const html = await readFile(file,'utf8')
  assert(!html.includes('content-policy/'), `Removed content page must not be linked: ${file}`)
  assert(!html.includes('class="editorial-card-image-note"'),`Article cards must not repeat illustration labels: ${file}`)
  if (html.includes('class="container page-section article editorial-article"')) {
    const caption = html.match(/<figcaption>([\s\S]*?)<\/figcaption>/)?.[1].replace(/<!--.*?-->/g,'')
    assert(caption && !/ · (Illustration|示意图|Ilustración)$/.test(caption),`Keep descriptive captions without repeated image-type labels: ${file}`)
  }
  assert(/class="footer-social-link"[^>]*href="https:\/\/www\.facebook\.com\/yuanenbag"[^>]*aria-label="[^"]+"/.test(html),`Missing accessible Facebook footer link: ${file}`)
  assert(/class="footer-social-link"[^>]*href="https:\/\/www\.instagram\.com\/yuanenbag\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"[^>]*aria-label="[^"]+"/.test(html),`Missing accessible Instagram footer link: ${file}`)
  const title = html.match(/<title>(.*?)<\/title>/)?.[1]
  assert(title && !titles.has(title),`Missing or duplicate title: ${file}`)
  titles.add(title)
  assert.equal((html.match(/<h1(?:\s|>)/g)||[]).length,1,`Expected one H1: ${file}`)
  assert(!html.includes('<!--app-html-->'),'HTML must contain rendered content')
  const json = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1]
  assert(json && JSON.parse(json)['@graph'].length>=3,`Missing schema graph: ${file}`)
  const companyNode = JSON.parse(json)['@graph'].find(node=>node['@type']==='Organization')
  assert(companyNode?.alternateName?.includes('Wenzhou Yuanen Crafts Co., Ltd.') && companyNode.sameAs?.includes('https://www.facebook.com/yuanenbag') && companyNode.sameAs.some(url=>url.endsWith('#organization')), `Missing company identity: ${file}`)
  assert(html.includes('<main id="main">'),`Missing main content: ${file}`)
  const relative = file.slice(root.length).replaceAll('\\','/').replace(/index\.html$/,'')
  if (!relative.startsWith('/zh/') && !relative.startsWith('/es/')) assert(html.includes('<span class="footer-label">CONTACT</span><p>Wenzhou Yuanen Crafts Co., Ltd.<br>'),`English footer company name: ${file}`)
  if (relative.startsWith('/zh/')) assert(html.includes('<span class="footer-label">联系我们</span><p>温州远恩工艺品有限公司<br>'),`Chinese footer company name: ${file}`)
    const ownProduct = catalogAudit.bags.find(b=>b.collection && relative.endsWith(`/products/${b.slug}/`))
  if (ownProduct) {
    const graph = JSON.parse(json)['@graph']
    assert(!graph.some(item=>[].concat(item['@type']).includes('Product')), `Quote-only pages must not emit Product rich-result markup: ${relative}`)
    const pageSchema = graph.find(item=>item['@type']==='WebPage')
    assert(pageSchema && Array.isArray(pageSchema.image),`Missing WebPage gallery schema: ${relative}`)
    if(ownProduct.collection==='custom-designs-2026') {
      if(['epe-foam-foil-insulation-rolls','foil-bubble-insulation-rolls'].includes(ownProduct.slug)){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/${ownProduct.slug}/0${i+1}.webp`),'NP11 gallery and order')
        for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export']) assert(html.includes('id="'+id+'"'),'Missing roll section '+id)
        assert(html.includes('?bag='+ownProduct.slug),'Roll-specific enquiry')
      }else if(ownProduct.slug==='insulated-shipping-container-liners'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-shipping-container-liners/0${i+1}.webp`),'Container liner bag gallery');
        for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export']) assert(html.includes(`id="${id}"`),`Container liner section ${id}`);
        assert(html.includes('?bag=insulated-shipping-container-liners'));
      }else if(ownProduct.slug==='insulated-shopping-trolley-bags'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-shopping-trolley-bags/0${i+1}.webp`),'Trolley bag gallery');
        for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export']) assert(html.includes(`id="${id}"`),`Trolley section ${id}`);
        assert(html.includes('?bag=insulated-shopping-trolley-bags'));
      }else if(ownProduct.slug==='insulated-wine-bags'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-wine-bags/0${i+1}.webp`),'Wine bag gallery');
        for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export']) assert(html.includes(`id="${id}"`),`Wine section ${id}`);
        assert(html.includes('?bag=insulated-wine-bags'));
      }else if(ownProduct.slug==='insulated-drum-covers'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname), Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-drum-covers/0${i+1}.webp`), 'Drum cover gallery');
        for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export']) assert(html.includes('id="'+id+'"'));
        assert(html.includes('?bag=insulated-drum-covers'));
      }else if(ownProduct.slug==='insulated-ibc-covers'){
 assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-ibc-covers/0${i+1}.webp`),'IBC cover gallery');
 for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export'])assert(html.includes('id="'+id+'"'));assert(html.includes('?bag=insulated-ibc-covers'));
 }else if(ownProduct.slug==='insulated-roll-cage-covers'){
 assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-roll-cage-covers/0${i+1}.webp`),'Cage cover gallery');
 for(const id of ['applications','dimensions','materials','features','order-quantities','pricing','delivery','export'])assert(html.includes('id="'+id+'"'),'Missing cage section '+id);
 assert(html.includes('?bag=insulated-roll-cage-covers'));
 }else if(ownProduct.slug==='insulated-pallet-covers'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/insulated-pallet-covers/${String(i+1).padStart(2,'0')}.webp`),'Pallet cover gallery and order')
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export']) assert(html.includes('id="'+id+'"'),'Missing pallet section '+id)
        assert(html.includes('?bag=insulated-pallet-covers'),'Pallet-specific enquiry')
      }else if(ownProduct.slug==='paper-insulated-delivery-bags'){
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),Array.from({length:7},(_,i)=>`/images/products/standardized/paper-insulated-delivery-bags/${String(i+1).padStart(2,'0')}.webp`),'Paper delivery gallery and order')
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export','paper-packout','paper-questions','paper-quote']) assert(html.includes('id="'+id+'"'),'Missing paper delivery section '+id)
        assert(html.includes('?bag=paper-insulated-delivery-bags'),'Paper delivery enquiry required')
        assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
      }else if(ownProduct.slug==='insulated-catering-bags'){
        const views=["front-loading","catering-application","closed-exterior","tray-access","zipper-lining","side-carry","empty-interior"]
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),views.map((_,i)=>'/images/products/standardized/insulated-catering-bags/material-corrected-20261012-'+String(i+1).padStart(2,'0')+'.webp'),'Approved catering gallery and order')
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export','catering-tray-fit','catering-questions']) assert(html.includes('id="'+id+'"'),'Missing catering section '+id)
        assert(html.includes('?bag=insulated-catering-bags'),'Catering-specific enquiry required')
        assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
        assert(!html.includes('/review/product-batch/'),'No preview links in catering page')
      }else if(ownProduct.slug==='insulated-meal-prep-bags'){
        const views=['open-packout','meal-application','closed-exterior','container-loading','zipper-lining','handle-attachment','empty-interior']
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),views.map(v=>'/images/products/standardized/insulated-meal-prep-bags/'+v+'-v1.webp'),'Approved meal prep gallery and order')
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export','meal-prep-layout','meal-prep-questions']) assert(html.includes('id="'+id+'"'),'Missing meal prep section '+id)
        assert(html.includes('?bag=insulated-meal-prep-bags'),'Meal prep-specific enquiry required')
        assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
        assert(!html.includes('/review/product-batch/'),'No draft review links in meal prep page')
      }else if(ownProduct.slug==='insulated-ice-cream-delivery-bags'){
        const views=['tub-packout','packing-application','closed-exterior','tub-loading','empty-interior','hand-carry','zipper-lining']
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),views.map((_,i)=>'/images/products/standardized/insulated-ice-cream-delivery-bags/material-corrected-20261012-'+String(i+1).padStart(2,'0')+'.webp'))
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export','ice-cream-packout','ice-cream-questions','ice-cream-quote']) assert(html.includes('id="'+id+'"'))
        assert(html.includes('?bag=insulated-ice-cream-delivery-bags'))
        assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
      }else if(ownProduct.slug==='insulated-beverage-delivery-bags'){
        const views=["cup-layout","cold-drink-packing","closed-exterior","cup-access","removable-divider","hand-carry","zipper-divider-detail"]
        assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),views.map((_,i)=>'/images/products/standardized/insulated-beverage-delivery-bags/material-corrected-20261012-'+String(i+1).padStart(2,'0')+'.webp'),'Approved beverage gallery and order')
        for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export','beverage-cup-layout','beverage-questions','beverage-quote']) assert(html.includes('id="'+id+'"'),'Missing beverage section '+id)
        assert(html.includes('?bag=insulated-beverage-delivery-bags'),'Beverage-specific enquiry required')
        assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
        assert(!html.includes('/review/product-batch/'),'No draft review links in beverage page')
      }else{
      const views=['open-bag-boxes','pizza-takeaway','closed-exterior','hand-carry','zipper-lining','handle-attachment','base-seams']
      assert.deepEqual(pageSchema.image.map(url=>new URL(url).pathname),views.map((_,i)=>'/images/products/standardized/insulated-pizza-delivery-bags/material-corrected-20261012-'+String(i+1).padStart(2,'0')+'.webp'),'Approved pizza design gallery and order')
      assert(/sample|样品|muestra/.test(html),'Keep sample confirmation guidance')
      for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export']) assert(html.includes('id="'+id+'"'),'Missing pizza buyer section '+id)
      assert(html.includes('?bag=insulated-pizza-delivery-bags'),'Pizza-specific enquiry required')
      assert(!html.includes('/review/product-batch/'),'Draft review links must not publish')
      }
    } else if(ownProduct.collection==='yuanen-photos-2026') {
      if (ownProduct.slug==='double-film-self-absorbing-ice-packs') {
        assert.equal(pageSchema.image.length,4,`Incomplete double-film gallery: ${relative}`)
        assert(pageSchema.image[0].endsWith('/photos-2026-09/double-film-ice-pack-front.webp'),`Incorrect double-film main image: ${relative}`)
        assert(pageSchema.image[1].endsWith('/photos-2026-09/double-film-ice-pack-back.webp'),`Incorrect double-film secondary image: ${relative}`)
        assert(pageSchema.image[2].endsWith('/packy/double-film-self-absorbing-ice-packs-product-display.webp'),`Incorrect double-film display image: ${relative}`)
        assert(pageSchema.image[3].endsWith('/packy/double-film-self-absorbing-ice-packs-cooler-application.webp'),`Incorrect double-film application image: ${relative}`)
      } else if (ownProduct.slug==='side-absorbing-ice-packs') {
        assert.equal(pageSchema.image.length,1+ownProduct.gallery.length,`Incomplete side-absorbing gallery: ${relative}`)
        assert(pageSchema.image[0].endsWith('/photos-2026-09/side-absorbing-ice-pack-front.webp'),`Incorrect side-absorbing main image: ${relative}`)
        assert(pageSchema.image[1].endsWith('/photos-2026-09/side-absorbing-ice-pack-back.webp'),`Incorrect side-absorbing second image: ${relative}`)
        assert(pageSchema.image[2].endsWith(ownProduct.gallery[1]),`Incorrect side-absorbing third photograph: ${relative}`)
      } else {
      assert.equal(pageSchema.image.length,1+ownProduct.gallery.length,`Incomplete real photo gallery: ${relative}`)
      assert(pageSchema.image[0].endsWith(ownProduct.image),`Incorrect real main photograph: ${relative}`)
      for(const url of pageSchema.image) assert(photoSources.some(f=>f.selected&&url.endsWith(f.output)),`Unproven photograph: ${relative}`)
      assert(!html.includes('AI product illustration')&&!html.includes('AI 产品示意')&&!html.includes('Ilustración con IA'),`Mislabelled real photos: ${relative}`)
      }
      for(const id of ['applications','materials','features','order-quantities','pricing','delivery','dimensions','export']) assert(html.includes(`id="${id}"`),`Missing buyer section ${id}: ${relative}`)
    } else {
      const customInsulatedBag=ownProduct.slug.endsWith('-insulated-cooler-bags')
      if (customInsulatedBag) {
        assert.equal(pageSchema.image.length,1+ownProduct.gallery.length,`Unexpected custom cooler gallery: ${relative}`)
        assert(pageSchema.image[0].endsWith(`/images/products/standardized/${ownProduct.image}`),`Incorrect custom cooler main image: ${relative}`)
      } else {
      const selfSealNonWoven=ownProduct.slug==='self-seal-non-woven-delivery-bags'
      const newNonwovenVariant=['self-seal-non-woven-food-service-bags','self-seal-non-woven-bakery-bags','self-seal-non-woven-milk-tea-bags','self-seal-non-woven-cake-bags'].includes(ownProduct.slug)
      const selfAdhesiveFoil=ownProduct.slug==='self-adhesive-foil-bags'
      const openTopFoil=ownProduct.slug==='open-top-foil-bags'
      const machineFormedFoil=ownProduct.slug==='machine-formed-gusseted-foil-bags'
      const gussetedFoilCake=ownProduct.slug==='gusseted-foil-cake-bags'
      const handFinishedFoil=ownProduct.slug==='hand-finished-gusseted-foil-bags'
      if (handFinishedFoil) {
        const expectedHandFinishedFoilImages=[
          '/images/products/packy/hand-finished-gusseted-foil-bags-new/01.webp',
          '/images/products/packy/hand-finished-gusseted-foil-bags-new/02.webp',
          '/images/products/packy/hand-finished-gusseted-foil-bags-new/03.webp',
          '/images/products/packy/hand-finished-gusseted-foil-bags-new/04.webp',
          '/images/products/photos-2026-09/foil-material-measurement-a.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedHandFinishedFoilImages,`Unexpected hand-finished foil gallery: ${relative}`)
      } else if (gussetedFoilCake) {
        const expectedGussetedFoilCakeImages=[
          '/images/products/packy/gusseted-foil-cake-bags-new/01.webp',
          '/images/products/packy/gusseted-foil-cake-bags-new/02.webp',
          '/images/products/packy/gusseted-foil-cake-bags-new/03.webp',
          '/images/products/packy/gusseted-foil-cake-bags-new/04.webp',
          '/images/products/packy/gusseted-foil-cake-bags-new/05.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedGussetedFoilCakeImages,`Unexpected gusseted foil cake gallery: ${relative}`)
      } else if (machineFormedFoil) {
        const expectedMachineFormedFoilImages=[
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/01.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/02.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/03.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/04.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/05.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/06.webp',
          '/images/products/packy/machine-formed-gusseted-foil-bags-new/07.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedMachineFormedFoilImages,`Unexpected machine-formed foil gallery: ${relative}`)
      } else if (openTopFoil) {
        const expectedOpenTopFoilImages=[
          '/images/products/packy/open-top-foil-bags-new/01.webp',
          '/images/products/packy/open-top-foil-bags-new/02.webp',
          '/images/products/packy/open-top-foil-bags-new/03.webp',
          '/images/products/packy/open-top-foil-bags-new/04.webp',
          '/images/products/packy/open-top-foil-bags-new/05.webp',
          '/images/products/packy/open-top-foil-bags-new/06.webp',
          '/images/products/packy/open-top-foil-bags-new/07.webp',
          '/images/products/photos-2026-09/foil-material-measurement-b.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedOpenTopFoilImages,`Unexpected open-top foil gallery: ${relative}`)
      } else if (selfAdhesiveFoil) {
        const expectedSelfAdhesiveFoilImages=[
          '/images/products/packy/self-adhesive-foil-bags-new/01.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/02.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/03.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/04.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/05.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/06.webp',
          '/images/products/packy/self-adhesive-foil-bags-new/07.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedSelfAdhesiveFoilImages,`Unexpected self-adhesive foil gallery: ${relative}`)
      } else if (selfSealNonWoven) {
        const expectedImages=[
          '/images/products/studio13/delivery.webp',
            '/images/products/studio13/delivery-colours.webp',
          '/images/products/packy/self-seal-non-woven-delivery-bags-new/colors.webp',
          '/images/products/packy/self-seal-non-woven-delivery-bags-new/food-service.webp',
          '/images/products/packy/self-seal-non-woven-delivery-bags-new/meal-delivery.webp',
          '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-from-png.webp',
          '/images/products/packy/self-seal-non-woven-delivery-bags-new/meal-scenes.webp',
        ]
        assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedImages,`Unexpected self-seal non-woven gallery: ${relative}`)
      } else if (newNonwovenVariant) {
        if (ownProduct.slug==='self-seal-non-woven-food-service-bags') {
          const expectedFoodServiceImages=[
            '/images/products/studio13/meal.webp',
            '/images/products/studio13/meal-sizes.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/dining-meals.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/dining-group.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/dining-food.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/dining-catering.webp',
          ]
          assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedFoodServiceImages,`Unexpected food service bag gallery: ${relative}`)
        } else if (ownProduct.slug==='self-seal-non-woven-cake-bags') {
          const expectedCakeImages=[
            '/images/products/studio13/cake.webp',
            '/images/products/studio13/cake-sizes.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/cake-colors.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/cake-desserts.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/cake-display.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/cake-celebration.webp',
          ]
          assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedCakeImages,`Unexpected cake bag gallery: ${relative}`)
        } else if (ownProduct.slug==='self-seal-non-woven-bakery-bags') {
          const expectedBakeryImages=[
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-from-jpg.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-colors.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-display.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-products.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/bakery-scene.webp',
          ]
          assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedBakeryImages,`Unexpected bakery bag gallery: ${relative}`)
        } else if (ownProduct.slug==='self-seal-non-woven-milk-tea-bags') {
          const expectedMilkTeaImages=[
            '/images/products/studio13/tea.webp',
            '/images/products/studio13/tea-sizes.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/milk-tea-colors.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/milk-tea-drinks.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/milk-tea-scene.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/milk-tea-display.webp',
            '/images/products/packy/self-seal-non-woven-delivery-bags-new/milk-tea-catering.webp',
          ]
          assert.deepEqual(pageSchema.image.map(sourceImagePath),expectedMilkTeaImages,`Unexpected milk tea bag gallery: ${relative}`)
        } else {
          assert.equal(pageSchema.image.length,1,`Unexpected non-woven variant gallery: ${relative}`)
          assert(pageSchema.image[0].endsWith(`/images/products/standardized/${ownProduct.image}`),`Incorrect non-woven variant main image: ${relative}`)
        }
      } else {
      const segmentedIceSheets=ownProduct.slug==='segmented-ice-sheets'
      const waterFillIcePacks=ownProduct.slug==='water-fill-ice-packs'
      const selfAbsorbingIcePacks=ownProduct.slug==='self-absorbing-ice-packs'
      const cakeSample=ownProduct.slug==='square-zipper-cake-cooler'
      const expectedGalleryCount=cakeSample?6:4+(addedGalleryCounts[ownProduct.slug]||0)-(segmentedIceSheets?0:waterFillIcePacks?4:selfAbsorbingIcePacks?4:0)
      const requiredVisualKinds=segmentedIceSheets?['application','detail']:waterFillIcePacks||selfAbsorbingIcePacks||cakeSample?[]:['application','detail','structure']
      assert.equal(pageSchema.image.length,expectedGalleryCount,`Unexpected gallery image count: ${relative}`)
      if (cakeSample) for(const url of pageSchema.image) assert(photoSources.some(f=>f.selected&&url.endsWith(f.output)), 'Unverified cake sample')
      const mainImageSuffix=cakeSample?'/photos-2026-09/mint-cake-bag-front.webp':waterFillIcePacks?'/photos-2026-09/water-fill-ice-pack-range.webp':selfAbsorbingIcePacks?'/photos-2026-09/absorbing-ice-pack-range.webp':`/packy/${ownProduct.slug}-main.webp`
      assert(pageSchema.image[0].endsWith(mainImageSuffix),`Approved main image must stay first: ${relative}`)
      for (const kind of requiredVisualKinds) assert(pageSchema.image.some(url=>url.endsWith(`/packy/details-v2/${ownProduct.slug}-${kind}-v2.webp`)),`Missing product-specific ${kind}: ${relative}`)
      for (const original of [ownProduct.image,...ownProduct.gallery]) assert(!html.includes(`/images/products/${original}`),`Rejected catalog image still displayed: ${relative}`)
      }
      }
      }
    for (const image of pageSchema.image) {
      const imagePath=new URL(image).pathname
      const original=sourceImagePath(image).replace('/images/products/','')
      assert.equal(imagePath,`/images/products/${standardizedImages[original]||`standardized/${original}`}`,`Unstandardized or mismatched schema image: ${relative}`)
      await access(join(root,imagePath))
      assert(html.includes(imagePath),`Schema image absent from visible gallery: ${relative}`)
    }
    for (const match of html.matchAll(/src="(\/images\/products\/[^\"]+)"/g)) {
      assert(match[1].startsWith('/images/products/standardized/'),`Unstandardized gallery or body image: ${relative}`)
      await access(join(root,match[1]))
    }
    assert(!pageSchema.offers && !pageSchema.aggregateRating && !pageSchema.review,`Unverified commercial claims: ${relative}`)
    const profile=commercialProfiles[ownProduct.slug]
    if (profile) {
      const language=relative.startsWith('/zh/')?'zh':relative.startsWith('/es/')?'es':'en'
      const plain=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace(/<[^>]*>/g,'').replaceAll('&amp;','&').replaceAll('&quot;','"').replaceAll('&#x27;',"'").replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&gt;','>')
      assert(plain.includes(profile.moq[language]) && plain.includes(profile.sample[language]) && plain.includes(profile.lead[language]),`Missing rendered commercial terms: ${relative}`)
      const table=html.match(/<table class="stock-size-table">([\s\S]*?)<\/table>/)?.[1]
      assert(table,`Missing stock table: ${relative}`)
      for (const spec of stockSpecifications.filter(s=>s.group===profile.stocks)) assert(table.includes(spec.dimensions),`Missing stock dimension ${spec.dimensions}: ${relative}`)
      const faq=JSON.parse(json)['@graph'].find(item=>item['@type']==='FAQPage')
      for (const item of faq.mainEntity) assert(plain.includes(item.name) && plain.includes(item.acceptedAnswer.text),`FAQ schema differs from page: ${relative}`)
      if (ownProduct.slug==='water-fill-ice-packs') {
        const expectedQuestion={en:'What information is needed for a water-fill ice pack enquiry?',zh:'注水冰袋询盘需要提供哪些信息？',es:'¿Qué información se necesita para consultar sobre acumuladores rellenables?'}
        const sizeRestriction={en:'customization is limited to printing, with no size changes',zh:'定制仅限印刷，不可更改尺寸',es:'la personalización se limita a la impresión, sin cambios de medidas'}
        assert.equal(faq.mainEntity[1].name,expectedQuestion[language],`Water-fill enquiry FAQ must be product-specific: ${relative}`)
        assert(faq.mainEntity[1].acceptedAnswer.text.includes(sizeRestriction[language]),`Water-fill enquiry FAQ must preserve fixed-size restriction: ${relative}`)
      }
      if (['self-absorbing-ice-packs','segmented-ice-sheets'].includes(ownProduct.slug)) {
        const absorbing=ownProduct.slug==='self-absorbing-ice-packs'
        const expectedQuestion=absorbing
          ? {en:'What information is needed for a self-absorbing ice pack enquiry?',zh:'自吸水冰袋询盘需要提供哪些信息？',es:'¿Qué información se necesita para consultar sobre acumuladores autoabsorbentes?'}
          : {en:'What information is needed for a segmented ice sheet enquiry?',zh:'分格冰片询盘需要提供哪些信息？',es:'¿Qué información se necesita para consultar sobre láminas de frío por celdas?'}
        assert.equal(faq.mainEntity[1].name,expectedQuestion[language],`Ice enquiry FAQ must be product-specific: ${relative}`)
        const answer=faq.mainEntity[1].acceptedAnswer.text.toLowerCase()
        const common={en:['existing','order quantity','delivery destination','printing requirements','customization is limited to printing, with no size changes','sample pack-out test'],zh:['现有','订单数量','交货目的地','印刷要求','定制仅限印刷，不可更改尺寸','样品装箱测试'],es:['existente','cantidad del pedido','destino de entrega','requisitos de impresión','la personalización se limita a la impresión, sin cambios de medidas','ensayo de embalaje con muestras']}
        const specific=absorbing
          ? {en:['artwork','soaking, draining and freezing','filled pack dimensions'],zh:['图稿','吸水、沥水和冷冻','充盈后的冰袋尺寸'],es:['diseño','absorción, escurrido y congelación','medidas del acumulador lleno']}
          : {en:['cell layout','sheet placement','approved cutting lines','do not open a filled cell'],zh:['分格布局','摆放冰片的位置','裁切线','不得切开已充盈的蓄冷格'],es:['distribución de celdas','colocación prevista','líneas de corte aprobadas','no abra una celda llena']}
        for (const term of [...common[language],...specific[language]]) assert(answer.includes(term),`Missing ice enquiry requirement ${term}: ${relative}`)
      }
    }
  }
  const lang = relative.startsWith('/zh/')?'zh-CN':relative.startsWith('/es/')?'es':'en'
  assert(html.includes(`lang="${lang}"`),`Incorrect language: ${file}`)
  assert(JSON.parse(json)['@graph'].some(item=>item['@type']==='WebPage' && item.inLanguage===lang),`Incorrect schema language: ${file}`)
  if (/\/products\/$/.test(relative)) {
    const collection=JSON.parse(json)['@graph'].find(item=>item['@type']==='CollectionPage')
    assert.equal(collection?.mainEntity?.itemListElement.length,catalogAudit.bags.length,`Catalog schema must include every product: ${file}`)
    for (const bag of catalogAudit.bags) assert(html.includes(`/products/${bag.slug}/`),`Product missing from prerendered catalog: ${bag.slug}`)
  }
  if (/\/quality\/$/.test(relative)) {
    const language=lang==='zh-CN'?'zh':lang
    const collection=JSON.parse(json)['@graph'].find(item=>item['@type']==='CollectionPage')
    assert.equal(collection?.mainEntity?.numberOfItems,6,`Document library schema count: ${relative}`)
    const visible=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
    for (const d of documentationAudit) {
      assert(visible.includes(`id="${d.id}"`) && visible.includes(d.number),`Missing document: ${relative}/${d.id}`)
      assert(visible.includes(d.holder.replaceAll('&','&amp;')),`Missing original holder: ${relative}/${d.id}`)
      assert(visible.includes(d.note[language].replaceAll('&','&amp;')),`Missing scope limitation: ${relative}/${d.id}`)
      if(d.validUntil) assert(visible.includes(d.validUntil),`Missing validity date: ${relative}/${d.id}`)
      assert(visible.includes(encodeURIComponent(`YUANEN document request - ${d.number}`)),`Missing document-specific email subject: ${relative}/${d.id}`)
    }
    assert(!html.includes('hasCertification'),`Do not assign affiliated documentation as YUANEN product certification: ${relative}`)
  }
  assert(!/Compare six product|六大产品系列|六类保温包装|Compare seis familias/.test(html),`Stale catalog copy: ${file}`)
  if (!file.endsWith('404.html')) {
    assert(html.includes(`name="robots" content="${isIndexable(env)?'index':'noindex'}, follow"`),`Incorrect robots directive: ${file}`)
    const canonical = html.match(/rel="canonical" href="([^"]+)"/)?.[1]
    assert(canonical && !canonicals.has(canonical),`Missing or duplicate canonical: ${file}`)
    canonicals.add(canonical)
    const localized = !/^\/customization\/[^/]+\/$/.test(relative) && !/^\/materials\/(?:[^/]+\/)?$/.test(relative) && relative !== "/buying-questions/" && !/^\/applications\/[^/]+\/$/.test(relative)
    if (!localized) {
      assert(!paths.includes('/zh'+relative) && !paths.includes('/es'+relative))
      if(relative.startsWith('/customization/')){
        const note=orders.find(o=>relative==='/customization/'+o.slug+'/')
        const graph=JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
        assert.deepEqual(graph.find(x=>x['@type']==='FAQPage').mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),note.questions)
        assert(html.includes('/contact/?bag='+note.product))
      }
      if (relative.startsWith('/applications/') || relative.startsWith('/materials/') && relative!=='/materials/') {
        const graph=JSON.parse(html.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph']
        assert.equal(graph.find(x=>x['@type']==='FAQPage').mainEntity.length,2)
        assert(graph.find(x=>x['@type']==='WebPage').mainEntity.numberOfItems>=3)
      }
    }
    assert.equal((html.match(/<link\b[^>]*\bhreflang=/g)||[]).length,localized ? 4 : 0,`Missing language alternates: ${file}`)
    assert.equal(canonical,`https://yuanenbag.com${base}${relative}`,`Incorrect canonical: ${file}`)
    const route = relative.replace(/^\/(zh|es)(?=\/)/,'')
    for (const [tag,prefix] of localized ? [['en',''],['zh-CN','/zh'],['es','/es'],['x-default','']] : []) {
      assert(html.includes(`hreflang="${tag}" href="https://yuanenbag.com${base}${prefix}${route}"`),`Incorrect alternate ${tag}: ${file}`)
    }
  } else {
    assert(html.includes('noindex, follow'),`404 must not be indexed: ${file}`)
    assert(!html.includes('rel="canonical"'),`404 should not declare a canonical: ${file}`)
  }
  for (const match of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
    let path = match[1].split(/[?#]/)[0]
    if (base) { assert(path.startsWith(`${base}/`),`Link missing base path: ${path}`); path=path.slice(base.length) }
    const target = resolve(root, `.${path}`, ...(path.endsWith('/')?['index.html']:[]))
    await access(target).catch(()=>assert.fail(`Broken local link or asset ${match[1]} in ${file}`))
  }
}
const sitemap = await readFile(join(root,'sitemap.xml'),'utf8')
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1])
assert.equal(locs.length,isIndexable(env)?paths.length:0,'Sitemap indexing mode mismatch')
for (const url of locs) assert(canonicals.has(url),`Noncanonical URL in sitemap: ${url}`)
assert((await readFile(join(root,'404.html'),'utf8')).includes('noindex, follow'),'404 must not be indexed')
console.log(`Verified ${files.length} HTML documents: distinct titles, H1, language, canonical, alternates, schema, local links/assets, sitemap and 404.`)
console.log(`Verified commercial terms for ${Object.keys(commercialProfiles).length} products in three languages, ${stockSpecifications.length} stock rows from ${sourceRows.length} source rows, and matching visible FAQ/schema.`)
console.log('Verified six document records, original holders, provenance, stated validity, scope limitations, cover assets and document-specific enquiry links in three languages.')

