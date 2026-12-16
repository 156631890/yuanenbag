import { familyRank, productFamily } from './product-classification'
import { collectionFor } from './collections'
import { ArrowUpRight } from 'lucide-react'
import { bags, tx, type Lang } from './data'
import { href } from './routes'
import { ProductMedia } from './Catalog'

const groups=[
 {image:'roll',slug:'epe-foam-foil-insulation-rolls',en:'Insulation rolls & sheets',zh:'保温卷材与片材',es:'Rollos y láminas aislantes',detail:['Roll stock · Cut sheets','整卷材料 · 定制裁片','Rollos · Láminas cortadas']},
  {image:'402',slug:'self-adhesive-foil-bags',en:'Foil insulation',zh:'铝箔保温系列',es:'Aislamiento de aluminio',detail:['Adhesive · Open-top · Gusseted','带胶 · 平口 · 立体','Autoadhesivo · Abierto · Con base']},
  {image:'499',slug:'self-seal-non-woven-delivery-bags',en:'Branded takeaway',zh:'无纺布外卖系列',es:'Comida para llevar',detail:['Tea · Coffee · Meals','奶茶 · 咖啡 · 餐饮','Té · Café · Comidas']},
  {image:'537',slug:'upright-grocery-cooler',en:'Insulated cooler bags',zh:'保温包系列',es:'Bolsas térmicas',detail:['Bakery · Grocery · Delivery','烘焙 · 商超 · 配送','Pastelería · Supermercado · Reparto']},
  {image:'pallet',slug:'insulated-pallet-covers',en:'Box liners & pallet covers',zh:'箱内衬与托盘罩',es:'Revestimientos y fundas para palés',detail:['Inside boxes · Over pallet loads','箱内适配 · 整托覆盖','Interior de cajas · Cargas paletizadas']},
  {image:'473',slug:'self-absorbing-ice-packs',en:'Complete the cold chain',zh:'蓄冷冰袋系列',es:'Acumuladores de frío',detail:['Water-fill · Absorbing · Ice sheets','注水 · 自吸 · 冰格','Rellenables · Absorción · Láminas']},
]
groups.sort((a,b)=>familyRank(productFamily(bags.find(p=>p.slug===a.slug)!))-familyRank(productFamily(bags.find(p=>p.slug===b.slug)!)))
export default function CollectionShowcase({lang}:{lang:Lang}) {
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 return <section className="section container collection-showcase"><div className="section-heading"><div><span className="eyebrow">YUANEN / COLLECTION 2026</span><h2>{t('Choose packaging by use','按用途选包装','Elija el envase según su uso')}</h2><p>{t('Start with what you pack, from a single takeaway meal to a full pallet. Compare bag styles, liners and cooling options.','从单份外卖到整托运输，按货物大小和配送方式选择袋型、内衬和冰袋。','Desde una comida para llevar hasta un palé completo, compare bolsas, revestimientos y opciones de refrigeración.')}</p></div><a className="text-link" href={href('/products/',lang)}>{t(`Explore all ${bags.length} products & ranges`,`查看全部 ${bags.length} 个产品与系列`,`Ver los ${bags.length} productos y gamas`)}<ArrowUpRight size={18}/></a></div><div className="collection-grid">{groups.map((g,i)=><a href={href(collectionFor(bags.find(b=>b.slug===g.slug)!)?`/collections/${collectionFor(bags.find(b=>b.slug===g.slug)!)!.slug}/`:`/products/${g.slug}/`,lang)} className="collection-tile" key={g.slug}><div className="collection-image"><ProductMedia photoIndex={g.slug==='self-adhesive-foil-bags'?2:g.slug==='self-seal-non-woven-delivery-bags'?1:0} bag={bags.find(b=>b.slug===g.slug)!} lang={lang} sizes="(max-width:650px) calc((100vw - 50px)/2), (max-width:960px) calc((100vw - 72px)/2), (max-width:1150px) calc((100vw - 102px)/4), (max-width:1496px) calc((100vw - 168px)/5), 260px"/><span>0{i+1}</span></div><div className="collection-title"><h3>{collectionFor(bags.find(b=>b.slug===g.slug)!)!.name[lang]}</h3><ArrowUpRight size={25}/></div><p>{t(g.detail[0],g.detail[1],g.detail[2])}</p></a>)}</div></section>
}
