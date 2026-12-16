import { ArrowUpRight } from 'lucide-react'
import { Breadcrumbs } from './App'
import { href } from './routes'
import { brand } from './data'
import { responsiveImage } from './responsive-images'
import notes from './order-notes.json'
import './applications.css'
import './order-notes.css'

const link=(path:string)=>href(path,'en')
const url=(slug:string)=>link('/customization/'+slug+'/')
const labels=['Choose an order route','Approve a sample','Compare quotes','Plan a delivery','Check freight details','Review a delivery','Check a document','Prepare your order']

export default function OrderNotes({slug}:{slug?:string}){
  const o=notes.find(n=>n.slug===slug)
  if(!o) return <nav className="od-index" aria-label="Overseas ordering">
    {notes.map((n,i)=><a key={n.slug} href={url(n.slug)}><span>0{i+1}</span>{n.name}<ArrowUpRight size={18} aria-hidden/></a>)}
  </nav>
  const i=notes.indexOf(o)
  const next=notes[(i+1)%notes.length]
  const issue=o.slug==='inspection-after-sales',records=o.slug==='factory-documents'
  const example=link('/products/'+o.product+'/')
  return <article className="container ap od">
    <Breadcrumbs lang="en" items={[{text:'Customization',url:'/customization/'},{text:o.name}]}/>
    <div className="ap-pair ap-head">
      <div><h1>{o.title}</h1><p>{o.intro}</p><a className="text-link" href="#order-brief">{labels[i]} ↓</a></div>
      <figure><img src={import.meta.env.BASE_URL+o.photo} alt={o.alt} {...responsiveImage(o.photo,'(max-width:760px) 94vw, (max-width:1400px) 46vw, 650px')}/><figcaption>YUANEN factory · {o.alt}</figcaption></figure>
    </div>
    <div className="od-copy">
      {o.steps.slice(0,3).map(([h,b])=><section key={h}><h2>{h}</h2><p>{b}</p></section>)}
      <aside><h2>{o.steps[3][0]}</h2><p>{o.steps[3][1]}</p></aside>
    </div>
    <section className="od-example">
      <h2>Related specifications</h2>
      <nav className="ap-links">
        <a href={example}>{o.example}</a>
        <a href={link('/materials/'+o.material+'/')}>{o.materialName}</a>
        <a href={link('/applications/'+o.app+'/')}>{o.appName}</a>
        <a href={link('/guides/'+o.guide+'/')}>Read the buying guide ↗</a>
      </nav>
    </section>
    <section className="ap-qa"><h2>{o.name}</h2>
      {o.questions.map(([q,a])=><div key={q} className="ap-pair"><h3>{q}</h3><p>{a}</p></div>)}
    </section>
    <section id="order-brief" className="ap-order"><h2>{o.contact[0]}</h2><p>{o.contact[1]}</p>
      {issue && <p><a href={'mailto:'+brand.email+'?subject=Order%20review'}>{brand.email}</a></p>}
      {records && <p><a href={link('/quality/')}>Browse the six original records →</a></p>}
      <a className="button primary" href={link('/contact/')+'?bag='+o.product}>{issue?'Use the contact form':records?'Request a document':'Start an enquiry'} <ArrowUpRight size={17}/></a>
      <small>Example on the form: {o.example}. Select your own product if different.</small>
    </section>
    <nav className="ap-links" aria-label="More order help">
      <a href={link('/customization/')}>All ordering topics</a>
      <a href={url(next.slug)}>{next.name} →</a>
      <a href={link('/buying-questions/')}>Search buying questions</a>
      <a href={link('/about/')}>Our factory</a>
    </nav>
  </article>
}
