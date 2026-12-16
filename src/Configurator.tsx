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
 const [list,select]=useState<Bag[]>([]),[open,show]=useState(false)
 const [cups,C]=useState(''),[ml,volume]=useState('')
 const [suggestion,R]=useState('')
 const [db,setDB]=useState<DB>(),[group,G]=useState(0),[dims,D]=useState(['','','']),[unit,U]=useState<keyof typeof units>('cm'),[load,L]=useState(''),[search,S]=useState(''),[bag,B]=useState<Bag>()
 useEffect(()=>{
  import('./commercial-data').then(setDB).catch(()=>{})
  const slug=new URLSearchParams(location.search).get('bag')
  if(slug==='self-seal-non-woven-delivery-bags'&&new URLSearchParams(location.search).get('view')==='cup')R('12×10×26')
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
  const fit=group===1&&cups==='3+'&&b.slug.includes('non-woven-delivery')?undefined:compare?(cupSize?[cupSize]:sizes).filter(([a,c,h])=>h>=z&&((a>=x&&c>=y)||(a>=y&&c>=x))).sort((a,c)=>a[0]*a[1]*a[2]-c[0]*c[1]*c[2])[0]:cupSize
  return {b,rows,sizes,fit}
 }).sort((a,b)=>Number(!!b.fit)-Number(!!a.fit)||compareAllProductDemand(a.b,b.b))
 function toggle(b:Bag){
  select(list.includes(b)?list.filter(item=>item!==b):list.length<4?[...list,b]:list)
 }
 const info=[group===1&&ml&&Number(ml)>0?ml+' ml':'' ,group===1&&cups?cups+' '+t('cups','杯','vasos'):'',group?groups[group][lang]:'',compare?dims.join(' × ')+' '+unit:'',load.trim()].filter(Boolean).join(' / ')
 return <section className="planner"><div className="container">
 <div className="pl-head"><span>YUANEN　/　0{bag?2:1} — 02</span><a href={href('/materials-guide/',lang)} target="_blank" rel="noopener">{t('Materials & processes','材料与工艺中心','Materiales y procesos')} ↗</a></div>
 <h1>{bag?t('Configure your product','定制你的产品','Configure su producto'):t('Find your packaging','在线产品选型','Elija su embalaje')}</h1>
 {bag?<Suspense fallback={<p>…</p>}><Brief key={bag.slug} {...{lang,bag,info,suggestion}} back={()=>choose()}/></Suspense>:<>
 <div className="ds-start"><div><strong>{t('Try your logo on a bag','用你的 Logo 设计一款袋子','Pruebe su logotipo')}</strong><small>{t('Colour, artwork and a downloadable mockup','换色、排版、下载三面效果图','Color, diseño y boceto descargable')}</small></div>
 <div className="pl-tabs">{['milk-tea','delivery','cake','food-service','bakery'].map((id,i)=><button key={id} onClick={()=>{G(0);D(['','','']);L('');R('');choose(bags.find(b=>b.slug==='self-seal-non-woven-'+id+'-bags'))}}>{[t('Tea & coffee','奶茶 / 咖啡','Té y café'),t('Tote','手提袋','Bolsa'),t('Cake','蛋糕','Pastel'),t('Meals','餐食','Comidas'),t('Bakery','烘焙','Panadería')][i]} ↗</button>)}</div></div>
 <details className="more-templates"><summary>{t('More design templates · coolers, foil and shopping bags','更多定制模板 · 拉链包、铝箔袋、购物袋','Más diseños · neveras, aluminio y compras')}</summary>
 <div className="pl-tabs">{bags.filter(b=>['self-adhesive-foil-bags','insulated-shopping-trolley-bags','compact-insulated-lunch-bags','gold-trim-insulated-cake-bags','square-zipper-cake-cooler','wide-base-meal-cooler','coffee-insulated-cooler-bags','red-insulated-cooler-bags','pink-insulated-cooler-bags','yellow-insulated-cooler-bags','lake-blue-insulated-cooler-bags'].includes(b.slug)).map(b=><button key={b.slug} onClick={()=>{G(0);R('');D(['','','']);L('');choose(b)}}>{b.short[lang]} ↗</button>)}</div></details>
 <div className="pl-tabs">{groups.map((g,i)=><button key={i} aria-pressed={group===i} onClick={()=>{G(i);S('')}}>{g[lang]}</button>)}</div>
 <div className="pl-layout"><aside className="pl-panel">
 <label>{t('Find a product','搜索产品','Buscar producto')}<input type="search" value={search} onChange={e=>S(e.target.value)}/></label>
 {group===1&&<label>{t('Cup count','杯数','Vasos')}<select value={cups} onChange={e=>C(e.target.value)}><option value="">{t('Any','不限','Cualquiera')}</option><option>1</option><option>2</option><option>3+</option></select></label>}
 {group===1&&<label>{t('Volume per cup (ml)','单杯容量 (ml)','Volumen por vaso (ml)')}<input type="number" inputMode="numeric" min="1" value={ml} onChange={e=>volume(e.target.value)}/><small>{t('For two cups measure the loaded tray including lids. Volume alone cannot confirm fit.','双杯请测量含杯盖和杯托的整体尺寸，容量不能单独确定袋型。','Mida la bandeja con tapas. El volumen solo no determina el tamaño.')}</small></label>}
 {active&&<><div className="pl-head"><strong>{t('Packed load','装载外尺寸','Carga embalada')}</strong><select aria-label={t('Unit','单位','Unidad')} value={unit} onChange={e=>{const u=e.target.value as keyof typeof units; D(dims.map(v=>v?String(+(+v*units[unit]/units[u]).toFixed(5)):''));U(u)}}>{Object.keys(units).map(u=><option key={u}>{u}</option>)}</select></div>
 <div className="pl-fields">{[t('Length','长','Largo'),t('Width','宽','Ancho'),t('Height','高','Alto')].map((k,i)=><label key={i}>{k}<input type="number" min="0" step="any" inputMode="decimal" value={dims[i]} onChange={e=>D(dims.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
 <small>{dims.some(Boolean)&&!valid?t('Enter three positive values to compare.','请输入三个正数进行对比。','Introduzca tres valores positivos.'):t('Only published 3D sizes are compared. Allow for seams and clearance before ordering.','仅对比公开的三维规格。下单前还需核对接缝和装载余量。','Solo se comparan medidas 3D publicadas. Confirme costuras y holgura.')}</small></>}
 <label>{t('What are you packing?','装什么、装多少？','¿Qué va a embalar?')}<input value={load} maxLength={120} placeholder={t('e.g. two 500 ml cups','例如两杯 500 ml 饮品','Ej. dos vasos de 500 ml')} onChange={e=>L(e.target.value)}/></label>
 <button className="pl-link" onClick={()=>{D(['','','']);U('cm');G(0);C('');volume('');S('');L('')}}>{t('Reset filters','重置筛选','Restablecer')}</button>
 <button className="pl-results" onClick={()=>document.getElementById('pl-list')?.scrollIntoView()}>{t('View results','查看选型结果','Ver resultados')} · {cards.length} ↓</button>
 </aside><div id="pl-list"><p aria-live="polite">{cards.length} {t('products','款产品','productos')} {compare&&db&&<> · {cards.filter(c=>c.fit).length} {t('preliminary size matches','款尺寸初步匹配','coincidencias preliminares')}</>}</p>
 {list.length>0&&<div className="pick-bar"><b>{t('Compare','产品对比','Comparar')} · {list.length}/4</b>
 <button disabled={list.length<2} onClick={()=>show(!open)}>{open?t('Hide','收起','Ocultar'):t('Compare 2–4','对比 2–4 款','Comparar 2–4')}</button>
 <button onClick={()=>{select([]);show(false)}}>{t('Clear','清空','Borrar')}</button></div>}
 {open&&list.length>=2&&<div className="pick-table" tabIndex={0}><table><thead><tr><th>{t('Product','产品','Producto')}</th>{list.map(b=><th key={b.slug}><button onClick={()=>{R('');choose(b)}}>{b.short[lang]} ↗</button></th>)}</tr></thead><tbody>
 {[t('Use','用途','Uso'),t('Material','材料','Material'),t('Sizes · cm','规格 · cm','Medidas · cm'),t('Minimum','起订量','Mínimo'),t('Samples','样品','Muestras'),t('Lead time','交期','Plazo'),t('Check','确认要点','Verificar')].map((label,i)=><tr key={label}><th>{label}</th>{list.map(b=>{
 const p=db?.commercialProfile(b.slug)
 const val=[b.use[lang],b.material[lang],p&&db?db.stockFor(p).map(r=>r.dimensions+(r.capacity?' ('+r.capacity+')':'')).join(' / '):'',p?.moq[lang],p?.sample[lang],p?.lead[lang],b.considerations?.[0]?.[lang]][i]
 return <td key={b.slug}>{val||t('Confirm with factory','向工厂确认','Consultar con fábrica')}</td>
 })}</tr>)}</tbody></table></div>}
 <div className="pl-cards">{cards.map(({b,rows,sizes,fit})=><div className="pick-item" key={b.slug}><button onClick={()=>{R(fit?fit.join('×'):'');choose(b)}}>
 <span className="pl-photo"><ProductMedia bag={b} lang={lang} sizes="(max-width:700px) 45vw, 300px"/></span>
 <strong>{b.name[lang]}</strong>
 <small>{fit?'✓ '+fit.join(' × ')+' cm · '+(cups&&group===1?t('Cup format','杯型匹配','Formato de vaso'):t('Load dimensions','装载尺寸','Medidas')):compare&&sizes.length?t('Check fit with factory','需核对装载尺寸','Consultar medidas'):rows.length?rows.length+' '+t('listed sizes','种目录规格','tamaños'):t('Confirm size','尺寸待确认','Confirmar medidas')}</small>
 <b>{t('Configure','开始配置','Configurar')} →</b></button>
 <label><input type="checkbox" checked={list.includes(b)} disabled={!list.includes(b)&&list.length>=4} onChange={()=>toggle(b)}/>{t('Compare','加入对比','Comparar')}</label></div>)}</div>
 {!cards.length&&<button className="pl-link" onClick={()=>{G(0);S('')}}>{t('Show all products','查看全部产品','Mostrar todos')}</button>}</div></div></>}
 </div></section>
}
