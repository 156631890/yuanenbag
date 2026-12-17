import {Lookbook} from './Lookbook'
import { compareAllProductDemand, productFamily, productFamilies, productMaterials, classificationFor } from './product-classification'
import { CollectionLinks } from './CollectionLinks'
import { useState } from 'react'
import { ArrowUpRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { bags, tx, type Bag, type Lang } from './data'
import { styleOptions, usageOptions } from './catalog-data'
import { href } from './routes'
import { ProductCard, ProductMedia, shades, ShadeLinks } from './Catalog'

const normalize=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const family=productFamily
export default function CatalogBrowser({lang}:{lang:Lang}) {
  const [range,setRange]=useState('all'), [material,setMaterial]=useState('all'), [style,setStyle]=useState('all'), [usage,setUsage]=useState('all'), [query,setQuery]=useState(''), [showFilters,setShowFilters]=useState(false)
  const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
  const ranges=[['all',t('All products','全部产品','Todos')],...productFamilies.map(([id,label])=>[id,label[lang]])]
  const clearDetails=()=>{setMaterial('all');setStyle('all');setUsage('all');setQuery('')}
  const reset=()=>{setRange('all');clearDetails()}
  const filtered=[...bags].sort(compareAllProductDemand).filter(b=>(range==='all'||family(b)===range)&&(material==='all'||classificationFor(b).material===material)&&(style==='all'||b.styles?.includes(style))&&(usage==='all'||b.uses?.includes(usage))&&normalize([b.name.en,b.name.zh,b.name.es,b.material[lang],b.use[lang],...styleOptions.filter(([id])=>b.styles?.includes(id)).map(([,v])=>v[lang]),...usageOptions.filter(([id])=>b.uses?.includes(id)).map(([,v])=>v[lang])].join(' ')).includes(normalize(query.trim())))
  const active=range!=='all'||material!=='all'||style!=='all'||usage!=='all'||query!==''
  const detailCount=[material,style,usage].filter(v=>v!=='all').length
  const own=filtered.filter(b=>b.collection), extended=filtered.filter(b=>!b.collection)
  const palette=shades.filter(b=>own.includes(b))
  const grid=(items:Bag[])=><div className="product-grid">{items.map(b=><ProductCard key={b.slug} bag={b} lang={lang} index={bags.indexOf(b)}/>)}</div>
  return <section className="container page-section product-catalog">
    <nav className="breadcrumbs" aria-label={t('Breadcrumb','面包屑导航','Ruta de navegación')}><a href={href('/',lang)}>{t('Home','首页','Inicio')}</a><span>/</span><span aria-current="page">{t('Products','产品中心','Productos')}</span></nav>
    <div className="catalog-heading"><div><span className="eyebrow">{t('THE PRODUCT COLLECTION','远恩产品系列','COLECCIÓN DE PRODUCTOS')}</span><h1>{t('Insulated Bags & Cold-Chain Packaging','保温袋与冷链包装产品','Bolsas térmicas y embalaje de cadena de frío')}</h1><p>{t('Choose a product type or search by use. Each page shows the construction, what to measure and how to request a sample.','从铝箔保温袋、外卖手提袋到配套冰袋。先选袋型，再按您的品牌定制材质、尺寸与印刷。','Explore bolsas térmicas, bolsas para comida y embalajes de frío. Elija el formato y personalice material, medidas e impresión.')}</p></div><a className="text-link" href={href('/configure/',lang)}>{t('Product finder','在线选型','Selector de productos')}<ArrowUpRight size={18}/></a></div>
    <div className="catalog-controls"><div className="range-tabs" aria-label={t('Product ranges','产品系列','Gamas de productos')}>{ranges.map(([id,label])=><button key={id} aria-pressed={range===id} onClick={()=>{clearDetails();setRange(id)}}>{label}<span>{id==='all'?bags.length:bags.filter(b=>family(b)===id).length}</span></button>)}</div>
    <div className="catalog-searchbar"><label className="product-search"><Search size={19}/><input aria-label={t('Search products','搜索产品','Buscar productos')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('Search…','搜索产品…','Buscar…')}/>{query&&<button type="button" className="icon-button" aria-label={t('Clear search','清空搜索','Borrar búsqueda')} onClick={()=>setQuery('')}><X size={17}/></button>}</label><button className="filter-toggle" aria-expanded={showFilters} aria-controls="advanced-product-filters" onClick={()=>setShowFilters(!showFilters)}><SlidersHorizontal size={17}/>{t('Filter','筛选','Filtrar')}{detailCount>0&&<span>{detailCount}</span>}</button></div>
    <div id="advanced-product-filters" className="advanced-filters" hidden={!showFilters}><label>{t('Material','材质','Material')}<select value={material} onChange={e=>setMaterial(e.target.value)}><option value="all">{t('All materials','全部材质','Todos los materiales')}</option>{productMaterials.filter(([id])=>bags.some(b=>classificationFor(b).material===id)).map(([id,label])=><option key={id} value={id}>{label[lang]}</option>)}</select></label><label>{t('Construction features','结构特点','Características')}<select value={style} onChange={e=>setStyle(e.target.value)}><option value="all">{t('All features','全部结构特点','Todas las características')}</option>{styleOptions.filter(([id])=>bags.some(b=>b.styles?.includes(id))).map(([id,label])=><option key={id} value={id}>{label[lang]}</option>)}</select></label><label>{t('Application','应用场景','Aplicación')}<select value={usage} onChange={e=>setUsage(e.target.value)}><option value="all">{t('All applications','全部用途','Todas las aplicaciones')}</option>{usageOptions.filter(([id])=>bags.some(b=>b.uses?.includes(id))).map(([id,label])=><option key={id} value={id}>{label[lang]}</option>)}</select></label></div></div>
    <div className="results-bar"><p role="status" aria-live="polite">{t(`${filtered.length} products`,`共 ${filtered.length} 款产品`,`${filtered.length} productos`)}</p>{active&&<button className="reset-filters" onClick={reset}><RotateCcw size={14}/>{t('Reset filters','重置筛选','Restablecer filtros')}</button>}</div>
    {palette.length>0&&<ColourRange key={palette.map(b=>b.slug).join()} choices={palette} lang={lang}/>}
    {!active&&<Lookbook lang={lang}/>}
    {own.length>palette.length&&<section className="catalog-group"><div className="catalog-group-title"><h2>{t('Insulated packaging collection','保温包装系列','Colección de embalajes térmicos')}</h2><span>YUANEN / 2026</span></div>{grid(own.filter(b=>!palette.includes(b)))}</section>}
    {extended.length>0&&<section className="catalog-group extended-group"><div className="catalog-group-title"><h2>{t('Materials & custom formats','材质与定制袋型','Materiales y formatos a medida')}</h2><a className="text-link" href={href('/guides/bag-material-comparison/',lang)}>{t('Compare materials','选材指南','Comparar materiales')}<ArrowUpRight size={16}/></a></div><p className="range-explanation">{t('Explore additional development directions. Reference designs and format illustrations are identified on each product.','更多选材与开发方向，参考款与袋型示意已分别标注。','Explore más opciones de desarrollo. Las referencias e ilustraciones están identificadas en cada producto.')}</p>{grid(extended)}</section>}
    {!filtered.length&&<div className="empty-state"><Search size={32}/><h2>{t('No matching products','没有匹配的产品','No hay productos coincidentes')}</h2><p>{t('Try another keyword or reset your filters.','换一个关键词，或重置筛选条件。','Pruebe otra palabra o restablezca los filtros.')}</p><button className="button outline" onClick={reset}>{t('Reset filters','重置筛选','Restablecer filtros')}</button></div>}
    <CollectionLinks lang={lang}/><div className="catalog-help"><div><span className="eyebrow">{t('YOUR NEXT PACKAGING PROJECT','开始您的包装项目','SU PRÓXIMO PROYECTO')}</span><h2>{t('A different size, print or construction?','尺寸、印花、结构，都可以沟通。','¿Otra medida, impresión o estructura?')}</h2><p>{t('Share the contents, quantity and destination. We will help define the right specification.','告诉我们内装物、采购数量与目的地，一起明确合适的产品方案。','Comparta contenido, cantidad y destino para definir la especificación adecuada.')}</p></div><a className="button primary" href={href('/contact/',lang)}>{t('Start an enquiry','提交定制需求','Preparar consulta')}<ArrowUpRight size={18}/></a></div>
  </section>
}

function ColourRange({choices,lang}:{choices:Bag[];lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const [selected,select]=useState(choices[0])
 const [pin,setPin]=useState<Bag>()
 const [scene,setScene]=useState(false)
 const [qty,setQty]=useState('')
 const path=(b:Bag)=>href('/products/'+b.slug+'/',lang)+(valid?'?qty='+qty:'')
 const choose=(b:Bag)=>{
  if(pin===b)setPin(selected)
  select(b)
 }
 const view=(b:Bag)=><a className="range-shot" key={b.slug} href={path(b)}>
   <ProductMedia bag={b} lang={lang} photoIndex={scene?1:0} detail sizes="(max-width:760px) 94vw, 600px"/>
   <span>{b.colourName?.[lang]} <ArrowUpRight size={16}/></span>
 </a>
 const valid=/^[1-9]\d{0,8}$/.test(qty)&&Number(qty)<=100000000
 return <section className="colour-range" aria-labelledby="range-title">
   <div className="range-stage">
    <div className="range-views">{pin&&view(pin)}{view(selected)}</div>
    <div className="range-tools">
     <button type="button" aria-pressed={!scene} onClick={()=>setScene(false)}>{t('Bag only','单品','Bolsa')}</button>
     <button type="button" aria-pressed={scene} onClick={()=>setScene(true)}>{t('In use','搭配展示','En uso')}</button>
    </div>
   </div>
   <div className="range-spec">
    <div className="range-kicker">{t('Bakery collection','烘焙保温系列','Colección de pastelería')}　/　{choices.length.toString().padStart(2,'0')}</div>
    <h2 id="range-title">{t('Zip-top bakery coolers','手提拉链保温包','Bolsas térmicas con cremallera')}</h2>
    <ShadeLinks bag={selected} lang={lang} choices={choices} preview={choose}/>
    {choices.length>1&&<button type="button" className="pin-colour" aria-pressed={!!pin} onClick={()=>{
     if(pin)setPin(undefined)
     else{setPin(selected);select(choices.find(b=>b!==selected)!)}
    }}>{pin?t('Close comparison','退出对比','Cerrar comparación'):t('Compare two colours','对比两种颜色','Comparar dos colores')} <span aria-hidden="true">{pin?'−':'+'}</span></button>}
    <div className="range-order"><label>{t('Quantity (optional)','数量（选填）','Cantidad (opcional)')}
     <input type="number" value={qty} min="1" max="100000000" inputMode="numeric" placeholder={t('Pieces','件','Unidades')} onChange={e=>setQty(e.target.value)}/></label>
     <a className="range-link" href={path(selected)}>{t('View details','查看详情','Ver detalles')} <ArrowUpRight size={17}/></a>
    </div>
    {qty&&!valid?<span role="alert">{t('Enter 1–100,000,000 pieces.','请填写 1 至 100000000 的整数。','Indique de 1 a 100 000 000 unidades.')}</span>:
     <a className="range-quote" href={href('/contact/',lang)+'?bag='+selected.slug+(valid?'&qty='+qty:'')}>{t('Request a quote','获取报价','Cotizar')} · {selected.colourName?.[lang]} <ArrowUpRight size={17}/></a>}
   </div>
 </section>
}
