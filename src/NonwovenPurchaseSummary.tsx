import { commercialProfile } from './commercial-data'
import { tx, type Lang } from './data'
import './nonwoven-purchase.css'

export default function NonwovenPurchaseSummary({ lang }: { lang: Lang }) {
  const profile = commercialProfile('self-seal-non-woven-delivery-bags')
  const names = [tx('Screen printing', '单色丝印', 'Serigrafía'), tx('Digital printing', '数码彩印', 'Impresión digital'), tx('Fully custom', '专版定制', 'Diseño exclusivo')]
  return <div className="purchase-summary">
    <dl>{profile.options.map((option, i) => <div key={option.name.en}><dt>{names[i][lang]}</dt><dd>{option.moq[lang]}</dd></div>)}</dl>
    <a href="#dimensions">{tx('5 standard sizes · 13 bag colours', '5 种常规尺寸 · 13 种袋色', '5 medidas estándar · 13 colores')[lang]}</a>
    <p>{tx('Production: stock-size printing 7–10 days; fully custom 15 days. Freight and customs extra; confirm stock and schedule with your quote.', '生产：现有尺寸加印 7–10 天；专版定制 15 天。不含运输及清关，下单前确认库存与排期。', 'Producción: impresión en medidas existentes 7–10 días; diseño exclusivo 15 días. Transporte y aduanas aparte; confirme existencias y fechas al cotizar.')[lang]}</p>
  </div>
}
