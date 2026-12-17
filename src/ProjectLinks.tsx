import {tx,type Lang} from './data'
import {casePath,projectCards,projectFile} from './project-cards'
import {href} from './routes'
import {responsiveImage} from './responsive-images'
export default function ProjectLinks({lang,bag}:{lang:Lang;bag:string}){
 const list=projectCards.filter(p=>p.product===bag).slice(0,3)
 if(!list.length)return null
 return <section className="matching-projects"><h2>{tx('Related projects','相关客户案例','Proyectos relacionados')[lang]}</h2><div>
  {list.map(p=><a key={p.slug} href={href(casePath(p),lang)}><img loading="lazy" src={import.meta.env.BASE_URL+projectFile(p.images[0])} {...responsiveImage(projectFile(p.images[0]),'(max-width:760px) 38vw, 400px')} alt=""/><span>{p.title[lang]} ↗</span></a>)}
 </div></section>
}
