import {ProjectLinks} from '#page-components'
import {Suspense} from 'react'
import SampleSeries from './SampleSeries'
import {sampleLabels,groupedSamples} from './sample-options'
import ProductOrderSection from './ProductOrderSection'
import { ArrowUpRight, Package, Layers3, Snowflake, Ruler, FileText, Clock3 } from 'lucide-react'
import { tx, type Bag, type Lang } from './data'
import { href } from './routes'
import { fitPhoto, productImages, productImageFile, imageUrl, productDetailImage, imageSize, isMeasurementPhoto } from './product-media'
import { responsiveImage } from './responsive-images'
import { commercialProfile } from './commercial-data'
import { OrderOptions, CommercialLeadTimes, StockSizes } from './CommercialDetails'
import DocumentationLink from './DocumentationLink'
import { icePhotoSpecifications } from './ice-photo-products'
import { usePurchaseProfile } from './usePurchaseProfile'
export default function ProductSections({bag,lang}:{bag:Bag;lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const ice=bag.type==='ice', foil=bag.type==='foil', paper=bag.slug==='paper-insulated-delivery-bags'
 const commercial=commercialProfile(bag.slug)
 const purchase=usePurchaseProfile(bag.slug)
 const sections=[
 ['applications',t('Applications','应用场景','Aplicaciones')],
 ['materials',t('Materials & construction','材料及工艺','Materiales y fabricación')],
 ['features',t('Product functions','产品功能','Funciones')],
 ['order-quantities',t('Order quantities','定制数量与分段','Cantidades')],
 ['pricing',t('MOQ & pricing','起订量与价格','Pedido mínimo y precio')],
 ['delivery',t('Lead time','交货时间','Plazos')],
 ['dimensions',t('Dimensions','产品尺寸','Medidas')],
 ['export',t('Export documentation','出口资料','Documentación de exportación')],
 ...(bag.slug==='foil-insulated-box-liners'?[
 ['chocolate-packaging',t('Chocolate packing','巧克力包装','Embalaje de chocolate')],
 ['meal-kit-packaging',t('Meal-kit packing','食材包装箱','Embalaje de kits de comida')],
 ['seafood-packaging',t('Seafood packing','海鲜装箱','Embalaje de pescado y marisco')]]:[])]
 const heading=(i:number,icon:React.ReactNode)=><div className="detail-block-heading"><span>{String(i+1).padStart(2,'0')}</span><h2>{sections[i][1]}</h2>{icon}</div>
 const contact=`${href('/contact/',lang)}?bag=${bag.slug}`
 // Some catalogue references resolve to the same standardized hero under several file names.
 const gallery=productImages(bag)
 const cooler=bag.image?.startsWith('custom-insulated-bags/')
 const selected=new Set([gallery[0],fitPhoto(bag,gallery)].filter(Boolean).map(g=>productImageFile(g.file)))
 const panels=(['application','detail','structure'] as const).map(kind=>{
  const file=cooler
   ? kind==='application'?bag.gallery?.[1]:kind==='structure'?bag.gallery?.find(f=>/-(structure|open)\.webp$/.test(f)):undefined
   : productDetailImage(bag.slug,kind)
  if(!file||selected.has(productImageFile(file))) return null
  selected.add(productImageFile(file))
  return file
 })
 const visual=(kind:'application'|'detail'|'structure',label:string)=>{
  const file=panels[kind==='application'?0:kind==='detail'?1:2]
  if(!file) return null
  if(cooler) label=kind==='application'?t('Packing example','搭配示意','Ejemplo de uso'):t('Bag construction','包体结构','Estructura de la bolsa')
  if(isMeasurementPhoto(file)) label=t('Material sample measurement','材料样品测厚','Medición de muestra de material')
 return <figure className={`product-editorial-figure editorial-${kind}`}><img src={imageUrl(file)} alt={`${bag.short[lang]} — ${label}`} {...imageSize(file)} {...responsiveImage(`images/products/${file}`,'(max-width:650px) calc(100vw - 36px), 440px')} loading="lazy"/><figcaption><span>{label}</span><span>{isMeasurementPhoto(file)?t('Material measurement reference · confirm ordered thickness','材料测厚参考 · 订单厚度另行确认','Medición de material · confirmar espesor del pedido'):file.startsWith('photos-2026-09/')?t('Sample photograph · confirm order specifications','样品实拍 · 订单规格另行确认','Fotografía de muestra · confirmar especificaciones'):t('Confirm specifications with the approved sample','以确认样品为准','Confirmar con la muestra aprobada')}</span></figcaption></figure>
 }

 const samples=Object.entries(sampleLabels).filter(([id,s])=>s.bag===bag.slug&&!groupedSamples[bag.slug]?.includes(id))
 return <div className="product-specification">
 <nav className="detail-jump-nav" aria-label={t('Product details','产品详情导航','Detalles del producto')}>{sections.map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}</nav>
 <section className="detail-block" id="applications">{heading(0,<Package size={24}/>)}<div className="detail-columns"><div className="application-copy"><h3>{bag.use[lang]}</h3><p>{bag.intro[lang]}</p>{(lang!=='en'||commercial)&&<p>{purchase.measure[lang]}</p>}<div className="application-check"><span className="eyebrow">{t('DEFINE YOUR PACK-OUT','明确实际包装方案','DEFINA SU EMBALAJE')}</span>{[t('Contents & filled weight','内装物与装载重量','Contenido y peso'),t('Route & ambient conditions','配送路线与环境条件','Ruta y condiciones ambientales'),t('Container & coolant fit','容器与冰源匹配','Ajuste de recipiente y refrigerante')].map(x=><p key={x}>{x}</p>)}</div></div><div className="application-visual">{visual('application',ice?t('Pack formats for selection','冰袋款式选型','Formatos de acumuladores'):t('Packing application','装载应用','Aplicación de embalaje'))}</div></div></section>
 <SampleSeries slug={bag.slug} lang={lang} contact={contact}/>
 {samples.length>0&&<section className="sample-pair">
  <div><h2>{t('Colour references','实物配色参考','Referencias de color')}</h2>
   <p>{t('Choose a sample for your enquiry. We will confirm the handle, closure and dimensions separately.','选择配色可直接带入询价。提手、封口和尺寸需另行确认。','Elija una muestra para su consulta. Confirmaremos asas, cierre y medidas por separado.')}</p></div>
  {samples.map(([id,s])=>{
    const src='images/colour-room/'+id+'.webp'
    return <a key={id} href={contact+'&sample='+id}>
     <img src={import.meta.env.BASE_URL+src} {...responsiveImage(src,'(max-width:760px) 44vw, 320px')} alt={s.name[lang]} loading="lazy"/>
     <span>{s.name[lang]} <ArrowUpRight size={17}/></span>
    </a>
  })}
 </section>}
 {bag.slug==='self-seal-non-woven-bakery-bags'&&<section className="bakery-film">
  <video controls playsInline muted preload="none" width="540" height="960" poster={import.meta.env.BASE_URL+'images/colour-room/bakery.webp'} src={import.meta.env.BASE_URL+'images/colour-room/01868.mp4'} aria-label={t('Printed bakery sample','烘焙袋印刷样品','Muestra de pastelería')}/>
  <div><h2>{t('Print and handle placement','印刷与提手位置','Posición de las asas y del dibujo')}</h2>
  <p>{t('See how the printed panel sits below the handles on a workshop sample. Your artwork and bag size are confirmed during sampling.','通过车间样袋查看印刷图案与提手的相对位置。实际图案和袋型尺寸以打样确认为准。','Observe la impresión bajo las asas en una muestra del taller. El diseño y las medidas se confirman al preparar la muestra.')}</p>
  <a href={contact}>{t('Discuss your artwork','咨询印刷方案','Consultar diseño')} ↗</a></div>
 </section>}
 <section className="detail-block" id="materials">{heading(1,<Layers3 size={24}/>)}<div className="detail-columns"><div><h3>{bag.material[lang]}</h3><p>{purchase.construction[lang]}</p><ul className="detail-list">{bag.considerations.slice(0,2).map(x=><li key={x.en}>{x[lang]}</li>)}</ul></div>{visual('detail',t('Material & seam detail','材质与封边细节','Material y uniones'))}</div></section>
 <section className="detail-block" id="features">{heading(2,<Snowflake size={24}/>)}<div className="product-function-layout"><div className="function-grid">{purchase.features.map(({title,body})=><div key={title.en}><h3>{title[lang]}</h3><p>{body[lang]}</p></div>)}</div>{visual('structure',t('Product form & construction','袋型与结构展示','Forma y construcción'))}<p className="technical-note">{t('Temperature range and retention time depend on the complete loaded system and test conditions. No untested hour or temperature rating is claimed.','保温时长与温度范围取决于完整装载方案及测试条件，应以对应测试结果确认。','Temperatura y duración dependen del sistema cargado y de las condiciones de ensayo. Deben confirmarse mediante pruebas correspondientes.')}</p></div></section>
 <ProductOrderSection bag={bag} lang={lang} id="order-quantities" number={4} title={sections[3][1]}/>
 <ProductOrderSection bag={bag} lang={lang} id="pricing" number={5} title={sections[4][1]}/>
 <ProductOrderSection bag={bag} lang={lang} id="delivery" number={6} title={sections[5][1]}/>
 <section className="detail-block" id="dimensions">{heading(6,<Ruler size={24}/>)}{commercial?<StockSizes profile={commercial} lang={lang}/>:<><div className="detail-columns"><div>{icePhotoSpecifications[bag.slug]&&<p className="technical-note">{icePhotoSpecifications[bag.slug][lang]}</p>}<h3>{ice?t('Check empty and prepared pack dimensions.','分别核对空袋与准备后的尺寸。','Compruebe medidas en vacío y tras preparar el acumulador.'):t('How to measure for a good fit','确认可用空间，不只看外尺寸。','Defina el espacio útil, además del exterior.')}</h3><p>{purchase.measure[lang]}</p><p className="technical-note">{ice?t('Ask for the available specifications and measurement tolerances. Use mm or inches consistently (1 in = 25.4 mm).','索取可供规格及测量公差，使用统一单位：毫米或英寸（1 英寸 = 25.4 毫米）。','Solicite especificaciones disponibles y tolerancias. Use mm o pulgadas de forma consistente (1 pulgada = 25,4 mm).'):t('Custom dimensions and tolerances are confirmed during sampling. Supply mm or inches consistently (1 in = 25.4 mm).','定制尺寸与公差在打样时确认。可使用毫米或英寸，并保持单位一致（1 英寸 = 25.4 毫米）。','Medidas y tolerancias se confirman con muestras. Use mm o pulgadas de forma consistente (1 pulgada = 25,4 mm).')}</p></div><div className="dimension-guide"><span>{bag.slug==='insulated-ice-cream-delivery-bags'?'Ø × H':ice?'W × H × T':'W × D × H'}</span><p>{bag.slug==='insulated-ice-cream-delivery-bags'?t('Usable diameter × height','可用直径 × 高度','Diámetro útil × Alto'):ice?t('Width × Height × Thickness','宽 × 高 × 厚度','Ancho × Alto × Espesor'):t('Width × Depth × Height','宽 × 深 × 高','Ancho × Fondo × Alto')}</p><div>{ice?t('Empty / Prepared · mm / in','空袋 / 准备后 · mm / in','Vacío / Preparado · mm / in'):t('Internal / External · mm / in','内尺寸 / 外尺寸 · mm / in','Interior / Exterior · mm / in')}</div><small>{t('Dimension notation; not a stock-size specification.','尺寸标注方式，非现货规格。','Notación de medidas; no es una medida de inventario.')}</small></div></div></>}</section>
 <ProductOrderSection bag={bag} lang={lang} id="export" number={8} title={sections[7][1]}/>
 {bag.slug.startsWith('self-seal-non-woven-')&&<Suspense fallback={null}><ProjectLinks lang={lang} bag={bag.slug}/></Suspense>}
 </div>
}
