import DetailZoom from './DetailZoom'
import { useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react'
import { tx, type Bag, type Lang } from './data'
import { ProductMedia } from './Catalog'
import { productImages, imageSize, imageUrl, imageLabel } from './product-media'
import { responsiveImage } from './responsive-images'

export default function ProductGallery({bag,lang}:{bag:Bag;lang:Lang}) {
  const [selected,setSelected]=useState(0)
  const start=useRef<{x:number;y:number}|null>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const photos=productImages(bag)
  const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
  if(!photos.length)return <div className={`product-figure visual-${bag.type}`}><ProductMedia bag={bag} lang={lang} detail/></div>
  const current=photos[selected], size=imageSize(current.file)
  const alt=`${bag.short[lang]} — ${(current.label?.[lang] || imageLabel(current.kind,lang))}`
  const caption=bag.collection==='custom-designs-2026' ? t('Design concept','设计示意','Propuesta de diseño')+' · '+(current.label?.[lang] || imageLabel(current.kind,lang)) : current.file.startsWith('packy/') && current.kind==='photograph' ? t('Product reference','产品参考图','Imagen de referencia') : (current.label?.[lang] || imageLabel(current.kind,lang))
  const move=(delta:number)=>setSelected(i=>(i+delta+photos.length)%photos.length)
  const swipe={
        onTouchStart:(e:React.TouchEvent)=>{const t=e.touches[0];start.current=e.touches.length===1?{x:t.clientX,y:t.clientY}:null},
        onTouchCancel:()=>{start.current=null},
        onTouchEnd:(e:React.TouchEvent)=>{
          const a=start.current
          start.current=null
          if(!a||photos.length<2)return
          const x=e.changedTouches[0].clientX-a.x,y=e.changedTouches[0].clientY-a.y
          if(Math.abs(x)>48&&Math.abs(x)>Math.abs(y)*1.5)move(x<0?1:-1)
        },
  }
  return <div className="product-gallery">
    <div className="gallery-stage">
      <button className="gallery-main"
        {...swipe}
        onClick={()=>dialog.current?.showModal()} aria-label={t('Enlarge product image','放大产品图片','Ampliar foto del producto')}>
        <img fetchPriority="high" src={imageUrl(current.file)} alt={alt} width={size.width} height={size.height} {...responsiveImage(`images/products/${current.file}`,'(max-width:650px) calc(100vw - 36px), (max-width:1150px) 50vw, 700px')}/>
        <span className="gallery-enlarge"><Expand size={17}/>{t('View image','查看图片','Ver imagen')}</span>
      </button>
      {photos.length>1&&<div className="study-arrows">
        <button aria-label={t('Previous image','上一张图片','Imagen anterior')} onClick={()=>move(-1)}><ChevronLeft size={19}/></button>
        <button aria-label={t('Next image','下一张图片','Imagen siguiente')} onClick={()=>move(1)}><ChevronRight size={19}/></button>
      </div>}
      <div className="gallery-status" aria-live="polite"><span>{caption}</span><span>{String(selected+1).padStart(2,'0')} / {String(photos.length).padStart(2,'0')}</span></div>
    </div>
    {photos.length>1&&<div className="gallery-thumbnails" aria-label={t('Product images','产品图集','Fotos del producto')}>{photos.map((photo,i)=><button key={photo.file} aria-pressed={selected===i} aria-label={`${t('View photo','查看图片','Ver foto')} ${i+1} — ${(photo.label?.[lang] || imageLabel(photo.kind,lang))}`} onClick={()=>setSelected(i)}><img src={imageUrl(photo.file)} alt="" loading="lazy" width="100" height="100" {...responsiveImage(`images/products/${photo.file}`,'76px')}/><span>{i+1}</span></button>)}</div>}
    <p className="gallery-caption">{current.kind==='measurement'?t('Shared material sample measurement. The gauge reading is not a specification for this product; confirm ordered thickness, measurement method and tolerance.','共用材料样品测厚参考。仪表读数不代表此款产品规格；请确认订单厚度、测量方法与公差。','Medición de una muestra de material compartida. La lectura no es una especificación del producto; confirme espesor, método y tolerancia del pedido.'):current.kind==='photograph'?t('Items shown inside the packaging are for scale. Check the quotation for what comes with your order.','照片展示对应样品的外观与细节。内装物及场景配件用于说明装载或使用方式，不表示默认随货提供。','La fotografía muestra el aspecto y los detalles de la muestra fotografiada. El contenido y los accesorios ilustran la carga o el uso; su presencia no implica que estén incluidos.'):['visualization','application','material','structure'].includes(current.kind)?t('Images illustrate appearance, construction or loading. They do not establish dimensions, rated capacity or tested performance; display props are not included by default.','图片用于展示外观、结构或装载方式，不作为尺寸、额定容量或性能测试的依据；展示道具默认不随货提供。','Las imágenes ilustran aspecto, construcción o carga. No establecen medidas, capacidad nominal ni prestaciones ensayadas; los accesorios no se incluyen por defecto.'):current.kind==='detail'?t('Catalog detail images may show construction used within the same range rather than every detail of this specific product.','目录细节图可能展示同系列工艺，不代表该款产品的全部具体结构。','Las imágenes de detalle del catálogo pueden mostrar procesos de la misma gama, no todos los detalles de este producto concreto.'):t('Catalog images show styles, colours or print examples for selection. The pictured contents and accessories are for display.','目录图片用于展示款式、配色或印花示例，图中的内装物及配件用于展示。','Las imágenes del catálogo muestran modelos, colores o ejemplos de impresión. El contenido y los accesorios son de exposición.')}</p>
    <dialog ref={dialog} className="photo-dialog product-lightbox" aria-label={t('Product image viewer','产品图片查看器','Visor de imágenes del producto')} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1)}if(e.key==='ArrowRight'){e.preventDefault();move(1)}}}>
      <div className="lightbox-toolbar"><span>{bag.short[lang]}</span><button className="icon-button" aria-label={t('Close image','关闭图片','Cerrar imagen')} onClick={()=>dialog.current?.close()}><X/></button></div>
      <div className="lightbox-stage" {...swipe}><DetailZoom lang={lang} key={current.file}><img src={imageUrl(current.file)} alt={alt} width={size.width} height={size.height} {...responsiveImage(`images/products/${current.file}`,'(max-width:650px) calc(100vw - 64px), (max-height:1100px) 65vh, 850px')} loading="lazy"/></DetailZoom></div>
      <div className="lightbox-controls"><button className="icon-button" aria-label={t('Previous image','上一张图片','Imagen anterior')} disabled={photos.length===1} onClick={()=>move(-1)}><ChevronLeft/></button><span>{caption} · {selected+1} / {photos.length}</span><button className="icon-button" aria-label={t('Next image','下一张图片','Imagen siguiente')} disabled={photos.length===1} onClick={()=>move(1)}><ChevronRight/></button></div>
    </dialog>
  </div>
}
