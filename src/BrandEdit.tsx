import {useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {tx,type Lang} from './data'
import {href} from './routes'
import {responsiveImage} from './responsive-images'

const edits=[
 ['tea-service','01256','01268','#314e40','#a8bd91','#ece1c9',tx('Forest illustration','山林插画','Bosque ilustrado'),tx('Black handles frame the café name. Compare the light background behind the lettering with the deeper greens at the base.','黑色提带框出店名的位置。对比文字后的浅色背景和袋底层次更深的山林插画。','Las asas negras enmarcan el nombre. Compare el fondo claro del texto con los verdes más oscuros de la base.')],
 ['tea-lettering','p87','01307','#7d2828','#ead5ba','#244736',tx('Type & contrast','字标与反差','Letras y contraste'),tx('Compare light type on burgundy with dark lettering on cream. Check the smallest letters from across the counter.','对比酒红袋上的浅色字和奶白袋上的深色字。隔着柜台看一看，最小的文字是否依然清楚。','Compare las letras claras sobre burdeos y oscuras sobre crema. Compruebe la legibilidad desde el otro lado del mostrador.')],
 ['ink-landscapes','01248','01185','#171e29','#88857b','#f2efe5',tx('Ink on a wide panel','宽幅水墨','Paisaje en tinta'),tx('The dark landscape runs across the face of the bag. Compare the print at rest and lifted by the handles.','深色山水横贯袋身。对照桌面陈列与提起后的画面，检查图案在侧折处的衔接。','El paisaje recorre el frontal. Compare el dibujo en la mesa y al levantar la bolsa por las asas.')]
] as const

export default function BrandEdit({lang,home=false}:{lang:Lang;home?:boolean}){
 const [index,choose]=useState(0)
 const [slug,wide,tall,a,b,c,title,note]=edits[index]
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const photo=(id:string,side=false)=>{
  const file=(id==='p87'?'images/projects/':'images/folio/')+id+'.webp'
  return <img loading="lazy" src={import.meta.env.BASE_URL+file} alt={title[lang]+(side?' · 02':' · 01')} {...responsiveImage(file,side?'(max-width:760px) 34vw, 24vw':'(max-width:760px) 60vw, 44vw')}/>
 }
 return <section id={home?'projects':'brand-edit'} className={'brand-edit'+(home?' container':'')}>
  <div className="edit-heading"><h2>{t('Brand portfolio','品牌作品选集','Diseños de marca')}</h2><a href={home?href('/cases/',lang):'#gallery'}>{t('All projects','全部案例','Todos los proyectos')} ↗</a></div>
  <div className="edit-nav">{edits.map(([key,,,,,,label],i)=><button type="button" key={key} aria-pressed={i===index} onClick={()=>choose(i)}><span>0{i+1}</span>{label[lang]}</button>)}</div>
  <div className="edit-spread" aria-live="polite">
   <a className="edit-images" href={href('/cases/'+slug+'/',lang)}>{photo(wide)}{photo(tall,true)}</a>
   <div className="edit-copy"><div className="edit-colours" aria-hidden="true">{[a,b,c].map(color=><i key={color} style={{background:color}}/>)}</div><h3>{title[lang]}</h3><p>{note[lang]}</p>
    <a href={href('/cases/'+slug+'/',lang)}>{t('Explore project','查看案例','Ver proyecto')} <ArrowUpRight size={18}/></a>
   </div>
  </div>
 </section>
}
