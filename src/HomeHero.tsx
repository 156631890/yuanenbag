import {useState} from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { brand, tx, type Lang } from './data'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
export default function HomeHero({lang}:{lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const [active,setActive]=useState(0)
 const looks=[
  ['images/showroom/bakery.webp','self-seal-non-woven-bakery-bags',t('Bakery','烘焙','Pastelería'),t('Bakery bags with cakes','烘焙袋与蛋糕','Bolsas de pastelería y tartas')],
  ['images/products/photos-2026-09/compact-lunch-bag-carrying.webp','compact-insulated-lunch-bags',t('Drinks','饮品','Bebidas'),t('Cooler bag with bottled drinks','瓶装饮品保温袋','Bolsa térmica con bebidas')],
  ['images/showroom/meals.webp','coffee-insulated-cooler-bags',t('Meals','餐饮','Comidas'),t('Cooler bag for meal boxes','餐盒保温包','Bolsa para envases de comida')],
  ['images/showroom/chilled.webp','double-film-self-absorbing-ice-packs',t('Cold chain','冷链','Cadena de frío'),t('Ice packs in a cooler','保温箱中的冰袋','Acumuladores en una nevera')],
 ] as const
 return <section className="ye-cover" data-look={active}>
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
    <div className="lookbook">
      <div className="ye-scene" aria-live="polite">
        {looks.map(([file,slug,,alt],i)=><a key={file} hidden={i!==active} href={href('/products/'+slug+'/',lang)}>
          <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 92vw, (max-width:1500px) 49vw, 740px',true)} loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':'auto'} alt={alt}/>
          <span className="ye-caption">{t('View product','查看产品','Ver producto')}<ArrowUpRight size={16}/></span>
        </a>)}
      </div>
      <div className="looks" role="group" aria-label={t('Choose an application','选择场景','Elegir aplicación')}>
        {looks.map(([file,,label],i)=><button key={file} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>{label}</button>)}
      </div>
    </div>
   </div>
 </section>
}
