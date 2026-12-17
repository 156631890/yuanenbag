import {ArrowUpRight} from 'lucide-react'
import {guides, tx, type Lang} from './data'
import {guideImages, guideImageAlts} from './guide-images'
import {href} from './routes'
import {responsiveImage} from './responsive-images'

const topics = {
  'bag-material-comparison': [
    tx('Bags or box liners?', '保温袋还是箱内衬？', '¿Bolsa o revestimiento?'),
    tx('Compare foil bags, fabric coolers and insulated box liners.', '对比铝箔袋、面料保温包和箱内衬的适用场景。', 'Compare bolsas de aluminio, neveras de tela y revestimientos térmicos.')
  ],
  'insulated-bag-materials': [
    tx('Insulation & linings', '保温层与内衬', 'Aislamiento y forros'),
    tx('Choose the foam, lining and closure for your bag.', '了解 EPE 保温层、内衬和封口方式怎么选。', 'Elija la espuma, el forro y el cierre de su bolsa.')
  ],
  'custom-bag-order-checklist': [
    tx('Custom bag orders', '定制采购清单', 'Pedidos a medida'),
    tx('Check minimum quantities, sample options and what to send for a quote.', '确认起订量、打样方式和报价所需资料。', 'Revise mínimos, muestras y datos para solicitar un presupuesto.')
  ],
  'ice-pack-selection': [
    tx('Choosing ice packs', '运输冰袋选型', 'Acumuladores de frío'),
    tx('Compare water-fill and self-absorbing packs for shipping.', '对比注水冰袋和自吸水冰袋的使用与装箱方式。', 'Compare los formatos rellenables y autoabsorbentes para envíos.')
  ]
}

export default function HomeGuides({lang}: {lang: Lang}) {
  return <section className="guide-shelf" id="buying-guides" aria-labelledby="guide-shelf-title">
    <div className="section container">
      <div className="shelf-heading">
        <h2 id="guide-shelf-title">{tx('Buying guides','采购指南','Guías de compra')[lang]}</h2>
        <a href={href('/guides/',lang)}>{tx('View all guides','全部指南','Ver todas')[lang]} <ArrowUpRight size={18}/></a>
      </div>
      <GuideCards lang={lang}/>
    </div>
  </section>
}

export function GuideCards({lang}: {lang: Lang}) {
  return <div className="shelf-grid">{guides.map(guide=>{
    const [title,summary]=topics[guide.slug as keyof typeof topics] ?? [guide.title,guide.summary]
    const file=guideImages[guide.slug]
    return <a key={guide.slug} href={href('/guides/'+guide.slug+'/',lang)}>
      <img loading="lazy" alt={guideImageAlts[guide.slug]?.[lang] ?? ''} src={import.meta.env.BASE_URL+file}
        {...responsiveImage(file,'(max-width:620px) 32vw, (max-width:1099px) 46vw, (max-width:1550px) 23vw, 360px')}/>
      <div><h3>{title[lang]}<ArrowUpRight size={19} aria-hidden="true"/></h3><p>{summary[lang]}</p></div>
    </a>
  })}</div>
}
