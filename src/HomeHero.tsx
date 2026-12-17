import {useState} from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { brand, tx, type Lang } from './data'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
export default function HomeHero({lang}:{lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const [active,setActive]=useState(0)
 const looks=[
  ['images/tour/cafe.webp','self-seal-non-woven-milk-tea-bags',t('Tea & coffee','茶饮咖啡','Té y café'),t('Printed tea carriers at a café','咖啡店内的印花茶饮袋','Bolsas impresas para bebidas en una cafetería')],
  ['images/tour/bread.webp','self-seal-non-woven-bakery-bags',t('Café pickup','门店自提','Recogida'),t('Two takeaway bags at the counter','吧台上的两款手提袋','Dos bolsas en el mostrador')],
  ['images/showroom/bakery.webp','self-seal-non-woven-bakery-bags',t('Bakery','烘焙','Pastelería'),t('Bakery bags with cakes','烘焙袋与蛋糕','Bolsas de pastelería y tartas')],
  ['images/products/photos-2026-09/compact-lunch-bag-carrying.webp','compact-insulated-lunch-bags',t('Drinks','饮品','Bebidas'),t('Cooler bag with bottled drinks','瓶装饮品保温袋','Bolsa térmica con bebidas')],
  ['images/showroom/meals.webp','coffee-insulated-cooler-bags',t('Meals','餐饮','Comidas'),t('Cooler bag for meal boxes','餐盒保温包','Bolsa para envases de comida')],
  ['images/showroom/chilled.webp','double-film-self-absorbing-ice-packs',t('Cold chain','冷链','Cadena de frío'),t('Ice packs in a cooler','保温箱中的冰袋','Acumuladores en una nevera')],
 ] as const
 return <section className="ye-cover" data-look={active} data-photo={active<2}>
   <div className="container campaign">
    <div className="campaign-copy">
      <div className="ye-origin">{t('Wenzhou · Taizhou','浙江 · 温州与台州','Wenzhou · Taizhou')}</div>
      <h1>{t('Insulated bags','保温袋定制','Bolsas térmicas')}<br/><span>{t('made to order','从样袋到量产','a medida')}</span></h1>
      <p>{t('Custom sizes, materials and printing for everything from a two-cup order to a chilled shipment.','远恩在温州和台州生产保温袋、铝箔袋和冰袋。告诉我们餐盒或杯托的尺寸，就能开始选袋、打样。','Fabricamos bolsas térmicas, sobres de aluminio y acumuladores de frío en China. Con las medidas de su envase, le ayudamos a elegir el formato.')}</p>
      <div className="ye-actions">
        <a className="ye-shop" href={href('/configure/',lang)}>{t('Find your product','在线选型','Elegir producto')}<ArrowRight size={18}/></a>
        <a className="ye-sample" href={lang==='zh'?brand.domesticSite+'contact/':href('/contact/',lang)}>{t('Request a quote','联系国内业务','Pedir cotización')}</a>
      </div>
    </div>
    <div className="campaign-media">
      <div className="campaign-shot" aria-live="polite">
        {looks.map(([file,slug,,alt],i)=><a key={file} hidden={i!==active} href={href('/products/'+slug+'/',lang)}>
          <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 100vw, (max-width:1750px) 55vw, 960px',true)} loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':'auto'} alt={alt}/>
          <span className="campaign-caption">{t('View product','查看产品','Ver producto')}<ArrowUpRight size={16}/></span>
        </a>)}
      </div>
    </div>
    <div className="campaign-bar">
      <span aria-hidden="true">0{active+1} / 0{looks.length}</span>
      <div className="campaign-choices" role="group" aria-label={t('Choose an application','选择场景','Elegir aplicación')}>
        {looks.map(([file,,label],i)=><button key={file} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>
          <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'56px',true)} loading="lazy" alt=""/>{label}</button>)}
      </div>
    </div>
   </div>
 </section>
}
