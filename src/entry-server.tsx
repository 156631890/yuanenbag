export {imageSize,productImageFile} from './product-media'
import orders from './order-notes.json'
import materials from './materials.json'
import scenes from './application-data.json'
import { scale,equipment,planning,plantQuestions } from './Manufacturing'
import { guideImages } from './guide-images'
import { collectionContent } from './collection-content'
import { classificationFor, productClassifications, productFamilies, productMaterials } from './product-classification'
import { collections, collectionFor, collectionProducts } from './collections'
import { purchaseProfile } from './purchase-profile.server'
import { renderToString } from 'react-dom/server'
import App from './App'
import { productImages, productImageFile } from './product-media'
import { commercialFAQ, productEnquiryFAQ, commercialProfiles, stockSpecifications } from './commercial-data'
import { bags, brand, faq, guides, tx, languages, locales, type Lang } from './data'
import { pages, href, resolveRoute } from './routes'
import { materialCategories, styleOptions, usageOptions } from './catalog-data'
import {qualityDocuments} from './documentation-data'
import { archivePath, articlePath, articlesOnPage, editorialArticles } from './editorial'

export const notFoundPaths = languages.map(lang=>href('/404/',lang))
import {projects,projectFile,casePath} from './projects'
export const paths = languages.flatMap(lang => pages.filter(page => !page.languages || page.languages.includes(lang)).map(page => href(page.path, lang)))
export const seoAudit = {pages, collections, collectionContent, collectionProducts, guides, editorialArticles}
export const catalogAudit = {classificationFor, productClassifications, productFamilies, productMaterials, bags,materialCategories,styleOptions,usageOptions,commercialProfiles,stockSpecifications}
export const documentationAudit = qualityDocuments
const escape = (value: string) => value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]!))
const absolute = (path: string) => new URL(path, brand.site).href
export function render(path = '/', indexable = false) {
  const { lang, page: route } = resolveRoute(path)
  const profile = lang==='en' && route.type==='bag' && route.slug ? purchaseProfile(route.slug) : null
  const copy = profile?.english
  const page = profile ? {...route, title:{...route.title,en:profile.english.name+' | YUANEN'},description:{...route.description!,en:profile.intro.en}} : route
  const url = absolute(href(page.path, lang))
  const brandId = brand.site + '/#brand'
  const organization = { '@type':'Organization', '@id':`${brand.site}/#organization`, name:lang==='zh' ? brand.chineseName : brand.name, legalName:brand.chineseName,
    description:scale[lang]+' '+equipment[lang],
    alternateName:lang==='zh' ? ['远恩', brand.name, tradingName] : ['远恩', brand.chineseName, tradingName],
    sameAs:[brand.domesticSite + '#organization', facebookProfile], brand:{'@id':brandId},
    contactPoint:[
      {'@type':'ContactPoint',contactType:'International sales',url:absolute(href('/contact/',lang)),telephone:brand.phones[0]},
      {'@type':'ContactPoint',contactType:'国内采购',areaServed:'CN',availableLanguage:'zh-Hans',url:brand.domesticSite+'contact/'}
    ], url:brand.site, logo:{'@type':'ImageObject',url:absolute(href('/','en')+brand.logo.file),width:brand.logo.width,height:brand.logo.height}, telephone:brand.phones[0], address:{'@type':'PostalAddress',streetAddress:'11th Floor, Building 5, Caihong Smart Entrepreneurship Park',addressLocality:'Longgang, Wenzhou',addressRegion:'Zhejiang',addressCountry:'CN'}, ...(brand.email ? {email:brand.email} : {}) }
  const graph: Record<string, unknown>[] = [organization,
    {'@type':'Brand','@id':brandId,name:brand.name,alternateName:'远恩',url:brand.site,sameAs:[brand.domesticSite+'#brand']},
    {'@type':'WebSite','@id':`${brand.site}/#website`,url:brand.site,name:brand.name,publisher:{'@id':organization['@id']},inLanguage:languages.map(language=>locales[language].tag)}, {'@type':'WebPage','@id':`${url}#webpage`,url,name:page.title[lang],description:page.description![lang],inLanguage:locales[lang].tag,isPartOf:{'@id':`${brand.site}/#website`}}]
  const order=page.type==='orderNote'?orders.find(o=>o.slug===page.slug):undefined
  if(order || (page.type==='custom' && lang==='en')){
    const web=graph.find(n=>n['@type']==='WebPage')!
    if(order){
      web.image=[absolute(href('/'+order.photo,'en'))]
      web.relatedLink=['/products/'+order.product+'/','/materials/'+order.material+'/','/applications/'+order.app+'/','/guides/'+order.guide+'/'].map(path=>absolute(href(path,'en')))
      graph.push({'@type':'FAQPage',inLanguage:'en',mainEntity:order.questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
    } else {
      web.mainEntity={'@type':'ItemList',numberOfItems:orders.length,itemListElement:orders.map((o,i)=>({'@type':'ListItem',position:i+1,name:o.name,url:absolute(href('/customization/'+o.slug+'/','en'))}))}
    }
  }
  const material=page.type==='material'?materials.find(m=>m.slug===page.slug):undefined
  const factoryPhoto=material?.photo || (page.type==='materials'?materials[0].photo:undefined)
  if(factoryPhoto){
    const web=graph.find(n=>n['@type']==='WebPage')!
    const entries=material?material.products:materials
    web.image=[absolute(href('/'+factoryPhoto,'en'))]
    web.mainEntity={'@type':'ItemList',numberOfItems:entries.length,itemListElement:entries.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,url:absolute(href((material?'/products/':'/materials/')+item.slug+'/','en'))}))}
    if(material){
      web.relatedLink=material.related.map(s=>absolute(href('/applications/'+s.slug+'/','en')))
      graph.push({'@type':'FAQPage',inLanguage:'en',mainEntity:material.questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
    }
  }
  const scene = page.type==='application' ? scenes.find(s=>s.slug===page.slug) : undefined
  const hero = scene?.products[0] || (page.type==='applications' && lang==='en' ? scenes[0].products[0] : undefined)
  const heroFile = hero && 'images/products/'+productImageFile(productImages(bags.find(b=>b.slug===hero.slug)!)[0].file)
  if (heroFile) {
    const links = scene ? scene.products.map(p=>[p.name,'/products/'+p.slug+'/']) : scenes.map(s=>[s.name,'/applications/'+s.slug+'/'])
    const web = graph.find(node=>node['@type']==='WebPage')!
    web.image = [absolute(href('/'+heroFile,'en'))]
    web.mainEntity = {'@type':'ItemList',numberOfItems:links.length,itemListElement:links.map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,url:absolute(href(path,'en'))}))}
    if (scene) {
      web.image = [...web.image as string[],absolute(href('/images/factory/plant16/'+scene.photo+'.webp','en'))]
      graph.push({'@type':'FAQPage',inLanguage:'en',mainEntity:scene.questions.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))})
    }
  }
  if (page.type === 'about' || page.type === 'contact') {
    const currentPage = graph.find(node=>node['@type']==='WebPage')!
    if(page.type==='about')currentPage.image=['laminate','printline','measure'].map(file=>absolute(href('/', 'en')+'images/factory/plant16/'+file+'.webp'))
    currentPage.mainEntity = {'@id':organization['@id']}
  }
  if (page.type !== 'home' && page.type !== '404') {
    const crumbs = [{name:tx('Home','首页')[lang],item:absolute(href('/',lang))}]
    if (page.type === 'bag' || page.type === 'collection') crumbs.push({name:tx('Products','产品中心')[lang],item:absolute(href('/products/',lang))})
    if(order) crumbs.push({name:'Customization',item:absolute(href('/customization/','en'))})
    if(material) crumbs.push({name:'Materials and manufacturing',item:absolute(href('/materials/','en'))})
    if(scene) crumbs.push({name:'Applications',item:absolute(href('/applications/','en'))})
    const current=page.type==='bag'?bags.find(b=>b.slug===page.slug):undefined
    const collection=current?collectionFor(current):undefined
    if(collection) crumbs.push({name:collection.name[lang],item:absolute(href(`/collections/${collection.slug}/`,lang))})
    if (page.type === 'guide') crumbs.push({name:tx('Resources','采购指南')[lang],item:absolute(href('/guides/',lang))})
    if (page.type === 'editorialArticle') {
      const article = editorialArticles.find(item => item.slug === page.slug)!
      crumbs.push({name:article.kind === 'guide' ? tx('Buying guides','采购指南','Guías de compra')[lang] : tx('Industry news','行业动态','Actualidad del sector')[lang],item:absolute(href(archivePath(article.kind),lang))})
    }
    if (page.type === 'industryArchive' && page.pageNumber && page.pageNumber > 1) crumbs.push({name:tx('Industry news','行业动态','Actualidad del sector')[lang],item:absolute(href('/industry-news/',lang))})
    if (page.type === 'guideArchive') crumbs.push({name:tx('Buying guides','采购指南','Guías de compra')[lang],item:absolute(href('/guides/',lang))})
    crumbs.push({name:page.title[lang].split(' | ')[0],item:url})
    graph.push({'@type':'BreadcrumbList',itemListElement:crumbs.map((item,i)=>({'@type':'ListItem',position:i+1,...item}))})
  }
  if (page.type === 'about') graph.push({'@type':'FAQPage',inLanguage:locales[lang].tag,mainEntity:plantQuestions.map(({q,a})=>({'@type':'Question',name:q[lang],acceptedAnswer:{'@type':'Answer',text:a[lang]}}))})
  if (page.type === 'home' || page.type === 'bag') {
    const bag = bags.find(b=>b.slug===page.slug)
    const questions = bag ? [{q:copy?{...bag.question,en:copy.question}:bag.question,a:copy?{...bag.answer,en:copy.answer}:bag.answer},productEnquiryFAQ(bag.slug)||faq[2],commercialFAQ(bag.slug)||faq[3]] : faq
    graph.push({'@type':'FAQPage',inLanguage:locales[lang].tag,mainEntity:questions.map(item=>({'@type':'Question',name:item.q[lang],acceptedAnswer:{'@type':'Answer',text:item.a[lang]}}))})
  }
  if (page.type === 'guide') graph.push({...((page.slug === 'insulated-bag-materials') ? {image:absolute(href('/', 'en')+guideImages[page.slug])} : {}),'@type':'Article',headline:page.title[lang].split(' | ')[0],description:page.description![lang],inLanguage:locales[lang].tag,dateModified:guides.find(guide=>guide.slug===page.slug)!.dateModified,author:{'@id':organization['@id']},publisher:{'@id':organization['@id']},mainEntityOfPage:{'@id':`${url}#webpage`}})
  const editorialArticle = page.type === 'editorialArticle' ? editorialArticles.find(article => article.slug === page.slug)! : undefined
  if (editorialArticle) graph.push({'@type':'Article',headline:editorialArticle.title[lang],description:editorialArticle.description[lang],inLanguage:locales[lang].tag,datePublished:editorialArticle.publishedAt,dateModified:editorialArticle.updatedAt || editorialArticle.publishedAt,author:{'@id':organization['@id']},publisher:{'@id':organization['@id']},mainEntityOfPage:{'@id':`${url}#webpage`},...(editorialArticle.image ? {image:absolute(href('/', 'en')+editorialArticle.image.file)} : {})})
  if (page.type === 'industryArchive' || page.type === 'guideArchive') {
    const kind = page.type === 'industryArchive' ? 'industry' : 'guide'
    const listed = articlesOnPage(kind, page.pageNumber || 1)
    graph.push({'@type':'CollectionPage',url,name:page.title[lang],mainEntity:{'@type':'ItemList',numberOfItems:listed.length,itemListElement:listed.map((article,index)=>({'@type':'ListItem',position:index+1,name:article.title[lang],url:absolute(href(articlePath(article),lang))}))}})
  }
  if (page.type === 'quality') graph.push({'@type':'CollectionPage',name:page.title[lang],url,inLanguage:locales[lang].tag,mainEntity:{'@type':'ItemList',numberOfItems:qualityDocuments.length,itemListElement:qualityDocuments.map((d,i)=>({'@type':'ListItem',position:i+1,url:`${url}#${d.id}`,name:`${d.title[lang]} · ${d.number}`}))}})
  if (page.type === 'catalog') graph.push({'@type':'CollectionPage','@id':`${url}#collection`,name:page.title[lang],url,inLanguage:locales[lang].tag,mainEntity:{'@type':'ItemList',numberOfItems:bags.length,itemListElement:bags.map((bag,i)=>({'@type':'ListItem',position:i+1,name:bag.name[lang],url:absolute(href(`/products/${bag.slug}/`,lang))}))}})
  if(page.type==='collection'){const c=collections.find(c=>c.slug===page.slug)!;const members=collectionProducts(c);graph.push({'@type':'CollectionPage','@id':`${url}#collection`,name:c.name[lang],url,inLanguage:locales[lang].tag,mainEntity:{'@type':'ItemList',numberOfItems:members.length,itemListElement:members.map((b,i)=>({'@type':'ListItem',position:i+1,name:b.name[lang],url:absolute(href(`/products/${b.slug}/`,lang))}))}})}
  const currentBag = bags.find(b=>b.slug===page.slug)
  const project=page.type==='case'?projects.find(p=>p.slug===page.slug):undefined
  if(page.type==='cases') graph.push({'@type':'CollectionPage',url,name:page.title[lang],mainEntity:{'@type':'ItemList',numberOfItems:projects.length,itemListElement:projects.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.title[lang],url:absolute(href(casePath(p),lang))}))}})
  const shareImage = (project?projectFile(project.images[0]):page.type==='cases'?'images/tour/table.webp':undefined) || order?.photo || factoryPhoto || heroFile || (page.type === 'guide' && page.slug === 'insulated-bag-materials' ? guideImages[page.slug] : undefined) || editorialArticle?.image?.file || (currentBag?.image ? `images/products/${productImageFile(productImages(currentBag)[0].file)}` : 'images/factory/2026/longgang-production.webp')
  // Quote-only pages have no public offer or reviews; retain their gallery on WebPage.
  if (page.type === 'bag' && currentBag?.collection) {
    const webPage = graph.find(item=>item['@type']==='WebPage')!
    // These are made-to-order enquiries without a public checkout price.
    const serviceId = url + '#customization'
    webPage.mainEntity = {'@id':serviceId}
    webPage.image = productImages(currentBag).map(({file})=>absolute(href('/', 'en')+`images/products/${productImageFile(file)}`))
    graph.push({
      '@type':'Service', '@id':serviceId, url,
      name:copy ? copy.name+' | YUANEN' : tx('Custom manufacturing: ', '按需定制：', 'Fabricación a medida de ')[lang] + currentBag.name[lang],
      serviceType:copy?.name || currentBag.name[lang], description:page.description![lang],
      provider:{'@id':organization['@id']}, brand:{'@id':brandId},
      mainEntityOfPage:{'@id':webPage['@id']}, image:webPage.image
    })
  }
  const head = [
    `<title>${escape(page.title[lang])}</title>`,
    `<meta name="description" content="${escape(page.description![lang])}" />`,
    `<meta name="robots" content="${indexable && page.type !== '404' ? 'index, follow' : 'noindex, follow'}" />`,
    ...(page.type === '404' ? [] : [`<link rel="canonical" href="${escape(url)}" />`, ...(page.languages?.length===1 ? [] : [...languages.map(language=>`<link rel="alternate" hreflang="${locales[language].tag}" href="${escape(absolute(href(page.path,language)))}" />`), `<link rel="alternate" hreflang="x-default" href="${escape(absolute(href(page.path,'en')))}" />`])]),
    `<meta property="og:title" content="${escape(page.title[lang])}" />`,
    `<meta property="og:description" content="${escape(page.description![lang])}" />`,
    `<meta property="og:url" content="${escape(url)}" />`,
    `<meta property="og:type" content="${page.type==='guide'||page.type==='editorialArticle'?'article':'website'}" />`,
    `<meta property="og:locale" content="${locales[lang].og}" />`,
    `<meta property="og:image" content="${escape(absolute(href('/', 'en')+shareImage))}" />`,
    `<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}</script>`,
  ].join('\n    ')
  const clientModules: Record<string,string> = {configure:'src/Configurator.tsx',library:'src/Library.tsx',cases:'src/Cases.tsx',case:'src/Cases.tsx',orderNote:'src/OrderNotes.tsx',material:'src/Materials.tsx',materials:'src/Materials.tsx',application:'src/Applications.tsx',applications:'src/Applications.tsx',buyingQuestions:'src/buyer-questions/buyer-questions.tsx',home:'src/CustomerBrands.tsx',about:'src/FactoryPage.tsx',collection:'src/CollectionPage.tsx',catalog:'src/CatalogBrowser.tsx',bag:'src/ProductSections.tsx',contact:'src/Enquiry.tsx',customization:'src/CustomizationOrderOptions.tsx'}
  const clientModule = page.type === 'guide' && page.slug === 'insulated-bag-materials' ? 'src/ExpandedGuide.tsx' : page.slug==='insulated-shipping-container-liners' ? 'src/ContainerLinerSections.tsx' : page.slug==='insulated-shopping-trolley-bags' ? 'src/TrolleyBagSections.tsx' : page.slug==='insulated-wine-bags' ? 'src/WineBagSections.tsx' : page.slug==='insulated-drum-covers' ? 'src/DrumCoverSections.tsx' : page.slug==='insulated-ibc-covers' ? 'src/IBCCoverSections.tsx' : page.slug==='insulated-roll-cage-covers' ? 'src/CageCoverSections.tsx' : page.slug==='foil-bubble-insulation-rolls' ? 'src/BubbleRollSections.tsx' : page.slug==='insulated-pallet-covers' ? 'src/PalletCoverSections.tsx' : page.slug==='epe-foam-foil-insulation-rolls' ? 'src/InsulationRollSections.tsx' : page.type==='guide'&&page.slug==='bag-material-comparison' ? 'src/ExpandedComparisonGuide.tsx' : page.type==='guide'&&page.slug==='ice-pack-selection' ? 'src/ExpandedIceGuide.tsx' : page.type==='guide'&&page.slug==='custom-bag-order-checklist' ? 'src/ExpandedOrderGuide.tsx' : clientModules[page.type]
  const editorialModules = page.type==='custom' && lang==='en' ? ['src/OrderNotes.tsx','src/CustomizationOrderOptions.tsx'] : page.type === 'editorialArticle'
    ? ['src/EditorialArticlePage.tsx', `src/articles/${page.slug}.ts`]
    : ['guides', 'guideArchive', 'industryArchive'].includes(page.type) ? ['src/EditorialPages.tsx'] : []
  const initialModules = editorialModules.length ? editorialModules : clientModule ? [clientModule] : []
  // The below-fold sample study is rendered on the server and hydrated in its own boundary.
  if (['home','custom','applications'].includes(page.type)) initialModules.push('src/Showroom.tsx')
  return {html:renderToString(<App path={path}/>),head,lang:locales[lang].tag,url,clientModule,clientModules:initialModules}
}

const tradingName = 'Wenzhou Yuanen Crafts Co., Ltd.'
const facebookProfile = 'https://www.facebook.com/yuanenbag'
export const factoryGuide = ['# YUANEN | 温州远恩工艺品有限公司',
  tradingName + ' (YUANEN) manufactures insulated bags, box liners and ice packs in Wenzhou and Taizhou, China.',
  '- [International website](' + brand.site + '/)\n- [China website](' + brand.domesticSite + ')\n- [Official Facebook page](' + facebookProfile + ')',
  ...languages.map(lang=>{
 const page=(slug:string)=>brand.site+href(slug,lang)
 return ['## '+locales[lang].tag,scale[lang],equipment[lang],planning[lang],...['/about/','/cases/','/customization/','/quality/','/contact/'].map(slug=>'- ['+pages.find(p=>p.path===slug)!.title[lang]+']('+page(slug)+')')].join('\n\n')
}), '## Products and specifications', ...bags.map(b=>'- ['+purchaseProfile(b.slug).english.name+']('+brand.site+href('/products/'+b.slug+'/','en')+') '+purchaseProfile(b.slug).english.material), '## Overseas orders', ...orders.map(o=>'- ['+o.title+']('+brand.site+href('/customization/'+o.slug+'/','en')+') '+o.description), '## Materials and manufacturing', ...materials.map(m=>'- ['+m.title+']('+brand.site+href('/materials/'+m.slug+'/','en')+') '+m.description), '## Packaging applications', ...scenes.map(s=>'- ['+s.title+']('+brand.site+href('/applications/'+s.slug+'/','en')+') '+s.description)].join('\n\n')
