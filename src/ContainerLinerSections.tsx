import './container-liner.css'
import { tx, type Lang } from './data'
import { containerLiner, containerLinerImages } from './container-liner-product'
import illustrated from './container-liner-sections.json'
import ProductOrderSection from './ProductOrderSection'
import { responsiveImage } from './responsive-images'
import { productImageFile } from './product-media'
import { href } from './routes'
const order = [{"id": "order-quantities", "title": {"en": "Order quantities", "zh": "订购数量", "es": "Cantidades"}, "note": {"en": "Separate fitting sample, pilot shipment and repeat quantities by container fit and liner version.", "zh": "按箱体适配与内衬版本分别列试装样品、试运及返单数量。", "es": "Separe muestra de ajuste, envío piloto y reposición por versión."}}, {"id": "pricing", "title": {"en": "Quotation", "zh": "询价与报价", "es": "Cotización"}, "note": {"en": "Send container measurements, fixing-point photos, cargo layout, route and quantity. List liner, suspension hardware, floor options, sampling, freight and quotation validity separately.", "zh": "提供箱内尺寸、固定点照片、装载图、路线与数量；内衬、悬挂件、底部选项、打样、运费及报价有效期分别列明。", "es": "Envíe medidas, fotos de fijaciones, distribución, ruta y cantidad. Desglose revestimiento, fijaciones, opciones de suelo, muestra, transporte y validez."}}, {"id": "delivery", "title": {"en": "Lead time", "zh": "交付周期", "es": "Plazo de entrega"}, "note": {"en": "Confirm the fit drawing, installation sample and supplied accessories before production scheduling. Dates depend on the accepted order.", "zh": "先确认适配图、试装样品和附件清单，再安排批量排期；日期以确认订单为准。", "es": "Confirme plano, muestra instalada y accesorios antes de programar producción; fechas según pedido."}}, {"id": "export", "title": {"en": "Export documentation", "zh": "出口资料", "es": "Documentación"}, "note": {"en": "Agree material description, sample version, packing list and installation instructions. Any test report must match the actual construction and test conditions.", "zh": "确认材料描述、样品版本、装箱单和安装说明；检测报告须对应实际结构与测试条件。", "es": "Acuerde materiales, versión, lista de empaque e instrucciones. Los informes deben corresponder a la construcción y condiciones reales."}}]
export default function ContainerLinerSections({ lang }: { lang: Lang }) {
  const enquiry = href('/contact/', lang) + '?bag=' + containerLiner.slug
  return <div className="product-specification container-liner-specification">
    <nav className="detail-jump-nav">{[...illustrated, ...order].map(section =>
      <a key={section.id} href={'#' + section.id}>{section.title[lang]}</a>
    )}</nav>
    {illustrated.map((section, index) => {
      const media = containerLinerImages[section.image - 1]
      const source = 'images/products/' + productImageFile(media.file)
      return <section key={section.id} className="detail-block" id={section.id}>
        <div className="detail-block-heading"><span>{String(index + 1).padStart(2, '0')}</span><h2>{section.title[lang]}</h2></div>
        <div className="detail-columns" style={{alignItems:"start"}}>
          <div><h3>{section.heading[lang]}</h3><p>{section.body[lang]}</p>
            <a className="text-link" href={enquiry}>{tx('Discuss container fit', '沟通箱体适配', 'Consultar ajuste al contenedor')[lang]}</a>
            {section.id==='dimensions'&&<svg role="img" aria-label={tx('Clear interior measurement boundaries','箱内净尺寸测量边界','Límites de medida interior')[lang]} viewBox="0 0 440 180" style={{width:'100%',height:'auto',background:'#f6f6f4',marginTop:16}}><g fill="none" stroke="#315366" strokeWidth="1.5"><path d="M65 130V65H275V130Z M65 65L150 25H360V90L275 130 M275 65L360 25 M150 25V90L65 130 M150 90H360"/><path d="M65 150H275 M65 145V155 M275 145V155 M290 140L375 100 M287 137L293 143 M372 97L378 103 M40 65V130 M35 65H45 M35 130H45"/></g><g fill="#173b50" fontSize="16" fontWeight="600"><text x="165" y="170">W</text><text x="340" y="140">L</text><text x="20" y="103">H</text></g></svg>}
          </div>
          <figure className="product-editorial-figure">
            <div style={{ position: 'relative' }}>
              <img src={'/' + source} {...responsiveImage(source, '(max-width:650px) calc(100vw - 36px), 440px')} alt={media.label?.[lang]} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1' }}/>

            </div>

            <figcaption>{section.caption[lang]}</figcaption>
          </figure>
        </div>
        {section.id === 'applications' && <p>{tx('For individual pallets, compare ', '若只覆盖单个托盘，可对比', 'Para un palé individual, compare ')[lang]}<a href={href('/products/insulated-pallet-covers/',lang)}>{tx('pallet covers','托盘保温罩','fundas para palés')[lang]}</a>.</p>}
      </section>
    })}
    {order.map((section, index) => <ProductOrderSection key={section.id} bag={containerLiner} lang={lang} id={section.id} number={illustrated.length + index + 1} title={section.title[lang]} note={section.note[lang]} shippingContainer/>)}
  </div>
}
