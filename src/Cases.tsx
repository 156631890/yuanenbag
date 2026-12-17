import {Lookbook} from './Lookbook'
import DetailZoom from './DetailZoom'
import {BrandEdit,MotionSamples} from '#page-components'
import {Suspense,useState,useRef} from 'react'
import {ArrowUpRight,ArrowRight,Play} from 'lucide-react'
import {tx,bags,type Lang} from './data'
import {href} from './routes'
import {projects,projectFile,sectors,casePath,type Project} from './projects'
import {responsiveImage} from './responsive-images'
import './cases.css'

const inks:Record<string,string[]>={
 'coffee-counter':['e6a5bd','42bacb'],'bakery-counter':['ede6d4','362b29'],'takeaway-sizes':['ffd45a','eb813c'],
 'tea-service':['b1bf93','385947'],'cake-box-trim':['faf1df','be3734'],'fold-over':['ffd344','292627'],
 'one-or-two':['bfdce9','245b87'],'cafe-checks':['eae0ca','aa3237','2b3f5a'],'ink-landscapes':['e6e6e2','242e41'],
 'monochrome':['ffffff','151515'],'tea-lettering':['802029','f6d8aa'],'mixed-colours':['8c2825','abb879']
}
function Shot({id,alt,priority=false}:{id:string;alt:string;priority?:boolean}){
 const file=id.startsWith('folio/')?'images/'+id+'.webp':id==='table-view'?'images/tour/table.webp':projectFile(id)
 return <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,priority?'(max-width:760px) 95vw, 54vw':'(max-width:680px) 92vw, (max-width:1000px) 46vw, 620px')} loading={priority?'eager':'lazy'} alt={alt}/>
}

export default function Cases({lang,slug}:{lang:Lang;slug?:string}){
 const studio=useRef<HTMLDialogElement>(null)
 const [example,setExample]=useState({file:'',label:''})
 const [filter,setFilter]=useState('all')
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const title=t('Packaging projects','客户案例','Proyectos de embalaje')
 const current=projects.find(p=>p.slug===slug)
 const lead=current||projects[3]
 const product=bags.find(b=>b.slug===lead.product)!
 const url=href(casePath(lead),lang)
 const related=projects.filter(p=>p!==lead).sort((a,b)=>Number(b.group===lead.group)-Number(a.group===lead.group)).slice(0,3)
 const paired=(p:Project)=>p.slug==='coffee-counter'||p.slug==='cafe-checks'
 const cards=(items:Project[])=><div className="case-grid">{items.map(p=><a key={p.slug} href={href(casePath(p),lang)}>
  <div className={'case-tile '+(p.images[0].match(/^p2\d\d$/)?'studio-shot':'')}><Shot id={p.images[0]} alt={p.title[lang]}/>{paired(p)&&<Shot id={p.images[1]} alt=""/>}{p.film&&<span><Play size={13} fill="currentColor"/> {t('Film','视频','Vídeo')}</span>}</div>
  <small>{sectors[p.group][lang]}<span aria-hidden="true" className="inks">{inks[p.slug]?.map(c=><i key={c} style={{background:'#'+c}}/>)}</span></small><h3>{p.title[lang]}<ArrowUpRight size={20}/></h3>
 </a>)}</div>
 return <div className="container casebook">
  <nav className="breadcrumbs"><a href={href('/',lang)}>{t('Home','首页','Inicio')}</a> / {current?<><a href={href('/cases/',lang)}>{title}</a> / {lead.title[lang]}</>:title}</nav>
  <section className="case-lead">
   <div className="case-copy"><div className="design-label">{current?sectors[lead.group][lang]:'YUANEN / '+t('Project gallery','定制实拍','Galería')}</div>
    <h1>{current?lead.title[lang]:title}</h1>
    <p>{current?lead.note[lang]:t('See how a flat design looks on a filled bag. Compare colour, handle placement and folds in studio photos and short films from cafés and bakeries.','从棚拍样袋到门店实拍，看看图案在装满后的样子。对比配色、提手位置与折边，也可以播放咖啡店和烘焙店的短片。','Vea cómo cambia el diseño al llenar la bolsa. Compare colores, asas y pliegues en fotos de estudio y vídeos de cafeterías y pastelerías.')}</p>
    <a className="button primary" href={current?href('/contact/',lang)+'?bag='+lead.product+'&project='+lead.slug:'#gallery'}>{current?t('Request a similar design','咨询相近款式','Solicitar diseño similar'):t('Browse all projects','浏览全部案例','Ver proyectos')}<ArrowRight size={18}/></a>
    {current&&<a className="case-related" href={href('/products/'+lead.product+'/',lang)}>{t('Similar product','相近产品','Producto similar')} · {product.short[lang]} ↗</a>}
   </div>
   <a href={current?'#gallery':url} className="case-cover"><Shot id={current?lead.images[0]:'table-view'} alt={lead.title[lang]} priority/>{current&&paired(lead)&&<Shot id={lead.images[1]} alt="" priority/>}
   <span>{current?t('View details','查看细节','Ver detalles'):lead.title[lang]} <ArrowUpRight size={16}/></span></a>
  </section>
  {!current&&<><Suspense fallback={null}><BrandEdit lang={lang}/></Suspense><h2 className="studio-title">{t('Studio details','样袋细节实拍','Detalles de estudio')}</h2><div className="case-studio">
   {(['01023','01033','01036'] as const).map((id,i)=>{
    const file='images/showroom/'+id+'.webp'
    const label=[t('Contrasting handles','拼色提手','Asas en contraste'),t('Side panels','侧面配色','Paneles laterales'),t('Bag proportions','袋型比例','Proporciones')][i]
    return <button key={id} type="button" onClick={()=>{setExample({file,label});studio.current?.showModal()}}><img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:650px) 84vw, 440px')} alt="" loading="lazy"/><span>{label} <ArrowUpRight size={18}/></span></button>
   })}
   <a className="studio-factory" href={href('/about/',lang)+'#process-films'}>{t('Watch the production steps','观看生产工序','Ver el proceso de fabricación')} <ArrowRight size={18}/></a>
  </div>
  <dialog className="studio-dialog" ref={studio} aria-label={example.label}>
   <div><strong>{example.label}</strong><button type="button" onClick={()=>studio.current?.close()} aria-label={t('Close','关闭','Cerrar')}>×</button></div>
   {example.file&&<DetailZoom lang={lang} key={example.file}><img src={import.meta.env.BASE_URL+example.file} alt={example.label}/></DetailZoom>}
   <a className="button primary" href={href('/products/self-seal-non-woven-delivery-bags/',lang)+'#samples'}>{t('See colour options','查看配色','Ver colores')} <ArrowRight size={16}/></a>
  </dialog></>}
  <section id="gallery">
   {current?<><div className="case-heading"><h2>{t('A closer look','细节实拍','En detalle')}</h2><a href={href('/cases/',lang)}>{t('All projects','全部案例','Todos los proyectos')} ↗</a></div>
    <div className="case-angles" data-project={lead.slug}>{lead.film&&<figure><video controls playsInline preload="none" aria-label={lead.title[lang]} poster={import.meta.env.BASE_URL+projectFile(lead.film)} src={import.meta.env.BASE_URL+'images/projects/'+lead.film+'.mp4'}/><figcaption>{t('Format reference · silent film','袋型参考 · 无声视频','Formato de referencia · sin sonido')}</figcaption></figure>}
     {({'cafe-checks':'01311',monochrome:'01182'} as Record<string,string>)[lead.slug]&&<figure><Shot id={'folio/'+(lead.slug==='monochrome'?'01182':'01311')} alt={lead.title[lang]}/><figcaption>{t('On location','门店实拍','En la cafetería')}</figcaption></figure>}
     {lead.images.filter(id=>id!==lead.film).map((id,i)=><figure key={id}><Shot id={id} alt={lead.title[lang]+' · '+(i+1)}/><figcaption>{lead.title[lang]} / 0{i+1}</figcaption></figure>)}
    </div>
    <Lookbook lang={lang} project={lead.slug}/>
    <h2>{t('More projects','更多案例','Más proyectos')}</h2>{cards(related)}</>:<>
    <div className="case-heading"><h2>{t('Project library','案例作品集','Galería')}</h2>
     <div role="group" aria-label={title}>{Object.entries({all:tx('All','全部','Todos'),...sectors}).map(([id,name])=><button key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{name[lang]}</button>)}</div>
    </div>
    {cards(projects.filter(p=>filter==='all'||p.group===filter))}
   </>}
  </section>
  {!current&&<Suspense fallback={null}><MotionSamples lang={lang}/></Suspense>}
 </div>
}
