import { ArrowUpRight } from 'lucide-react'
import { bags, tx, type Lang } from './data'
import type { EditorialArticle } from './editorial'
import { archivePath } from './editorial-route-data'
import ArticleFigure from './ArticleFigure'
import ArticleSections from './ArticleSections'
import { href } from './routes'
import { labels, dateLabel, Breadcrumbs } from './EditorialLayout'

export function EditorialDetail({ lang, article }: { lang: Lang; article: EditorialArticle }) {
  const related = article.relatedProducts.map(slug => bags.find(bag => bag.slug === slug)!)
  const sourceFirst = lang === 'en' && article.kind === 'industry'
  const relatedSection = related.length > 0 && <section className="editorial-related"><h2>{tx('Related products', '相关产品', 'Productos relacionados')[lang]}</h2><div className="related-links">{related.map(bag => <a href={href(`/products/${bag.slug}/`, lang)} key={bag.slug}>{bag.short[lang]}<ArrowUpRight size={16} /></a>)}</div></section>
  const updated = article.updatedAt || article.publishedAt
  return <article className="container page-section article editorial-article">
    <Breadcrumbs lang={lang} items={[{ label: labels[article.kind][lang], path: archivePath(article.kind) }, { label: article.title[lang] }]} />
    <header className="article-header"><span className="eyebrow">YUANEN / {labels[article.kind][lang]}</span><h1>{article.title[lang]}</h1><p className="lead">{article.intro[lang]}</p>
      <p className="article-meta"><a href={href('/about/', lang)}>{tx('By YUANEN', '远恩编写', 'Por YUANEN')[lang]}</a> · {tx('Published', '发布于', 'Publicado')[lang]} <time dateTime={article.publishedAt}>{dateLabel(article.publishedAt, lang)}</time>{updated !== article.publishedAt && <> · {tx('Updated', '更新于', 'Actualizado')[lang]} <time dateTime={updated}>{dateLabel(updated, lang)}</time></>}</p>
      {article.kind === 'industry' && <p className="article-meta">{tx('Event date', '事件日期', 'Fecha del hecho')[lang]}: <time dateTime={article.eventDate}>{dateLabel(article.eventDate!, lang)}</time> · {tx('Market', '适用市场', 'Mercado')[lang]}: {article.market?.[lang]}</p>}
    </header>
    <ArticleFigure image={article.image} lang={lang} eager />
    <ArticleSections sections={article.sections} lang={lang} />
    {article.slug==='self-seal-bag-packing-process-trial' && <section>
      <h2>{tx('Record the slowest step','记录最慢的一步','Anote el paso más lento')[lang]}</h2>
      <p>{tx('Use one row per order. Record the box size, time to open the bag, time to load it, time to remove the release strip and any second attempt at closing. If a lid catches at the mouth, mark the corner on the sample. If the adhesive misses the panel, measure the flap overlap with the box inside. These two faults call for different changes.','每单记录餐盒尺寸、撑袋、装盒和撕离型纸各用多久，以及是否需要二次封口。盒盖卡在袋口时，在样袋上标出卡住的角。胶条没贴到袋身时，装盒后再量翻盖搭接宽度。两种情况的改法不同。','Anote por pedido el tamaño de la caja, el tiempo de apertura, carga y retirada del protector y los intentos de cierre. Si la tapa se engancha, marque la esquina. Si el adhesivo no llega al panel, mida el solape con la caja dentro. Cada fallo requiere un ajuste distinto.')[lang]}</p>
    </section>}
    {!sourceFirst && relatedSection}
    <section className="guide-sources"><h2>{tx('Sources and scope', '资料来源与适用范围', 'Fuentes y alcance')[lang]}</h2>
      <p>{tx('Check the cited sources. Product specifications are subject to order confirmation and the agreed sample. This article is not a product test report or a regulatory certification.', '请核对所引资料。具体产品规格以订单确认和样品为准。本文不是产品测试报告或法规认证。', 'Consulte las fuentes citadas. Las especificaciones dependen de la confirmación del pedido y de la muestra acordada. Este artículo no es un informe de ensayo ni una certificación.')[lang]}</p>
      {article.sources.length > 0 && <ul>{article.sources.map(source => <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer">{source.title[lang]}</a>{source.publishedAt && <> · <time dateTime={source.publishedAt}>{dateLabel(source.publishedAt, lang)}</time></>}</li>)}</ul>}
      <div className="related-links"><a href={href('/about/', lang)}>{tx('About YUANEN', '了解远恩', 'Acerca de YUANEN')[lang]}<ArrowUpRight size={16} /></a><a href={href('/contact/', lang)}>{tx('Discuss your specification', '沟通您的采购规格', 'Consultar su especificación')[lang]}<ArrowUpRight size={16} /></a></div>
    </section>
    {sourceFirst && relatedSection}
    <a className="button primary" href={href('/contact/', lang)}>{tx('Prepare an enquiry', '准备询价', 'Preparar una consulta')[lang]}<ArrowUpRight size={18} /></a>
  </article>
}
