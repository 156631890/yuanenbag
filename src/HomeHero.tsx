import {useState,useRef} from 'react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { brand, tx, type Lang } from './data'
import { href } from './routes'
import { responsiveImage } from './responsive-images'
export default function HomeHero({lang}:{lang:Lang}){
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 const [active,setActive]=useState(0)
 const looks=[
  ['images/collection17/01280.webp','self-seal-non-woven-milk-tea-bags',t('Café pickup','咖啡外带','Cafetería'),t('Red and cream printed carriers at a café','咖啡店里酒红与奶白配色的手提袋','Bolsas rojas y crema en una cafetería')],
  ['images/collection17/01245.webp','self-seal-non-woven-delivery-bags',t('Custom print','图案定制','Estampados'),t('A collection of printed takeaway bags','多款印花外卖袋陈列','Selección de bolsas estampadas')],
  ['images/collection17/01316.webp','self-seal-non-woven-bakery-bags',t('Bakery','烘焙甜品','Pastelería'),t('Dessert and coffee bags on the counter','吧台上的甜品袋和咖啡袋','Bolsas para postres y café en el mostrador')],
  ['images/products/photos-2026-09/compact-lunch-bag-carrying.webp','compact-insulated-lunch-bags',t('Drinks','饮品','Bebidas'),t('Cooler bag with bottled drinks','瓶装饮品保温袋','Bolsa térmica con bebidas')],
  ['images/showroom/meals.webp','coffee-insulated-cooler-bags',t('Meals','餐饮','Comidas'),t('Cooler bag for meal boxes','餐盒保温包','Bolsa para envases de comida')],
  ['images/showroom/chilled.webp','double-film-self-absorbing-ice-packs',t('Cold chain','冷链','Cadena de frío'),t('Ice packs in a cooler','保温箱中的冰袋','Acumuladores en una nevera')],
 ] as const
 const origin=useRef<[number,number]|null>(null)
 const move=(by:number)=>setActive(i=>(i+by+looks.length)%looks.length)
 return <section className="ye-cover" data-look={active} data-photo={active<3}>
   <div className="container campaign">
    <div className="campaign-copy">
      <div className="ye-origin">{t('Wenzhou  /  Taizhou','浙江 · 温州与台州','Wenzhou  /  Taizhou')}</div>
      <h1>{t('Insulated bags','保温袋定制','Bolsas térmicas')}<br/><span>{t('made to order','从样袋到量产','a medida')}</span></h1>
      <p>{t('From café takeaways to cold-chain shipping, choose the size, insulation and print for your packaging.','远恩在温州和台州生产保温袋、铝箔袋和冰袋。告诉我们餐盒或杯托的尺寸，就能开始选袋、打样。','Fabricamos bolsas térmicas, sobres de aluminio y acumuladores de frío en China. Con las medidas de su envase, le ayudamos a elegir el formato.')}</p>
      <div className="ye-actions">
        <a className="ye-shop" href={href('/configure/',lang)}>{t('Find your product','在线选型','Elegir producto')}<ArrowRight size={18}/></a>
        <a className="ye-sample" href={lang==='zh'?brand.domesticSite+'contact/':href('/contact/',lang)}>{t('Request a quote','联系国内业务','Pedir cotización')}</a>
      </div>
    </div>
    <div className="campaign-media">
      <div className="campaign-shot" aria-live="polite" onTouchStart={e=>{
        const a=e.touches[0];origin.current=e.touches.length===1?[a.clientX,a.clientY]:null
      }} onTouchCancel={()=>{origin.current=null}} onTouchEnd={e=>{
        const a=e.changedTouches[0],start=origin.current;origin.current=null
        if(!start)return
        const dx=a.clientX-start[0]
        if(Math.abs(dx)>48&&Math.abs(dx)>1.6*Math.abs(a.clientY-start[1]))move(dx<0?1:-1)
      }}>
        {looks.map(([file,slug,,alt],i)=><a key={file} hidden={i!==active} href={href('/products/'+slug+'/',lang)}>
          <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 100vw, (max-width:1750px) 54vw, 960px',true)} loading={i===0?'eager':'lazy'} fetchPriority={i===0?'high':'auto'} alt={alt}/>
          <span className="campaign-caption">{t('View product','查看产品','Ver producto')}<ArrowUpRight size={16}/></span>
        </a>)}
      </div>
      <div className="campaign-arrows">
       <button type="button" aria-label={t('Previous scene','上一个场景','Escena anterior')} onClick={()=>move(-1)}><ChevronLeft size={20}/></button>
       <span>0{active+1} / 0{looks.length}</span>
       <button type="button" aria-label={t('Next scene','下一个场景','Escena siguiente')} onClick={()=>move(1)}><ChevronRight size={20}/></button>
      </div>
    </div>
    <div className="campaign-bar">

      <div className="campaign-choices" role="group" aria-label={t('Choose an application','选择场景','Elegir aplicación')}>
        {looks.map(([file,,label],i)=><button key={file} type="button" aria-pressed={active===i} onClick={()=>setActive(i)}>
          <img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'56px',true)} loading="lazy" alt=""/>{label}</button>)}
      </div>
    </div>
   </div>
 </section>
}
