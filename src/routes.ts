// Product summaries are emitted into static HTML; client routing only needs titles.
const productDescriptions: Record<string, import('./data').Text> = import.meta.env.SSR
  ? (await import('./seo-descriptions')).productDescriptions
  : {}
import { collections } from './collections'
import { bags, guides, tx, type Lang, type Text } from './data'
import { archivePageCount, archivePath, articlePath, editorialArticles, industryArticles } from './editorial-route-data'
export type Page = { path: string; type: string; title: Text; description?: Text; slug?: string; pageNumber?: number; languages?: readonly Lang[] }
// Descriptions are emitted into static HTML by the server. The client router
// only updates the document title; archive descriptions load with its page module.
const editorialDescriptions = import.meta.env.SSR
  ? Object.fromEntries((await import('./editorial-index.json')).default.map(article => [article.slug, article.description]))
  : {}
const applicationIndex = [
  [
    "bakery-cake-packaging",
    "Insulated Cake Bags for Bakeries and Cake Delivery"
  ],
  [
    "coffee-bubble-tea-delivery",
    "Insulated Coffee and Bubble Tea Delivery Bags"
  ],
  [
    "restaurant-takeaway-packaging",
    "Insulated Takeaway Bags for Restaurants and Catering"
  ],
  [
    "grocery-fresh-food-delivery",
    "Insulated Grocery Bags for Fresh Food Delivery"
  ],
  [
    "seafood-frozen-food-shipping",
    "Insulated Box Liners for Seafood and Frozen Food"
  ],
  [
    "cold-chain-packaging",
    "Cold Chain Packaging for Chilled Parcels and Tubs"
  ],
  [
    "industrial-thermal-protection",
    "Thermal Covers for Pallets, Drums, IBCs and Cages"
  ],
  [
    "custom-printed-packaging",
    "Custom Printed Insulated Bags and Artwork Proofs"
  ]
]
import materialIndex from './materials-index.json'
const materialCopy = import.meta.env.SSR ? (await import('./materials.json')).default : []
import orderIndex from './order-index.json'
const orderCopy = import.meta.env.SSR ? (await import('./order-notes.json')).default : []
const applicationCopy = import.meta.env.SSR ? (await import('./application-data.json')).default : []
const englishOnly = (en:string) => ({en,zh:'',es:''})
// The client resolves one document per navigation. Keep project copy off unrelated routes.
const caseRoutes:Page[] = import.meta.env.SSR || /\/cases\//.test(window.location.pathname)
  ? await import('./projects').then(({projects,casePath}) => projects.map(p=>({path:casePath(p),type:'case',slug:p.slug,title:tx(p.title.en+' | YUANEN Projects',p.title.zh+' | 远恩定制案例',p.title.es+' | Proyectos YUANEN'),description:p.note})))
  : []
export const pages: Page[] = [
 {path:'/configure/',type:'configure',title:tx('Product Finder & Custom Packaging Configurator | YUANEN','在线产品选型与定制配置 | 远恩','Selector y configurador de embalajes | YUANEN'),description:tx('Compare packaging by use and dimensions, choose finishes and prepare a downloadable enquiry.','根据场景和装载尺寸对比保温产品，选择材料及工艺，下载定制清单并询价。','Compare medidas y usos, seleccione acabados y prepare una solicitud de embalaje personalizado.')},
 {path:'/materials-guide/',type:'library',title:tx('Compare Insulation Materials & Processes | YUANEN','保温材料与生产工艺对比中心 | 远恩','Comparar materiales y procesos térmicos | YUANEN'),description:tx('Compare eight insulation materials and manufacturing steps with factory photos and sample checks.','结合工厂实拍对比八项保温材料与生产工艺，了解打样时需要核对的细节。','Compare ocho materiales y procesos de fabricación con fotos y controles de muestras.')},
  {path:'/cases/',type:'cases',title:tx('Custom Packaging Projects & Printed Bags | YUANEN','保温袋客户案例与定制实拍 | 远恩','Proyectos de bolsas personalizadas | YUANEN'),description:tx('Explore printed bag projects in tea shops, cafés, bakeries and takeaway counters with photos, short films and linked packaging options.','查看远恩茶饮、咖啡、烘焙和外卖定制包装实拍，比较图案、提手和袋型，了解相近产品。','Explore ejemplos de bolsas impresas para cafeterías, pastelerías y comida para llevar con fotos, vídeos y opciones de embalaje.')},
  ...caseRoutes,
  ...orderIndex.map(([slug,title]):Page=>({
    path:'/customization/'+slug+'/',slug,type:'orderNote',languages:['en'],
    title:englishOnly(title+' | YUANEN'),
    description:englishOnly(orderCopy.find(m=>m.slug===slug)?.description || '')
  })),
  {path:'/materials/',type:'materials',languages:['en'],title:englishOnly('Insulated Packaging Materials and Manufacturing | YUANEN'),description:englishOnly('Explore foil facings, EPE foam, nonwoven fabric and bubble insulation. See how YUANEN laminates, prints, forms and checks insulated packaging.')},
  ...materialIndex.map(({slug,title}):Page=>({
    path:'/materials/'+slug+'/',slug,type:'material',languages:['en'],
    title:englishOnly(title+' | YUANEN'),
    description:englishOnly(materialCopy.find(m=>m.slug===slug)?.description || '')
  })),
  ...applicationIndex.map(([slug,title]):Page=>({
    path:'/applications/'+slug+'/', slug, type:'application', languages:['en'],
    title:englishOnly(title+' | YUANEN'),
    description:englishOnly(applicationCopy.find(s=>s.slug===slug)?.description || '')
  })),
  {path:'/buying-questions/',type:'buyingQuestions',languages:['en'],title:tx("Insulated Bag and Cold-Chain Packaging Buying Questions | YUANEN",'保温袋采购问答 | 远恩','Preguntas sobre embalaje térmico | YUANEN'),description:import.meta.env.SSR ? tx("Compare insulated bags, box liners, pallet covers and coolant packs. Check fit, materials, temperature tests and landed cost before a wholesale order.",'核对冷链包装的尺寸、材料和报价。','Compare medidas, materiales y cotizaciones de embalaje térmico.') : undefined},
  {path:'/quality/',type:'quality',title:tx('Factory Audits & Material Test Reports | YUANEN','关联工厂审核与材料检测资料 | 远恩','Auditorías de fábrica e informes de materiales | YUANEN'),description:import.meta.env.SSR ? tx('See how YUANEN checks materials and separates nonconforming goods. Review affiliated factory BSCI audits, CTT sample reports and OEKO-TEX certificate scope.','查看远恩车间材料测厚与不合格品隔离实拍，核对关联工厂 BSCI 审核、CTT 样品报告及 OEKO-TEX 面料证书的主体、日期与适用范围。','Vea el control de espesor y la separación de productos no conformes. Consulte auditorías BSCI de plantas vinculadas, informes CTT y el alcance de OEKO-TEX.') : undefined},
  {path:'/',type:'home',title:tx('Insulated & Cold Chain Packaging Manufacturer | YUANEN','远恩 | 保温冷链包装生产厂家','Fabricante de embalaje térmico y cadena de frío | YUANEN'),description:import.meta.env.SSR ? tx('YUANEN makes insulated bags and ice packs for delivery and cold chains. Explore 28,800 m² of facilities in China and custom printing for your packaging.','远恩生产铝箔保温袋、无纺布外卖袋和冰袋，三地生产布局面积合计 28,800 平方米，综合日产能超过 300 万件。了解印刷定制、材料选择与工厂设备。','YUANEN fabrica bolsas térmicas y acumuladores de frío. Descubra 28.800 m² de instalaciones en China y opciones de impresión para sus envases.') : undefined},
  {path:'/products/',type:'catalog',title:tx('Insulated Bags & Cold Chain Products | YUANEN','保温袋与冷链产品中心 | 远恩','Bolsas térmicas y productos de cadena de frío | YUANEN'),description:import.meta.env.SSR ? tx('Explore insulated packaging: lunch cooler bags, bakery cake carriers, foil pouches, insulated delivery totes and ice packs. Review real sample photos and specifications.','探索保温冷链产品：午餐保温包、烘焙蛋糕保温包、铝箔袋、保温外卖袋及冰袋，查看实拍样品与定制规格。','Explore bolsas térmicas de almuerzo y pastelería, bolsas de aluminio y reparto, y acumuladores de frío. Consulte fotos de muestras y especificaciones.') : undefined},
  {path:'/applications/',type:'applications',title:tx('Insulated Packaging by Industry and Application | YUANEN','餐饮配送、商超与冷链包装应用 | 远恩','Embalaje para reparto, supermercados y cadena de frío | YUANEN'),description:import.meta.env.SSR ? tx('Compare bags, liners, thermal covers and coolant packs for bakery orders, drinks, takeaway meals, grocery delivery, frozen shipments and industrial loads.','按外卖餐盒、商超手提及生鲜运输需求选择保温袋与冰袋，比较装载、封口、冰源空间和路线测试要求。','Elija bolsas térmicas y refrigerantes para comidas, compras y alimentos frescos. Compare carga, cierres, espacio y ensayos de ruta.') : undefined},
  ...collections.map(c=>({path:`/collections/${c.slug}/`,type:'collection',slug:c.slug,title:c.title,description:c.description})),
  ...bags.map(b=>({path:`/products/${b.slug}/`,type:'bag',title:b.seoTitle||tx(`${b.name.en}: Materials & Specifications | YUANEN`,`${b.name.zh}：材质与规格 | 远恩`,`${b.name.es}: materiales y especificaciones | YUANEN`),description:productDescriptions[b.slug]||b.intro,slug:b.slug})),
  {path:'/customization/',type:'custom',title:tx('Custom Insulated Bags and Overseas Ordering | YUANEN','保温袋定制・打样与批量订购流程 | 远恩','Bolsas térmicas a medida: muestras y pedidos | YUANEN'),description:import.meta.env.SSR ? tx('Plan a custom insulated bag order with YUANEN. Compare OEM and ODM options, samples, print minimums, lead times, export cartons and factory records.','保温袋定制如何选择常规印刷和数码印刷？确认袋型尺寸、样稿和每款数量，了解远恩如何通过 ERP 协调生产及分批发货。','Compare la impresión convencional y digital para bolsas térmicas. Confirme medidas, muestras y cantidades antes de programar la producción y los envíos parciales.') : undefined},
  {path:'/about/',type:'about',title:tx('Insulated Bag Factory: Equipment & Quality Control | YUANEN','远恩保温袋工厂 | 生产设备、三地布局与质量管理','Fábrica de bolsas térmicas: maquinaria y calidad | YUANEN'),description:import.meta.env.SSR ? tx('Visit YUANEN’s 28,800 m² manufacturing network in China. See foil lamination, nonwoven printing, thickness checks and how we plan orders across three locations.','温州远恩在浙江温州、山东、湖南三地生产布局面积共 28,800 平方米。查看铝箔厂和无纺布厂约 30 台主要设备的分工、材料测厚、ERP 排产和隔离区实拍。','Conozca las instalaciones de YUANEN en China, con 28.800 m² en tres zonas. Vea la laminación, la impresión, el control de espesor y la gestión de pedidos.') : undefined},
  {path:'/guides/',type:'guides',title:tx('Insulated Packaging Materials & Buying Guides | YUANEN','保温冷链包装材质与采购指南 | 远恩','Materiales y guías de compra de embalaje térmico | YUANEN'),description:import.meta.env.SSR ? tx('Compare foil bags, fabric coolers, box liners and ice packs. Specify insulation materials and prepare MOQ, sampling and quotation questions before ordering.','比较铝箔袋、面料保温包、箱内衬和冰袋，确认隔热材料，准备起订量、打样与报价问题后再下单。','Compare bolsas de aluminio y tejido, revestimientos y refrigerantes. Especifique materiales y prepare preguntas de mínimos, muestras y cotización.') : undefined},
  ...guides.map(g=>({path:`/guides/${g.slug}/`,type:'guide',title:tx(`${g.title.en} | YUANEN`,`${g.title.zh} | 远恩`,`${g.title.es} | YUANEN`),description:g.summary,slug:g.slug})),
  ...Array.from({length:archivePageCount('guide')-1},(_,index)=>{const pageNumber=index+2;return {path:archivePath('guide',pageNumber),type:'guideArchive',pageNumber,title:tx(`Buying Guides, Page ${pageNumber} | YUANEN`,`采购指南第 ${pageNumber} 页 | 远恩`,`Guías de compra, página ${pageNumber} | YUANEN`),description:tx(`Insulated packaging buying guides, page ${pageNumber}. Review material choices, sample checks and order preparation in earlier articles.`,`保温包装采购指南第 ${pageNumber} 页，继续查阅材料选型、样品核对和订单准备等采购文章。`,`Guías de compra de embalaje térmico, página ${pageNumber}. Consulte artículos anteriores sobre materiales, revisión de muestras y preparación de pedidos.`)}}),
  ...(industryArticles.length ? [{path:'/industry-news/',type:'industryArchive',pageNumber:1,title:tx('Insulated Packaging Industry News | YUANEN','保温包装行业动态 | 远恩','Actualidad del embalaje térmico | YUANEN'),description:tx('Read packaging industry news on food containers, cold chain shipping and material changes. Each report links to the original source and identifies the market.','查看食品包装、冷链配送与材料变化的行业动态。每篇标明事件时间、消息来源及适用市场，方便采购人员核对原文。','Consulte novedades sobre envases alimentarios, cadena de frío y materiales de embalaje. Cada noticia indica la fecha, el mercado y la fuente original.')}]:[]),
  ...Array.from({length:Math.max(0,archivePageCount('industry')-1)},(_,index)=>{const pageNumber=index+2;return {path:archivePath('industry',pageNumber),type:'industryArchive',pageNumber,title:tx(`Industry News, Page ${pageNumber} | YUANEN`,`行业动态第 ${pageNumber} 页 | 远恩`,`Actualidad del sector, página ${pageNumber} | YUANEN`),description:tx(`Insulated packaging industry news, page ${pageNumber}. Read earlier updates with original sources, dates and the relevant markets for packaging buyers.`,`保温包装行业动态第 ${pageNumber} 页，查阅较早发布的事件、原始来源、日期及相关采购市场。`,`Actualidad del embalaje térmico, página ${pageNumber}. Consulte noticias anteriores con fuentes originales, fechas y mercados relevantes para compradores.`)}}),
  ...editorialArticles.map(article=>({path:articlePath(article),type:'editorialArticle',slug:article.slug,title:tx(`${article.title.en} | YUANEN`,`${article.title.zh} | 远恩`,`${article.title.es} | YUANEN`),description:editorialDescriptions[article.slug]})),
  {path:'/contact/',type:'contact',title:tx('Request a Custom Insulated Packaging Quote | YUANEN','保温冷链包装定制询价 | 远恩','Solicitar cotización de embalaje térmico | YUANEN'),description:import.meta.env.SSR ? tx('Prepare a quote request for insulated bags, foil liners or ice packs with size, quantity, artwork and destination. Download your brief or contact YUANEN.','填写保温袋、铝箔内衬或冰袋的尺寸、数量、图稿及目的地，整理和下载询价需求，联系远恩获取报价。','Prepare su consulta de bolsas térmicas, revestimientos o refrigerantes con medidas, cantidad, diseño y destino. Descargue el resumen o contacte con YUANEN.') : undefined},
  {path:'/privacy/',type:'privacy',title:tx('Privacy & Enquiry Data | YUANEN','隐私与询价数据说明 | 远恩'),description:import.meta.env.SSR ? tx('How the YUANEN website handles your enquiry brief, local downloads and optional email links.','了解远恩网站如何处理询价需求、本地下载及可选的邮件链接。') : undefined},
]
import {buyerCopy} from './buyer-copy'
for (const page of pages) {
  for (const lang of ['en','zh','es'] as const) {
    const copy=buyerCopy[(lang==='en'?'':'/'+lang)+page.path]
    if (!copy) continue
    const [title,,,description]=copy
    page.title={...page.title,[lang]:title}
    if (page.description && description) page.description={...page.description,[lang]:description}
  }
}
export const base = import.meta.env.BASE_URL.replace(/\/$/,'')
export const href = (path:string,lang:Lang) => `${base}${lang==='en'?'':`/${lang}`}${path}`
export function resolveRoute(path:string) {
  let clean = decodeURI(path.split('?')[0])
  if (base && clean.startsWith(`${base}/`)) clean = clean.slice(base.length)
  const lang:Lang = /^\/zh(?:\/|$)/.test(clean)?'zh':/^\/es(?:\/|$)/.test(clean)?'es':'en'
  if(lang!=='en') clean = clean.slice(lang.length+1) || '/'
  if(!clean.endsWith('/')) clean += '/'
  const page = pages.find(p=>p.path===clean && (!p.languages || p.languages.includes(lang)))
  return {lang, page:page || {path:'/404/',type:'404',title:tx('Page not found | YUANEN','页面不存在 | 远恩'),description:tx('Find your way back to YUANEN packaging.','返回远恩包装网站。')}}
}
