import index from './materials-index.json'
import links from './material-links.json'
import { tx, bags, guides, type Bag, type Lang } from './data'
import { href } from './routes'
import { usePurchaseProfile } from './usePurchaseProfile'
import './product-purchase.css'

export default function ProductPurchaseDetails({ bag, lang }: { bag: Bag; lang: Lang }) {
  const profile = usePurchaseProfile(bag.slug)
  const t = (en: string, zh: string, es: string) => tx(en, zh, es)[lang]
  const alternative = profile.comparison.kind === 'guide'
    ? guides.find(g => g.slug === profile.comparison.slug)?.title[lang]
    : bags.find(b => b.slug === profile.comparison.slug)?.short[lang]
  const alternativePath = `/${profile.comparison.kind === 'guide' ? 'guides' : 'products'}/${profile.comparison.slug}/`
  return <section className="detail-block purchase-scope" id="purchase-scope">
    <div className="detail-block-heading"><span aria-hidden="true">✓</span><h2>{t('What to check before ordering', '供货范围与样品验收', 'Alcance del suministro y aprobación de muestra')}</h2></div>
    <p className="purchase-product-context">{bag.short[lang]}</p>
    <div className="purchase-decision-grid">
      <article><h3>{t('What the quotation covers', '报价包含什么', 'Qué cubre la cotización')}</h3><p>{profile.scope[lang]}</p></article>
      <article><h3>{t('Before approving production', '确认生产前怎么检查', 'Antes de aprobar producción')}</h3><p>{profile.check[lang]}</p></article>
    </div>
    <div className="purchase-comparison"><h3>{t('Another option to consider', '比较价格前先核对产品结构', 'Revise el formato antes de comparar precios')}</h3><p>{profile.comparison.reason[lang]} {alternative && <a className="text-link" href={href(alternativePath, lang)}>{alternative}</a>}</p></div>
    {lang==='en' && <nav aria-label="Material and production notes" style={{display:'flex',gap:'12px 24px',flexWrap:'wrap',marginTop:22}}>
      {index.filter(m=>(links as Record<string,string[]>)[bag.slug]?.includes(m.slug)).map(m=><a key={m.slug} className="text-link" href={href('/materials/'+m.slug+'/',lang)}>{m.name} →</a>)}
    </nav>}
  </section>
}
