import DetailZoom from './DetailZoom'
import {useRef,useState} from 'react'
import {ArrowUpRight, ChevronLeft, ChevronRight, Expand, X} from 'lucide-react'
import {tx,type Lang} from './data'
import {groupedSamples,sampleLabels} from './sample-options'
import {responsiveImage} from './responsive-images'

export default function SampleSeries({slug,lang,contact}:{slug:string;lang:Lang;contact:string}){
 const ids=groupedSamples[slug]
 const [index,select]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const start=useRef<number[]>([])
 if(!ids)return null
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const id=ids[index], name=sampleLabels[id].name[lang]
 const title=ids.length===6?t('Wide base, six colours','宽底袋 · 六色对照','Base ancha en seis colores'):
 slug.includes('milk-tea')?t('One cup or two?','单杯与双杯对照','¿Una taza o dos?'):t('Three sizes side by side','三种规格并排对照','Tres tamaños en paralelo')
 const move=(by:number)=>select(i=>(i+by+ids.length)%ids.length)
 const photo=(code:string,thumb=false)=>{
  const src='images/colour-room/'+code+'.webp'
  return <img src={import.meta.env.BASE_URL+src} {...responsiveImage(src,thumb?'90px':'(max-width:760px) 95vw, 720px')} alt={thumb?'':title+' · '+name} loading="lazy"/>
 }
 const gestures={
  onTouchStart:(e:React.TouchEvent)=>{const a=e.touches[0];start.current=e.touches.length===1?[a.clientX,a.clientY]:[]},
  onTouchEnd:(e:React.TouchEvent)=>{const [x,y]=start.current;start.current=[]
   if(x===undefined)return
   const a=e.changedTouches[0],dx=a.clientX-x
   if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(a.clientY-y))move(dx<0?1:-1)
  }
 }
 const controls=<div className="series-controls">
  <button type="button" aria-label={t('Previous','上一张','Anterior')} onClick={()=>move(-1)}><ChevronLeft/></button>
  <span aria-live="polite">{name} · {index+1} / {ids.length}</span>
  <button type="button" aria-label={t('Next','下一张','Siguiente')} onClick={()=>move(1)}><ChevronRight/></button>
 </div>
 return <section id="samples" className="sample-series" aria-label={title}>
  <div><button className="series-photo" type="button" {...gestures} onClick={()=>dialog.current?.showModal()} aria-label={t('Enlarge','放大','Ampliar')+' · '+name}>{photo(id)}<Expand/></button>{controls}</div>
  <div className="series-copy">
   <h2>{title}</h2>
   <p>{t('Pick a reference for your quote. We’ll confirm the dimensions, print and closure with you.','选择参考样袋带入询价，尺寸、印刷和封口方式将单独确认。','Elija una referencia para cotizar. Confirmaremos medidas, impresión y cierre.')}</p>
   <div className="series-options">{ids.map((code,i)=><button type="button" key={code} aria-pressed={i===index} onClick={()=>select(i)} aria-label={sampleLabels[code].name[lang]}>{photo(code,true)}</button>)}</div>
   <a className="button primary" href={contact+'&sample='+id}>{t('Quote this sample','用这款样袋询价','Cotizar esta muestra')}<ArrowUpRight size={18}/></a>
  </div>
  <dialog ref={dialog} className={ids.length===6?'series-view is-square':'series-view'} aria-label={title} onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
   <button type="button" aria-label={t('Close','关闭','Cerrar')} onClick={()=>dialog.current?.close()}><X/></button>
   <div {...gestures}><DetailZoom lang={lang} key={id}>{photo(id)}</DetailZoom></div>{controls}
  </dialog>
 </section>
}
