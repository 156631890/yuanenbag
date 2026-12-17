import { ArrowUpRight } from 'lucide-react'
import { Breadcrumbs } from './App'
import { href } from './routes'
import { bags } from './data'
import { productImageFile, productImages } from './product-media'
import { responsiveImage } from './responsive-images'
import notes from './materials.json'
import './applications.css'
import './materials.css'

const link=(path:string)=>href(path,'en')
const url=(slug:string)=>link('/materials/'+slug+'/')
type Note=typeof notes[number]
function Photo({item,first=false}:{item:Note;first?:boolean}){
  return <figure className="mt-photo">
    <img src={import.meta.env.BASE_URL+item.photo} alt={item.alt} {...responsiveImage(item.photo,'(max-width:760px) 94vw, (max-width:1400px) 46vw, 650px')} loading={first?'eager':'lazy'}/>
    <figcaption>YUANEN factory · {item.alt}</figcaption>
  </figure>
}

export default function Materials({slug}:{slug?:string}){
  const m=notes.find(x=>x.slug===slug)
  const crumb={text:'Materials and manufacturing',url:'/materials/'}
  if(!m) return <section className="container ap mt">
    <Breadcrumbs lang="en" items={[{text:crumb.text}]}/>
    <div className="ap-intro">
      <h1>Materials and manufacturing</h1>
      <p>Open a sample at the seam. You can see the layers, the space a fold takes up and where the print ends. Here’s how to describe those details when you order.</p>
      <a className="configure-entry" href={link('/materials-guide/')}>Compare materials →</a>
    </div>
    {[0,4].map(start=><section className="mt-group" key={start}>
      <h2>{start?'From roll to finished bag':'Inside the insulation'}</h2>
      <div className="ap-index">{notes.slice(start,start+4).map((n,i)=><a key={n.slug} href={url(n.slug)}>
        <Photo item={n} first={!start && i<2}/><h3>{n.name} <ArrowUpRight size={20} aria-hidden/></h3><p>{n.description}</p>
      </a>)}</div>
    </section>)}
    <nav className="ap-links"><a href={link('/about/')}>Our factory</a><a href={link('/applications/')}>Packaging by industry</a><a href={link('/products/')}>Product range</a></nav>
  </section>
  const {products,checks,questions,contact}=m
  const sample=products[0]
  const src='images/products/'+productImageFile(productImages(bags.find(b=>b.slug===sample.slug)!)[0].file)
  const next=notes[(notes.indexOf(m)+1)%notes.length]
  return <article className="container ap mt">
    <Breadcrumbs lang="en" items={[crumb,{text:m.name}]}/>
    <div className="ap-pair ap-head">
      <div><h1>{m.title}</h1><p>{checks[0][1]}</p><a className="text-link" href="#compare">See product examples ↓</a></div>
      <Photo item={m} first/>
    </div>
    <div className="ap-pair ap-fit">{checks.slice(1,3).map(([h,b])=><section key={h}><h2>{h}</h2><p>{b}</p></section>)}</div>
    <section className="ap-pair mt-sample">
      <a href={link('/products/'+sample.slug+'/')}><img src={import.meta.env.BASE_URL+src} {...responsiveImage(src,'(max-width:760px) 88vw, 490px')} loading="lazy" alt={sample.name}/><span>{sample.concept?'Design illustration · ':''}{sample.name} ↗</span></a>
      <div><h2>{checks[3][0]}</h2><p>{checks[3][1]}</p><a className="text-link" href={link('/guides/'+m.guide+'/')}>{m.guideTitle} ↗</a></div>
    </section>
    <section id="compare"><h2>{m.name} in practice</h2>
      {products.map(item=><a className="ap-item" key={item.slug} href={link('/products/'+item.slug+'/')}>
        <strong>{item.name}</strong><span>{item.reason}</span><ArrowUpRight size={19} aria-hidden/>
      </a>)}
      <nav className="ap-links" aria-label="Industry applications">{m.related.map(s=><a key={s.slug} href={link('/applications/'+s.slug+'/')}>{s.name}</a>)}</nav>
    </section>
    <section className="ap-qa"><h2>Questions from the sample review</h2>
      {questions.map(([q,a])=><div className="ap-pair" key={q}><h3>{q}</h3><p>{a}</p></div>)}
    </section>
    <section className="ap-order"><h2>{contact[0]}</h2><p>{contact[1]}</p>
      <a className="button primary" href={link('/contact/')+'?bag='+sample.slug}>Start an enquiry <ArrowUpRight size={17}/></a>
      <small>Starting product: {sample.name}. You can change it on the form.</small>
    </section>
    <nav className="ap-links" aria-label="Factory and materials">
      <a href={link('/materials/')}>All materials and processes</a>
      <a href={url(next.slug)}>{next.name}</a>
      <a href={link('/about/')}>Visit the factory</a>
      <a href={link('/quality/')}>Quality documents</a>
      <a href={link('/customization/')}>Samples and ordering</a>
    </nav>
  </article>
}
