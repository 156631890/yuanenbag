import { ArrowUpRight, Layers3, PackageCheck, Snowflake } from 'lucide-react'
import { bags, tx, type Lang } from './data'
import { Breadcrumbs, CTA } from './App'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
import { productImages, productImageFile } from './product-media'
import index from './materials-index.json'
import links from './scene-materials.json'
import scenes from './application-data.json'
import './applications.css'
type Props={lang:Lang}
const l=(lang:Lang,en:string,zh:string)=>tx(en,zh)[lang]
function Localized({lang}:Props){const t=(en:string,zh:string)=>l(lang,en,zh);const apps=[{id:'delivery',title:t('Food delivery & takeaway','餐饮配送与外卖'),body:t('Start with your container dimensions, packing speed, delivery route and opening frequency. Compare zipper, hook-and-loop and foil formats around the way your team packs orders.','从餐盒尺寸、打包效率、配送路线和开启频率出发，结合团队作业方式比较拉链、魔术贴和铝箔袋型。'),checks:t('Container fit · Closure · Handles · Branding','餐盒匹配 · 封口 · 提手 · 品牌印刷')},{id:'shopping',title:t('Grocery & retail','商超与零售'),body:t('Coordinate branded carry bags with the size and handling needs of the products you sell. For temperature-sensitive goods, specify an appropriate insulation and coolant arrangement separately.','将品牌手提袋与实际商品尺寸、携带需求相匹配。温度敏感商品需要单独确认合适的隔热与冰源配置。'),checks:t('Load requirements · Dimensions · Print area · Packing','装载要求 · 尺寸 · 印刷区域 · 包装')},{id:'cold-chain',title:t('Fresh food & cold-chain packing','生鲜与冷链包装'),body:t('Consider the insulated bag, ice packs and outer packaging as one pack-out. Define the target temperature range and transit conditions, then validate performance before scale-up.','将保温袋、冰袋与外包装作为整套方案。明确目标温度范围和运输条件，在批量使用前验证性能。'),checks:t('Transit profile · EPE structure · Coolant · Test conditions','运输条件 · EPE 结构 · 冰源 · 测试条件')}];return <><section className="container page-section"><Breadcrumbs lang={lang} items={[{text:t('Applications','应用场景')}]}/><div className="page-intro"><span className="eyebrow">{t('BUILT AROUND THE JOURNEY','围绕产品的每一程')}</span><h1>{tx('Insulated Packaging for Food Delivery & Cold Chains','餐饮配送与冷链保温包装方案','Embalaje térmico para reparto y cadena de frío')[lang]}</h1><p className="lead">{t('Define the application first. Choose the packaging around real handling and delivery conditions.','先明确应用场景，再围绕真实搬运与交付条件选择包装。')}</p></div>{apps.map((a,i)=><section className="application-row" key={a.id}><div className="application-mark"><span>0{i+1}</span>{i===0?<PackageCheck size={48} strokeWidth={1}/>:i===1?<Layers3 size={48} strokeWidth={1}/>:<Snowflake size={48} strokeWidth={1}/>}</div><div><img className="application-photo" src={`${import.meta.env.BASE_URL}images/products/packy/${i===0?'delivery-application':i===1?'bakery-application':'cold-chain-range'}.webp`} alt={a.title} {...responsiveImage(`images/products/packy/${i===0?'delivery-application':i===1?'bakery-application':'cold-chain-range'}.webp`,'(max-width:650px) calc(100vw - 36px), (max-width:1150px) 75vw, 1000px')} loading="lazy"/><h2>{a.title}</h2><p>{a.body}</p><p className="small uppercase">{a.checks}</p><div className="related-links">{bags.filter(b=>a.id==='shopping'?b.uses?.includes('supermarket'):b.group===a.id).map(b=><a key={b.slug} href={href(`/products/${b.slug}/`,lang)}>{b.short[lang]}<ArrowUpRight size={16}/></a>)}</div></div></section>)}</section><CTA lang={lang}/></>}
type Scene = typeof scenes[number]
const url = (slug:string) => href('/applications/'+slug+'/','en')
const guideTitles:Record<string,string> = {
  'ice-pack-selection':'Choosing ice packs',
  'insulated-bag-materials':'Insulation materials',
  'custom-bag-order-checklist':'Custom order checklist'
}

function Sample({scene,first=false}:{scene:Scene;first?:boolean}) {
  const item=scene.products[0]
  const photo=productImages(bags.find(b=>b.slug===item.slug)!)[0]
  const src='images/products/'+productImageFile(photo.file)
  return <figure className="ap-sample">
    <img src={import.meta.env.BASE_URL+src} alt={item.name} {...responsiveImage(src,'(max-width:760px) 92vw, (max-width:1200px) 44vw, 560px')} loading={first?'eager':'lazy'}/>
    {item.concept && <figcaption>Design illustration</figcaption>}
  </figure>
}

export default function Applications({lang,slug}:Props & {slug?:string}){
  if(lang!=='en') return <Localized lang={lang}/>
  const scene=scenes.find(s=>s.slug===slug)
  const crumbs={text:'Applications',url:'/applications/'}
  if(!scene) return <section className="container ap">
    <Breadcrumbs lang={lang} items={[{text:crumbs.text}]}/>
    <div className="ap-intro">
      <h1>What are you packing?</h1>
      <p>Choose a load to see how it fits, where the packaging folds and what to measure before you order a sample.</p>
    </div>
    <div className="ap-index">{scenes.map((s,i)=><a key={s.slug} href={url(s.slug)}>
      <Sample scene={s} first={i<2}/>
      <h2>{s.name}<ArrowUpRight aria-hidden size={23}/></h2>
      <p>{s.intro}</p>
    </a>)}</div>
    <nav className="ap-links"><a href={href('/materials/',lang)}>Materials and manufacturing</a><a href={href('/products/',lang)}>All products</a><a href={href('/buying-questions/',lang)}>Buying questions</a><a href={href('/contact/',lang)}>Ask about a sample</a></nav>
  </section>
  const {products,checks,questions,contact,guide}=scene
  const factory='images/factory/plant16/'+scene.photo+'.webp'
  const next=scenes.find(s=>s.slug===scene.related)!
  return <article className="container ap">
    <Breadcrumbs lang={lang} items={[crumbs,{text:scene.name}]}/>
    <div className="ap-pair ap-head">
      <div><h1>{scene.title}</h1><p>{scene.intro}</p><a className="text-link" href="#compare">Compare {products.length} options ↓</a></div>
      <a href={href('/products/'+products[0].slug+'/',lang)}><Sample scene={scene} first/><span>{products[0].name} ↗</span></a>
    </div>
    <div className="ap-pair ap-fit">{checks.slice(0,2).map(([title,body])=><section key={title}><h2>{title}</h2><p>{body}</p></section>)}</div>
    <section id="compare"><h2>{scene.compare}</h2>
      {products.map(item=><a className="ap-item" key={item.slug} href={href('/products/'+item.slug+'/',lang)}>
        <strong>{item.name}</strong><span>{item.reason}</span><ArrowUpRight size={19} aria-hidden/>
      </a>)}
    </section>
    <section className="ap-pair ap-floor">
      <figure><img src={import.meta.env.BASE_URL+factory} alt={scene.alt} {...responsiveImage(factory,'(max-width:760px) 92vw, 580px')} loading="lazy"/><figcaption>YUANEN factory · {scene.alt}</figcaption></figure>
      <div><h2>{checks[2][0]}</h2><p>{checks[2][1]}</p><a className="text-link" href={href('/about/',lang)}>Inside our factory ↗</a></div>
    </section>
    <section className="ap-qa"><h2>Before you order</h2>
      {questions.map(([q,a])=><div className="ap-pair" key={q}><h3>{q}</h3><p>{a}</p></div>)}
    </section>
    <section className="ap-order"><h2>{contact[0]}</h2><p>{contact[1]}</p>
      <a className="button primary" href={href('/contact/',lang)+'?bag='+products[0].slug}>Start an enquiry <ArrowUpRight size={17}/></a>
      <small>We’ve preselected {products[0].name.toLowerCase()}. Choose another product on the form if needed.</small>
    </section>
    <nav className="ap-links" aria-label="Further reading">
      <a href={href('/guides/'+guide+'/',lang)}>{guideTitles[guide]}</a>
      {index.filter(m=>(links as Record<string,string[]>)[scene.slug]?.includes(m.slug)).map(m=><a key={m.slug} href={href('/materials/'+m.slug+'/',lang)}>{m.name}</a>)}
      <a href={url(next.slug)}>{next.name}</a>
      <a href={href('/applications/',lang)}>All applications</a>
    </nav>
  </article>
}
