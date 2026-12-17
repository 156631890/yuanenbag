import { ArrowUpRight } from 'lucide-react'
import { whatsappLink } from './whatsapp'
import { href } from './routes'
import { commercialProfile } from './commercial-data'
import { brand, tx, type Bag, type Lang } from './data'
import { usePurchaseProfile } from './usePurchaseProfile'
import NonwovenPurchaseSummary from './NonwovenPurchaseSummary'
import './product-purchase.css'

export default function ProductPurchaseSummary({ bag, lang, introOnly = false, qty }: { bag: Bag; lang: Lang; introOnly?: boolean; qty?:string }) {
  const profile = usePurchaseProfile(bag.slug)
  if (introOnly) return <><p className="lead">{profile.intro[lang]}</p>
    <p className="quote-prep">{lang==='en'?profile.english.request:tx('Include your quantity and delivery city. If the size is undecided, describe what you need to pack or cover.','询价时请告诉我们数量和收货城市。尺寸还没定，可以先说说要包装或保温的物品。','Indique la cantidad y la ciudad de entrega. Si aún no sabe las medidas, describa qué necesita embalar o cubrir.')[lang]}</p><div className="product-quick-contact"><a className="button primary" href={`${href('/contact/',lang)}?bag=${bag.slug}`+(qty?'&qty='+qty:'')}>{tx('Request a quote','获取报价','Solicitar cotización')[lang]}<ArrowUpRight size={18}/></a>{brand.whatsapp&&<a className="button outline" href={whatsappLink(lang,`${brand.site}${href(`/products/${bag.slug}/`,lang)}`,bag.name[lang])} target="_blank" rel="noreferrer">WhatsApp<ArrowUpRight size={18}/></a>}</div>
    {bag.slug==='self-seal-non-woven-delivery-bags' && <div className="delivery-choice">
      <a href="#order-quantities">{tx('Compare print options','对比印刷方式','Comparar tipos de impresión')[lang]}</a>
      <a href={href('/collections/custom-cooler-bags/', lang)}>{tx('Need a reusable delivery bag?','需要可重复使用的配送袋？','¿Busca una bolsa de reparto reutilizable?')[lang]} →</a>
    </div>}
  </>
  const commercial = commercialProfile(bag.slug)
  const t = (en: string, zh: string, es: string) => tx(en, zh, es)[lang]
  // This is public page copy, not customer or enquiry state. Escape script delimiters.
  const seed = JSON.stringify(profile).replace(/</g, '\\u003c')
  return <>
    <script type="application/json" data-purchase-profile={bag.slug} dangerouslySetInnerHTML={{ __html: seed }} />
    {bag.slug === 'self-seal-non-woven-delivery-bags' ? <NonwovenPurchaseSummary lang={lang} /> :
      <div className="product-purchase-summary">
        <p><a href="#dimensions">{profile.label[lang]}</a></p>
        <dl><div><dt>{t('Minimum order', '起订条件', 'Pedido mínimo')}</dt><dd>{commercial?.moq[lang] || profile.orderCondition?.[lang] || t('Depends on size, materials and printing', '按尺寸、结构与图稿确认报价', 'Cotizado según medida, estructura y diseño')}</dd></div></dl>
        <nav aria-label={t('Purchase information', '采购信息', 'Información de compra')}><a href="#order-quantities">{t('Order options', '订购方式', 'Opciones de pedido')}</a><a href="#delivery">{t('Production & shipping', '生产与运输', 'Producción y transporte')}</a><a href="#purchase-scope">{t('What’s included', '供货范围', 'Alcance del suministro')}</a></nav>
      </div>}
  </>
}
