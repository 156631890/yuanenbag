import {lazy,Suspense,useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {type Bag,type Lang,tx} from './data'
import {href} from './routes'
import {productFamily} from './product-classification'
import {responsiveImage} from './responsive-images'
import {productImages,imageUrl} from './product-media'

const Diagram=lazy(()=>import('./Diagram'))
export default function ProductStudy({bag,lang}:{bag:Bag;lang:Lang}){
 const [diagram,showDiagram]=useState(false)
 const [tab,select]=useState(0)
 const family=productFamily(bag)
 const gallery=productImages(bag)
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const carry=family==='coolers'||family==='takeaway'
 const film=family==='takeaway'&&bag.slug!=='paper-insulated-delivery-bags'
 const sheet=family==='foil'||family==='rolls'
 const checks={
  foil:t('Measure the filled pack at its thickest point. Keep the sealing area clear of the contents.','测量装满后的最大厚度，检查内容物有没有挤占封口区域。','Mida el grosor máximo del paquete lleno. Deje libre la zona de cierre.'),
  takeaway:t('Load the actual box or tray. Lift by both handles and check the base and the space above the lid.','装入实际餐盒或杯托，双提手提起，检查袋底支撑和盖顶余量。','Coloque la caja o bandeja real. Levante por ambas asas y revise la base y el espacio sobre la tapa.'),
  coolers:t('Check the loaded shape and closure first. Confirm any required carrying load on the finished sample.','先检查装载后的形状与闭合情况。如有承重要求，请用成品样包确认。','Compruebe la forma y el cierre con carga. Verifique el peso requerido con la muestra terminada.'),
  'liners-covers':t('Measure around corners, fittings and openings. Check overlaps with the cover or liner in position.','量取边角、突出配件和开口尺寸，装好罩体或内衬后核对搭接量。','Mida esquinas, salientes y aberturas. Revise los solapes con la funda o el revestimiento colocado.'),
  ice:t('Check the space available after conditioning the packs. Test the full shipping arrangement on your intended route.','按实际使用状态确认冰袋占位，用整套包装进行目标线路测试。','Compruebe el espacio tras preparar los acumuladores. Pruebe el embalaje completo en la ruta prevista.'),
  rolls:t('Confirm usable width, core diameter and the thickness measurement method before planning the cut layout.','排版裁切前，确认可用幅宽、卷芯直径及厚度测量方法。','Confirme el ancho útil, el diámetro del núcleo y el método de medición del espesor antes de cortar.')
 }[family]
 const steps=[
  [t('Fit','尺寸适配','Ajuste'),bag.use[lang],checks],
  [t('Material','用料结构','Material'),bag.material[lang],family==='ice'?t('Confirm the pouch format and preparation method for this model.','核对此款袋膜形式和使用前的准备方法。','Confirme el formato y la preparación de este modelo.'):t('When comparing thickness, specify the individual layer or the finished composite and use the same measurement method.','比较厚度时，先分清单层厚度和复合成品厚度，再统一测量方法。','Distinga entre una capa y el material completo, y use el mismo método de medición.')],
  [carry?t('Finish & load','工艺与承重','Acabado y carga'):t('Sample check','验样要点','Revisión'),bag.considerations[0]?.[lang]||bag.short[lang],carry?t('Inspect the seams, handle attachments and printed areas after loading. Request the load test conditions for your own size.','装载后查看接缝、提手连接和印刷区域。请按订购尺寸确认承重测试条件。','Revise costuras, asas e impresión con carga. Pida las condiciones de ensayo para la medida elegida.'):bag.considerations[1]?.[lang]||bag.answer[lang]]
 ]
 const sample=family==='takeaway'?(bag.slug.includes('milk-tea')?'tea-service':bag.slug.includes('cake')?'cake-box-trim':bag.slug.includes('bakery')?'bakery-counter':'takeaway-sizes'):''
 const frames=[gallery.find(g=>g.kind==='scene'||g.kind==='application')||gallery[1]||gallery[0],gallery.find(g=>g.kind==='material'||g.kind==='structure')||gallery[2]||gallery[0],gallery.find(g=>g.kind==='detail')||gallery[gallery.length-1]]
 return <section className="study" id="sample-check">
   <div className="study-text">
    <div className="design-label">{bag.short[lang]}</div>
    <h2>{t('Check your sample','样品怎么验','Revise su muestra')}</h2>
    <div className="study-tabs">{steps.map(([label],i)=><button key={label} aria-pressed={tab===i} onClick={()=>select(i)}><span>{i+1}</span> {label}</button>)}</div>
    <div aria-live="polite"><strong>{steps[tab][1]}</strong><p>{steps[tab][2]}</p></div>
    <a href={sample?href('/cases/'+sample+'/',lang):href('/contact/',lang)+'?bag='+bag.slug}>{sample?t('See a related project','查看相近案例','Ver proyecto relacionado'):t('Discuss this sample','咨询这款样品','Consultar la muestra')} <ArrowUpRight size={17}/></a>
   </div>
   <div className="study-media">
    <div className="study-switch">
     <button aria-pressed={!diagram} onClick={()=>showDiagram(false)}>{t('Photos & clips','实拍展示','Fotos y vídeos')}</button>
     <button aria-pressed={diagram} onClick={()=>showDiagram(true)}>{t('Explore structure','结构示意','Ver estructura')}</button>
    </div>
    {diagram&&<Suspense fallback={<div className="diagram" aria-busy="true"/>}><Diagram family={family} lang={lang} labels={steps.map(step=>step[0])} index={tab} choose={select}/></Suspense>}
    <div hidden={diagram} className="study-frame">
     {frames.map((photo,i)=>photo&&!(film&&i===2)&&!(sheet&&i===1)&&<img key={i} hidden={i!==tab} src={imageUrl(photo.file)} {...responsiveImage('images/products/'+photo.file,'(max-width:760px) 90vw, 42vw')} alt={photo.label?.[lang]||bag.short[lang]} loading="lazy"/>)}
     {!diagram&&sheet&&tab===1&&<figure><video controls playsInline preload="none" aria-label={t('Sheet processing','片材加工','Procesado de láminas')} poster={import.meta.env.BASE_URL+'images/projects/sheet.webp'} src={import.meta.env.BASE_URL+'images/projects/sheet.mp4'}/><figcaption>{t('Workshop reference · foil-faced sheet processing','车间参考 · 铝膜片材加工','Taller · procesado de láminas metalizadas')}</figcaption></figure>}
     {!diagram&&film&&tab===2&&<figure><video controls playsInline preload="none" aria-label={t('Bag opening detail','袋口细节','Detalle de apertura')} poster={import.meta.env.BASE_URL+'images/projects/02983.webp'} src={import.meta.env.BASE_URL+'images/projects/02983.mp4'}/><figcaption>{t('Closure demonstration on a different sample','其他样袋的袋口演示','Demostración del cierre en otra muestra')}</figcaption></figure>}
   </div>
   </div>
 </section>
}
