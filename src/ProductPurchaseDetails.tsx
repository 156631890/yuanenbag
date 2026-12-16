import index from './materials-index.json'
import links from './material-links.json'
import { tx, bags, guides, type Bag, type Lang } from './data'
import { href } from './routes'
import { usePurchaseProfile } from './usePurchaseProfile'
import './product-purchase.css'

const trials:Record<string,[string,string,string,string]>={
 'self-seal-non-woven-delivery-bags':['self-seal-bag-packing-process-trial','Time a packing trial','自封袋打包实测','Prueba de envasado'],
 'self-seal-non-woven-food-service-bags':['self-seal-bag-packing-process-trial','Test the closing step','自封口操作测试','Prueba de cierre'],
 'insulated-beverage-delivery-bags':['beverage-delivery-bag-cup-divider-fit','Check cup spacing','杯托间距怎么量','Medidas del separador'],
 'segmented-ice-sheets':['segmented-ice-sheet-approved-cut-layout','Check the sheet layout','冰格裁切布局','Distribución de celdas'],
 'foil-bubble-insulation-rolls':['insulation-roll-price-per-usable-square-metre','Compare usable roll area','卷材有效面积','Superficie útil del rollo'],
 'square-zipper-cake-cooler':['cake-cooler-bag-support-handoff','Check the cake board','蛋糕底托与提拿','Soporte para la tarta'],
 'gold-trim-insulated-cake-bags':['insulated-bag-print-colour-reference-proof','Approve the print sample','印刷校色','Prueba de color'],
 'iridescent-blue-insulated-cooler-bags':['insulated-bag-print-colour-reference-proof','Review the colour proof','核对印刷色样','Muestra de color'],
 'foil-insulated-box-liners':['foam-box-liner-closure-clearance','Measure lid clearance','测量箱盖余量','Holgura de la tapa'],
 'insulated-catering-bags':['insulated-bag-rubbing-colour-transfer-review','Review the rub test','核对摩擦掉色测试','Ensayo de frote']
}
export default function ProductPurchaseDetails({ bag, lang }: { bag: Bag; lang: Lang }) {
  const trial=trials[bag.slug]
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
    {trial && <p><a className="text-link" href={href('/guides/'+trial[0]+'/',lang)}>{t(trial[1],trial[2],trial[3])} →</a></p>}
    {lang==='en' && <nav aria-label="Material and production notes" style={{display:'flex',gap:'12px 24px',flexWrap:'wrap',marginTop:22}}>
      {index.filter(m=>(links as Record<string,string[]>)[bag.slug]?.includes(m.slug)).map(m=><a key={m.slug} className="text-link" href={href('/materials/'+m.slug+'/',lang)}>{m.name} →</a>)}
    </nav>}
  </section>
}
