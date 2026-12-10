import { commercialProfile } from './commercial-data'
import { tx, type Bag, type Lang } from './data'
import { usePurchaseProfile } from './usePurchaseProfile'
import NonwovenPurchaseSummary from './NonwovenPurchaseSummary'
import './product-purchase.css'

export default function ProductPurchaseSummary({ bag, lang, introOnly = false }: { bag: Bag; lang: Lang; introOnly?: boolean }) {
  const profile = usePurchaseProfile(bag.slug)
  if (introOnly) return <p className="lead">{profile.intro[lang]}</p>
  const commercial = commercialProfile(bag.slug)
  const t = (en: string, zh: string, es: string) => tx(en, zh, es)[lang]
  // This is public page copy, not customer or enquiry state. Escape script delimiters.
  const seed = JSON.stringify(profile).replace(/</g, '\\u003c')
  return <>
    <script type="application/json" data-purchase-profile={bag.slug} dangerouslySetInnerHTML={{ __html: seed }} />
    {bag.slug === 'self-seal-non-woven-delivery-bags' ? <NonwovenPurchaseSummary lang={lang} /> :
      <div className="product-purchase-summary">
        <p><a href="#dimensions">{profile.label[lang]}</a></p>
        <dl><div><dt>{t('Minimum order', '起订条件', 'Pedido mínimo')}</dt><dd>{commercial?.moq[lang] || profile.orderCondition?.[lang] || t('Quoted by size, construction and artwork', '按尺寸、结构与图稿确认报价', 'Cotizado según medida, estructura y diseño')}</dd></div></dl>
        <nav aria-label={t('Purchase information', '采购信息', 'Información de compra')}><a href="#order-quantities">{t('Order options', '订购方式', 'Opciones de pedido')}</a><a href="#delivery">{t('Production & shipping', '生产与运输', 'Producción y transporte')}</a><a href="#purchase-scope">{t('Supplied scope', '供货范围', 'Alcance del suministro')}</a></nav>
      </div>}
  </>
}
