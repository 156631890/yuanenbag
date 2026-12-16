import { ArrowUpRight, ArrowRight, Layers3, Ruler, Factory, PackageCheck } from 'lucide-react'
import { brand, tx, type Lang } from './data'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
export default function HomeHero({lang}:{lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 return <><section className="cold-chain-hero"><div className="cold-hero-copy"><span className="eyebrow">{t('YUANEN · INSULATED PACKAGING MANUFACTURER','远恩 · 保温冷链包装制造商','YUANEN · FABRICANTE DE EMBALAJES TÉRMICOS')}</span><h1>{t('Custom insulated bags.\nCold-chain packaging.','保温袋定制，\n冷链包装制造。','Bolsas térmicas a medida.\nEmbalajes para cadena de frío.')}</h1><p>{t('We manufacture foil pouches, insulated totes and ice packs in China. Send your specifications for OEM production or work with us on an ODM sample.',`${brand.chineseName}生产铝箔保温袋、无纺布外卖袋和冰袋。可按图生产，也可从选材、袋型设计开始打样。国内客户可在温州龙港预约看样。`,'Fabricamos bolsas térmicas y acumuladores de frío en China. Podemos producir según sus planos (OEM) o desarrollar una muestra con usted (ODM).')}</p><div className="button-row"><a className="button light" href={lang==='zh' ? brand.domesticSite+'contact/' : href('/contact/',lang)}>{t('Request a quote','联系国内业务','Solicitar cotización')}<ArrowUpRight size={18}/></a><a className="text-link" href={href('/products/',lang)}>{t('Explore products','查看产品','Ver productos')}<ArrowRight size={17}/></a></div></div><div className="cold-hero-visual"><img src={`${import.meta.env.BASE_URL}images/products/packy/cold-chain-range.webp`} alt={t('Foil insulated pouch format visualization','铝箔保温袋型效果展示','Visualización de sobres térmicos de aluminio')} width="1536" height="1024" {...responsiveImage('images/products/packy/cold-chain-range.webp','(max-width:960px) 100vw, 50vw')} fetchPriority="high"/><span>{t('Product visualization · Custom sizes by enquiry','产品效果展示 · 尺寸按需求定制','Visualización · Medidas a consultar')}</span></div></section><div className="container capability-row">
  {[
    {Icon:Ruler, url:'/customization/',label:t('OEM & ODM sampling','定制与打样','Muestras OEM y ODM')},
    {Icon:Layers3,url:'/guides/bag-material-comparison/',label:t('Compare materials','对比包装材料','Comparar materiales')},
    {Icon:Factory,url:'/about/',label:t('Inside our factory','走进生产车间','Nuestra fábrica')},
    {Icon:PackageCheck,url:'/quality/',label:t('Quality checks & reports','质检与报告','Control de calidad')}
  ].map(({Icon,url,label})=><div key={url}><a className="capability-link" href={href(url,lang)}><Icon size={24}/><span>{label}</span><ArrowUpRight size={15}/></a></div>)}
 </div></>
}
