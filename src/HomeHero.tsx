import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { brand, tx, type Lang } from './data'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
export default function HomeHero({lang}:{lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const photo='images/products/photos-2026-09/compact-lunch-bag-carrying.webp'
 return <section className="ye-cover">
   <div className="container ye-cover-inner">
    <div className="ye-cover-copy">
      <div className="ye-origin">{t('Wenzhou, China','中国 · 温州龙港','Wenzhou, China')}</div>
      <h1>{t('Insulated bags','保温袋定制','Bolsas térmicas')}<br/><span>{t('made to order','从样袋到量产','a medida')}</span></h1>
      <p>{t('From coffee trays to chilled deliveries, we make insulated bags, foil pouches and ice packs to fit your packaging.','远恩在温州龙港生产保温袋、铝箔袋和冰袋。告诉我们餐盒或杯托的尺寸，就能开始选袋、打样。','Fabricamos bolsas térmicas, sobres de aluminio y acumuladores de frío en China. Con las medidas de su envase, le ayudamos a elegir el formato.')}</p>
      <div className="ye-actions">
        <a className="ye-shop" href={href('/products/',lang)}>{t('Browse products','查看产品','Ver productos')}<ArrowRight size={18}/></a>
        <a className="ye-sample" href={lang==='zh'?brand.domesticSite+'contact/':href('/contact/',lang)}>{t('Request a quote','联系国内业务','Pedir cotización')}</a>
      </div>
    </div>
    <div className="ye-scene"><img src={import.meta.env.BASE_URL+photo} {...responsiveImage(photo,'(max-width: 760px) 94vw, (max-width: 1550px) 50vw, 740px',true)} width="1600" height="1067" fetchPriority="high" alt={t('Yellow insulated bag holding bottled drinks','装有瓶装饮料的黄色手提保温袋','Bolsa térmica amarilla con bebidas')}/><a className="ye-caption" href={href('/products/compact-insulated-lunch-bags/',lang)}>{t('Compact lunch bag','小号手提保温袋','Bolsa térmica compacta')}<ArrowUpRight size={16}/></a></div>
   </div>
 </section>
}
