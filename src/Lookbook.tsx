import {useState} from 'react'
import {ArrowUpRight,ArrowRight} from 'lucide-react'
import {tx,type Lang} from './data'
import {href} from './routes'
import {casePath,projectCards as projects} from './project-cards'
import {responsiveImage} from './responsive-images'

const collections=[
 {project:'fold-over',photos:['01019','01028','01032'],name:tx('Wide-base totes','宽底手提袋','Bolsas de base ancha'),
  captions:[tx('Colour range','配色组合','Gama de colores'),tx('Size comparison','尺寸对照','Tamaños'),tx('Packed flat','折叠收纳','Plegadas')],
  note:tx('Check the base of your largest tray, then allow room above it for the handles.','先量最大餐盒的底面，再为上方提手预留空间。','Mida la base de la bandeja más grande y deje espacio para las asas.')},
 {project:'one-or-two',photos:['00258','00260','01035'],name:tx('Drink carriers','饮品杯袋','Bolsas para bebidas'),
  captions:[tx('Single & double','单杯和双杯','Uno y dos vasos'),tx('Reverse side','背面','Reverso'),tx('Print examples','印刷款式','Estampados')],
  note:tx('Compare one and two cups. Measure the filled carrier, including the widest part of the lid.','对照单杯、双杯，用装好饮品的杯托测量，记得包含杯盖最宽处。','Compare uno y dos vasos. Mida el portavasos lleno, incluida la parte más ancha de la tapa.')},
 {project:'takeaway-sizes',photos:['00668','00669','00670'],name:tx('Meal delivery','外卖餐袋','Comida para llevar'),
  captions:[tx('Front','正面','Frente'),tx('Side fold','侧折','Fuelle'),tx('Back','背面','Reverso')],
  note:tx('Compare the front and back print areas. Check the side fold against the height of your stacked containers.','对比正背面印刷区域，并根据餐盒叠放高度核对侧折。','Compare las zonas de impresión y compruebe el fuelle con los envases apilados.')}
]
function Shot({id,alt}:{id:string;alt:string}){
 const file='images/showroom/'+id+'.webp'
 return <img alt={alt} src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 94vw, 720px')} loading="lazy"/>
}
export function Lookbook({lang,project}:{lang:Lang;project?:string}){
 const [group,setGroup]=useState(0)
 const [view,setView]=useState(0)
 const item=project?collections.find(x=>x.project===project):collections[group]
 if(!item)return null
 const p=projects.find(x=>x.slug===item.project)!
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 return <section className="lookbook">
  <div className="look-head"><h2>{project?t('Similar bags in the studio','同类样袋参考','Muestras similares'):t('Compare bag formats','实拍选款','Compare formatos')}</h2>
   {!project&&<div className="look-tabs">{collections.map((x,i)=><button key={x.project} type="button" aria-pressed={group===i} onClick={()=>{setGroup(i);setView(0)}}>{x.name[lang]}</button>)}</div>}</div>
  <div className="look-body">
   <figure><Shot id={item.photos[view]} alt={item.name[lang]+' · '+item.captions[view][lang]}/><figcaption aria-live="polite">0{view+1} / 03　{item.captions[view][lang]}</figcaption></figure>
   <div className="look-content">
    <h3>{item.name[lang]}</h3><p>{item.note[lang]}</p>
    <div className="look-shots">{item.photos.map((id,i)=><button key={id} aria-pressed={i===view} onClick={()=>setView(i)} type="button"><Shot id={id} alt={item.captions[i][lang]}/></button>)}</div>
    <div className="look-actions"><a className="button primary" href={href('/products/'+p.product+'/',lang)+'#samples'}>{t('Explore samples','查看样袋','Ver muestras')}<ArrowRight size={17}/></a>
    <a href={project?href('/contact/',lang)+'?bag='+p.product+'&project='+p.slug:href(casePath(p),lang)}>{project?t('Quote this project','按案例询价','Cotizar proyecto'):t('Related project','相关案例','Ver proyecto')} <ArrowUpRight size={17}/></a></div>
   </div>
  </div>
 </section>
}
