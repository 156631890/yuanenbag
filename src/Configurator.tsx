import {lazy,Suspense,useEffect,useState} from 'react'
import {bags,tx,type Bag,type Lang} from './data'
import {productFamily,compareAllProductDemand} from './product-classification'
import {ProductMedia} from './Catalog'
import {href} from './routes'
import './planner.css'
const Brief=lazy(()=>import('./Brief'))
type DB=typeof import('./commercial-data')
const units={cm:1,mm:.1,in:2.54}
const groups=[
 tx('All products','所有产品','Todos'),tx('Drinks','饮品','Bebidas'),tx('Bakery','蛋糕烘焙','Pastelería'),tx('Meals','餐食配送','Comidas'),tx('Shopping','购物出行','Compras'),tx('Foil bags','铝箔袋','Aluminio'),tx('Ice packs','冰袋冰格','Acumuladores'),tx('Shipping','箱衬与货运','Transporte'),tx('Rolls','保温卷材','Rollos')]
function matches(b:Bag,i:number){
 const f=productFamily(b)
 return [true,/beverage|coffee|wine|milk-tea|non-woven-delivery/.test(b.slug),/cake|bakery/.test(b.slug),/meal|pizza|food-service|catering|lunch|ice-cream|paper-|non-woven-delivery/.test(b.slug),/grocery|trolley|cooler-bags|lunch/.test(b.slug),f==='foil',f==='ice',f==='liners-covers',f==='rolls'][i]
}
export default function Configurator({lang}:{lang:Lang}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const [cups,C]=useState('')
 const [suggestion,R]=useState('')
 const [db,setDB]=useState<DB>(),[group,G]=useState(0),[dims,D]=useState(['','','']),[unit,U]=useState<keyof typeof units>('cm'),[load,L]=useState(''),[search,S]=useState(''),[bag,B]=useState<Bag>()
 useEffect(()=>{
  import('./commercial-data').then(setDB).catch(()=>{})
  const slug=new URLSearchParams(location.search).get('bag')
  B(bags.find(b=>b.slug===slug))
  const pop=()=>{R('');B(bags.find(b=>b.slug===new URLSearchParams(location.search).get('bag')))}
  window.addEventListener('popstate',pop)
  return ()=>window.removeEventListener('popstate',pop)
 },[])
 function choose(b?:Bag){
  history.pushState(null,'',location.pathname+(b?'?bag='+b.slug:''))
  B(b)
  window.scrollTo(0,0)
 }
 const active=group<6||group===7
 const valid=dims.every(v=>+v>0&&Number.isFinite(+v))
 const compare=active&&valid
 const [x,y,z]=dims.map(v=>+v*units[unit])
 const cards=bags.filter(b=>matches(b,group)&&[b.name[lang],b.short[lang],b.slug].join(' ').toLowerCase().includes(search.trim().toLowerCase())).map(b=>{
  const profile=db?.commercialProfile(b.slug)
  const rows=profile&&db?db.stockFor(profile):[]
  const sizes=rows.map(r=>r.dimensions.split('×').map(Number)).filter(a=>a.length===3&&a.every(Number.isFinite))
  const cupSize=group===1&&cups&&cups!=='3+'&&b.slug==='self-seal-non-woven-delivery-bags'?rows.find(r=>r.sizeLabel?.zh.endsWith(cups==='1'?'单杯':'双杯'))?.dimensions.split('×').map(Number):undefined
  const fit=compare?(cupSize?[cupSize]:sizes).filter(([a,c,h])=>h>=z&&((a>=x&&c>=y)||(a>=y&&c>=x))).sort((a,c)=>a[0]*a[1]*a[2]-c[0]*c[1]*c[2])[0]:cupSize
  return {b,rows,sizes,fit}
 }).sort((a,b)=>Number(!!b.fit)-Number(!!a.fit)||compareAllProductDemand(a.b,b.b))
 const info=[group===1&&cups?cups+' '+t('cups','杯','vasos'):'',group?groups[group][lang]:'',compare?dims.join(' × ')+' '+unit:'',load.trim()].filter(Boolean).join(' / ')
 return <section className="planner"><div className="container">
 <div className="pl-head"><span>YUANEN　/　0{bag?2:1} — 02</span><a href={href('/materials-guide/',lang)} target="_blank" rel="noopener">{t('Materials & processes','材料与工艺中心','Materiales y procesos')} ↗</a></div>
 <h1>{bag?t('Configure your product','定制你的产品','Configure su producto'):t('Find your packaging','在线产品选型','Elija su embalaje')}</h1>
 {bag?<Suspense fallback={<p>…</p>}><Brief key={bag.slug} {...{lang,bag,info,suggestion}} back={()=>choose()}/></Suspense>:<>
 <div className="pl-tabs">{groups.map((g,i)=><button key={i} aria-pressed={group===i} onClick={()=>{G(i);S('')}}>{g[lang]}</button>)}</div>
 <div className="pl-layout"><aside className="pl-panel">
 <label>{t('Find a product','搜索产品','Buscar producto')}<input type="search" value={search} onChange={e=>S(e.target.value)}/></label>
 {group===1&&<label>{t('Cup count','杯数','Vasos')}<select value={cups} onChange={e=>C(e.target.value)}><option value="">{t('Any','不限','Cualquiera')}</option><option>1</option><option>2</option><option>3+</option></select></label>}
 {active&&<><div className="pl-head"><strong>{t('Packed load','装载外尺寸','Carga embalada')}</strong><select aria-label={t('Unit','单位','Unidad')} value={unit} onChange={e=>{const u=e.target.value as keyof typeof units; D(dims.map(v=>v?String(+(+v*units[unit]/units[u]).toFixed(5)):''));U(u)}}>{Object.keys(units).map(u=><option key={u}>{u}</option>)}</select></div>
 <div className="pl-fields">{[t('Length','长','Largo'),t('Width','宽','Ancho'),t('Height','高','Alto')].map((k,i)=><label key={i}>{k}<input type="number" min="0" step="any" inputMode="decimal" value={dims[i]} onChange={e=>D(dims.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
 <small>{dims.some(Boolean)&&!valid?t('Enter three positive values to compare.','请输入三个正数进行对比。','Introduzca tres valores positivos.'):t('Only published 3D sizes are compared. Allow for seams and clearance before ordering.','仅对比公开的三维规格。下单前还需核对接缝和装载余量。','Solo se comparan medidas 3D publicadas. Confirme costuras y holgura.')}</small></>}
 <label>{t('What are you packing?','装什么、装多少？','¿Qué va a embalar?')}<input value={load} maxLength={120} placeholder={t('e.g. two 500 ml cups','例如两杯 500 ml 饮品','Ej. dos vasos de 500 ml')} onChange={e=>L(e.target.value)}/></label>
 <button className="pl-link" onClick={()=>{D(['','','']);U('cm');G(0);C('');S('');L('')}}>{t('Reset filters','重置筛选','Restablecer')}</button>
 <button className="pl-results" onClick={()=>document.getElementById('pl-list')?.scrollIntoView()}>{t('View results','查看选型结果','Ver resultados')} · {cards.length} ↓</button>
 </aside><div id="pl-list"><p aria-live="polite">{cards.length} {t('products','款产品','productos')} {compare&&db&&<> · {cards.filter(c=>c.fit).length} {t('preliminary size matches','款尺寸初步匹配','coincidencias preliminares')}</>}</p>
 <div className="pl-cards">{cards.map(({b,rows,sizes,fit})=><button key={b.slug} onClick={()=>{R(fit?fit.join('×'):'');choose(b)}}>
 <span className="pl-photo"><ProductMedia bag={b} lang={lang} sizes="(max-width:700px) 45vw, 300px"/></span>
 <strong>{b.name[lang]}</strong>
 <small>{fit?'✓ '+fit.join(' × ')+' cm':compare&&sizes.length?t('Check fit with factory','需核对装载尺寸','Consultar medidas'):rows.length?rows.length+' '+t('listed sizes','种目录规格','tamaños'):t('Confirm size','尺寸待确认','Confirmar medidas')}</small>
 <b>{t('Configure','开始配置','Configurar')} →</b></button>)}</div>
 {!cards.length&&<button className="pl-link" onClick={()=>{G(0);S('')}}>{t('Show all products','查看全部产品','Mostrar todos')}</button>}</div></div></>}
 </div></section>
}
