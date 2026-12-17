import {lazy,Suspense,useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {type Bag,type Lang,tx} from './data'
import {href} from './routes'
import {productFamily} from './product-classification'
import {responsiveImage} from './responsive-images'
import {productImages,imageUrl,fitPhoto} from './product-media'

const Diagram=lazy(()=>import('./Diagram'))
export default function ProductStudy({bag,lang,qty}:{bag:Bag;lang:Lang;qty:string}){
 const [diagram,showDiagram]=useState(false)
 const [tab,select]=useState(0)
 const family=productFamily(bag)
 const gallery=productImages(bag)
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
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
 const [heading,first,last,tip]={
  coolers:[t('Pack it for the trip','实装与提携','Prueba de transporte'),t('Load','装载','Carga'),t('Carry','提携','Transporte'),t('Close the loaded bag without forcing the opening. Lift it by its usual carrying points and inspect the seams.','按实际装载量自然合拢袋口，按常用方式提起，查看受力处的接缝。','Cierre la bolsa llena sin forzarla. Levántela por sus puntos de agarre y revise las costuras.')],
  takeaway:[t('From counter to customer','从装盒到交付','Del mostrador al cliente'),t('Tray fit','餐盒适配','Envase'),t('Top fold','袋口折边','Pliegue'),t('Check the clearance between the lid and the top fold. Lift the bag and make sure the container stays level.','核对盒盖和袋口折边之间的余量。提起样袋，确认餐盒放置平稳。','Revise la holgura entre la tapa y el pliegue. Levante la bolsa y compruebe que el envase queda nivelado.')],
  foil:[t('Leave room for the seal','为封口预留空间','Margen de cierre'),t('Fill','装填','Llenado'),t('Closure','封口','Cierre'),t('Check both ends of the closure for creases. Test the filled pouch with the intended sealing method.','查看封口两端有无褶皱。按实际封口方式测试装满后的样袋。','Revise si hay arrugas en los extremos y pruebe el cierre previsto con la bolsa llena.')],
  'liners-covers':[t('Fit the corners and edges','边角与开口适配','Esquinas y bordes'),t('Fit','包覆尺寸','Medidas'),t('Access','开口','Acceso'),t('Fit the sample around protrusions. Check that the lid, door or access point can still open without pulling the material.','将样品贴合突出部位，检查开盖、开门或操作时是否牵拉材料。','Ajuste la muestra a los salientes. Compruebe que se pueda abrir la tapa o puerta sin tensar el material.')],
  ice:[t('Plan the cold pack layout','冷媒摆放与试运','Distribución del frío'),t('Space','占位','Espacio'),t('Route test','试运','Trayecto'),t('Record pack count and placement. Check temperature at several points in a trial shipment before choosing the final configuration.','记录冰袋数量和摆放位置，试运时多点测温，再确认最终配置。','Anote la cantidad y posición. Mida la temperatura en varios puntos durante un envío de prueba.')],
  rolls:[t('Plan the cut layout','幅宽与裁切排版','Plan de corte'),t('Width','幅宽','Ancho'),t('Cut test','试切','Corte'),t('Cut one panel at the intended size and inspect the edges. Allow for trim and repeat spacing before calculating yield.','按成品尺寸试切一片，检查切边。核算出片数前预留修边和排版间距。','Corte una pieza y revise los bordes. Reserve espacio para recortes y separación antes de calcular el rendimiento.')]
 }[family]
 const steps=[
  [first,bag.use[lang],checks],
  [t('Material','用料结构','Material'),bag.material[lang],family==='ice'?t('Confirm the pouch format and preparation method for this model.','核对此款袋膜形式和使用前的准备方法。','Confirme el formato y la preparación de este modelo.'):t('When comparing thickness, specify the individual layer or the finished composite and use the same measurement method.','比较厚度时，先分清单层厚度和复合成品厚度，再统一测量方法。','Distinga entre una capa y el material completo, y use el mismo método de medición.')],
  [last,bag.considerations[0]?.[lang]||bag.short[lang],tip]
 ]
 const sample=film?(bag.slug.includes('milk-tea')?'tea-service':bag.slug.includes('cake')?'cake-box-trim':bag.slug.includes('bakery')?'bakery-counter':'takeaway-sizes'):''
 const measured=gallery.length>1&&gallery.slice(1).every(g=>g.kind==='measurement'||g.file.includes('foil-material-measurement'))
 const fit=measured?gallery[0]:fitPhoto(bag,gallery)
 const reel=bag.slug.includes('bakery')?'01892':bag.slug.includes('food-service')?'01922':bag.slug.includes('delivery')?'01779':''
 const clip=reel?'images/folio/'+reel:'images/projects/02983'
 const frames=[fit,gallery.find(g=>g.kind==='material'||g.kind==='structure')||gallery[2]||gallery[0],measured?gallery[0]:gallery.find(g=>g.kind==='detail')||gallery[gallery.length-1]]
 return <section className="study" id="sample-check">
   <div className="study-text">
    <div className="design-label">{bag.short[lang]}</div>
    <h2>{heading}</h2>
    <div className="study-tabs">{steps.map(([label],i)=><button key={label} aria-pressed={tab===i} onClick={()=>select(i)}><span>{i+1}</span> {label}</button>)}</div>
    <div aria-live="polite"><strong>{steps[tab][1]}</strong><p>{steps[tab][2]}</p></div>
    <a href={sample?href('/cases/'+sample+'/',lang):href('/contact/',lang)+'?bag='+bag.slug+(qty?'&qty='+qty:'')}>{sample?t('See a related project','查看相近案例','Ver proyecto relacionado'):t('Discuss this sample','咨询这款样品','Consultar la muestra')} <ArrowUpRight size={17}/></a>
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
     {!diagram&&film&&tab===2&&<figure><video controls playsInline preload="none" aria-label={heading} poster={import.meta.env.BASE_URL+clip+'.webp'} src={import.meta.env.BASE_URL+clip+'.mp4'}/><figcaption>{t('Workshop reference · related sample','车间实拍 · 相近样袋参考','Taller · muestra similar')}</figcaption></figure>}
   </div>
   </div>
 </section>
}
