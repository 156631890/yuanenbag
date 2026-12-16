import {useState} from 'react'
import {tx,type Lang} from './data'
import {cuts,dims,panelH,validFit,validPack,type Fit} from './Fit'
import {extra,type Model} from './mockup'

// Planning allowance only. The usable height stops below the shoulder on self-seal bags.
function needs([kind,w,d,h,n]:number[]){
 return [w*(kind===1?n:1)+10,d+10,h*(kind===1?1:n)+15]
}
export function fits(m:Model,f:Fit,p:number[]){
 const [w,d,h]=needs(p)
 return w<=f.w&&d<=f.d&&h<=panelH(m,f)
}
function recommend(m:Model,f:Fit,p:number[]){
 if(!validPack(p))return
 const known=m==='cup'||m==='tote'
 const match=known&&cuts.map(([w,d,h])=>({...f,w,d,h,pack:p})).filter(v=>fits(m,v,p)).sort((a,b)=>a.w*a.d*a.h-b.w*b.d*b.h)[0]
 if(match)return match
 const [w,d,h]=needs(p)
 const custom={...f,w:Math.max(80,w),d:Math.max(40,d),h:Math.max(80,h+(extra[m]?0:65)),pack:p}
 while(custom.h<=800&&!fits(m,custom,p))custom.h++
 if(validFit(custom,m))return custom
}
export default function Packing({m,f,lang,apply}:{m:Model;f:Fit;lang:Lang;apply:(v:Fit)=>void}){
 const t=(...v:Parameters<typeof tx>)=>tx(...v)[lang]
 const presets=[[0,200,125,55,2],[1,90,90,165,2],[2,230,230,140,1]]
 const [p,P]=useState(f.pack||presets[m==='cup'||m==='tote'?1:m==='cake'||m==='mint'?2:0])
 const next=recommend(m,f,p),cup=p[0]===1
 const names=[t('Meal box','餐盒','Recipiente'),t('Cup','饮料杯','Vaso'),t('Cake box','蛋糕盒','Caja de pastel')]
 const range=[cup?t('Diameter','杯盖外径','Diámetro'):t('Width','宽','Ancho'),t('Depth','深','Fondo'),t('Height','高','Alto')]
 const depth=panelH(m,f),span=Math.max(f.w,p[1]*(cup?p[4]:1),depth,p[3]*(cup?1:p[4]))
 return <details className="packing">
 <summary>{t('Find a size by contents','按装载物推荐尺寸','Calcular según el contenido')}</summary>
 <div className="fit">
 <div className="fit-grid"><label>{t('Contents','装载物','Contenido')}<select value={p[0]} onChange={e=>P(presets[+e.target.value])}>{names.map((v,i)=><option value={i} key={v}>{v}</option>)}</select></label>
 <label>{cup?t('Side by side','并排杯数','En fila'):t('Stacked','叠放层数','En pila')}<select value={p[4]} onChange={e=>P([...p.slice(0,4),+e.target.value])}>{(cup?[1,2]:[1,2,3]).map(n=><option key={n}>{n}</option>)}</select></label></div>
 <small>{t('Outside dimensions per item, including lid (mm)','单件实际外尺寸，含盖（mm）','Medidas exteriores por unidad con tapa (mm)')}</small>
 <div className="fit-grid">{(cup?[1,3]:[1,2,3]).map(i=><label key={i}>{range[i-1]}<input type="number" min="10" max="790" value={p[i]||''} onChange={e=>P(p.map((v,j)=>i===j||cup&&i===1&&j===2?+e.target.value:v))}/></label>)}</div>
 <small>{t('Estimate adds 10 mm to width and depth and 15 mm above contents. Check with a sample.','宽、深各预留 10 mm，顶部预留 15 mm。仅供估算，需实物试装。','Estimación con 10 mm de margen en ancho y fondo y 15 mm arriba. Validar con muestra.')}</small>
 {validPack(p)&&<>
 <small>{t('Current bag · front section','当前袋型 · 正面剖面示意','Bolsa actual · sección frontal')}</small>
 <svg viewBox={[-span*.55,-span*1.05,span*1.1,span*1.1].join(' ')} width="100%" height="136" aria-hidden="true">
 <rect x={-f.w/2} y={-depth} width={f.w} height={depth} stroke="#315870" strokeWidth={span*.012} fill="#fff"/>
 {Array.from({length:p[4]},(_,i)=><rect key={i} x={cup?p[1]*(i-p[4]/2):-p[1]/2} y={-p[3]*(cup?1:i+1)} width={p[1]} height={p[3]} rx={span*.025} fill={fits(m,f,p)?'#2a8789':'#b85935'} fillOpacity=".7" stroke="white" strokeWidth={span*.008}/>)}
 </svg>
 <small>{fits(m,f,p)?t('Estimated clearance available','预计预留充足','Margen estimado suficiente'):t('Current size needs more room','当前尺寸预留不足','Falta espacio')}</small></>}
 {next?<button onClick={()=>apply(next)}>{t('Try this size','试装推荐尺寸','Probar medida')} · {dims(next)}</button>:<small role="alert">{t('Check dimensions or ask for a custom size','请检查尺寸或联系工厂定制','Revise las medidas o consulte a fábrica')}</small>}
 {f.pack&&<button onClick={()=>apply({...f,pack:undefined})}>{t('Remove contents','移除装载物','Quitar contenido')}</button>}
 </div></details>
}
