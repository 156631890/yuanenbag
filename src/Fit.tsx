import {useState} from 'react'
import {tx,type Lang} from './data'
import {extra,type Model} from './mockup'
type V=[number,number,number]
const sizes:Record<Model,V>={
 cup:[120,260,100],tote:[210,260,110],meal:[235,230,160],cake:[252,195,210],
 cart:[250,180,140],lunch:[205,155,142],gold:[238,167,200],coffee:[189,220,180],
 red:[220,172,165],pink:[230,165,127],yellow:[239,188,140],aqua:[199,171,157],
 mint:[242,183,228],wide:[265,175,130],foil:[200,250,12]
}

export type Fit={strap?:string;pack?:number[];w:number;d:number;h:number;loop:number;finish:number;seal:number;edge:number}
// 00051.ai: front width, gusset depth, overall body height, lower panel height (mm).
export const cuts=[[120,100,260,192],[210,110,260,195],[200,105,270,205],[240,150,240,174],[260,170,260,195],[300,200,300,235]]
export const cut=(f:Fit)=>cuts.find(([w,d,h])=>w===f.w&&h===f.h&&d===f.d)
export function initial(m:Model):Fit{
 const [w,h,d]=sizes[m],flat=m==='foil',soft=!extra[m]
 return {w,h,d,loop:flat?0:m==='cart'?35:soft?68:90,finish:flat?2:soft?0:1,seal:flat||soft?2:0,edge:0}
}
export function validFit(f:Fit,m:Model){
 const flat=m==='foil',soft=!extra[m]
 return !!f&&(f.strap===undefined||typeof f.strap==='string'&&/^#[a-f0-9]{6}$/i.test(f.strap))&&(!("pack" in Object(f))||f.pack===undefined||validPack(f.pack))&&[f.w,f.d,f.h,f.loop,f.finish,f.seal,f.edge].every(Number.isInteger)&&[f.w,f.h].every(v=>v>=80&&v<=800)&&(flat?f.d===12&&f.loop===0&&f.finish===2&&f.edge===0:f.d>=40&&f.d<=600&&f.loop>=30&&f.loop<=350&&f.finish>=0&&f.finish<=1&&f.edge>=0&&f.edge<=2)&&(flat?f.seal===2:soft?[1,2].includes(f.seal):[0,1].includes(f.seal))
}
export function validPack(p:number[]){
 return Array.isArray(p)&&p.length===5&&p.every(Number.isInteger)&&[0,1,2].includes(p[0])&&p.slice(1,4).every(x=>x>=10&&x<=790)&&p[4]>=1&&p[4]<=(p[0]===1?2:3)&&(p[0]!==1||p[1]===p[2])
}
export const matched=(m:Model,f:Fit)=>(m==='cup'||m==='tote')?cut(f):undefined
export const panelH=(m:Model,f:Fit)=>extra[m]?f.h:matched(m,f)?.[3]||f.h-Math.min(f.h*.33,65)
export const foldY=(m:Model,f:Fit)=>matched(m,f)?[210,205,210,160,205,245][cuts.indexOf(cut(f)!)]:f.h*.8
export const dims=(f:Fit)=>[f.w,...(f.loop?[f.d]:[]),f.h].join(' × ')+(f.loop?' mm':' + 40 mm')
export const describe=(f:Fit)=>'3D '+(f.loop?'W×D×H ':'W×H + flap ')+dims(f)+(f.loop?' · handle rise '+f.loop+' mm'+(f.strap?' · strap '+f.strap:'')+' · trim '+['standard','black','ivory'][f.edge]:'')+' · '+['nonwoven','laminated','foil'][f.finish]+' · '+['zip','hook & loop','adhesive'][f.seal]+' · concept'+(f.pack?'\nLoad · '+['Box','Cup','Cake box'][f.pack[0]]+' × '+f.pack[4]+' · '+f.pack.slice(1,4).join(' × ')+' mm each':'')
export default function FitControls({model:m,lang,f,set,open,toggle}:{model:Model;lang:Lang;f:Fit;set:(f:Fit,key?:string)=>void;open:boolean;toggle:()=>void}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang],soft=!extra[m],flat=m==='foil',stock=m==='cup'||m==='tote'
 const [cm,C]=useState(false),unit=cm?'cm':'mm',factor=cm?10:1
 const [typing,T]=useState<{key:string;value:string}>()
 const keys:('w'|'d'|'h')[]=flat?['w','h']:['w','d','h']
 const panel=stock&&cut(f)
 const options=(key:'finish'|'seal'|'edge',label:string,values:string[])=><label>{label}<select value={f[key]} onChange={e=>set({...f,[key]:+e.target.value})}>{values.map((v,i)=>v&&<option key={i} value={i}>{v}</option>)}</select></label>
 return <section className="fit">
 <div><b>{t('Body size','袋身尺寸','Medidas')}</b><button onClick={()=>C(!cm)}>{unit} ⇄</button></div>
 {stock&&<select aria-label={t('Dielines','刀版规格','Troqueles')} value={panel?cuts.indexOf(panel):-1} onChange={e=>{const [w,d,h]=cuts[+e.target.value];set({...f,w,d,h})}}>
 <option value={-1} disabled>{t('Custom','自定义','Personalizado')}</option>
 {cuts.map(([w,d,h],i)=><option key={i} value={i}>{t('Dieline','刀版','Troquel')} · {dims({...f,w,d,h})}{i===2?' *':''}</option>)}</select>}
 {flat&&<small>{t('Body only · add 40 mm for the adhesive flap','袋身尺寸，另加 40 mm 自粘封舌','Cuerpo + solapa adhesiva de 40 mm')}</small>}
 <div className="fit-grid">{keys.map(key=>{
 const value=typing?.key===key?typing.value:String(f[key]/factor),min=key==='d'?40:80,max=key==='d'?600:800
 return <label key={key}>{({w:t('Width','正面宽','Ancho'),d:t('Depth','侧深','Fondo'),h:t('Height','袋身高','Alto')})[key]}<input type="number" inputMode="decimal" min={min/factor} max={max/factor} step={1/factor} value={value} onFocus={e=>e.target.select()} onChange={e=>{
 const value=e.target.value,next={...f,[key]:Math.round(+value*factor)}
 T({key,value});if(validFit(next,m))set(next,key)
 }} onBlur={()=>T(undefined)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>
 })}</div>
 <small>{typing?t('Preview limits','预览范围','Límites')+' '+(typing.key==='d'?40/factor+'–'+600/factor:80/factor+'–'+800/factor)+' '+unit:panel?t('Lower panel','下部面板','Panel inferior')+' '+f.w+' × '+panel[3]+' mm'+(panel===cuts[2]?t(' * Alternate cut',' * 另版',' * Variante'):''):t('Illustrative dimensions','模拟尺寸','Medidas orientativas')} · {t('Confirm fit and print area with a sample','尺寸与印刷范围以打样为准','Confirmar medidas e impresión con muestra')}</small>
 {!flat&&<>
 <div className="strap"><b>{t('Handles','提手颜色','Asas')}</b>
 {['','#f4f1e7','#242633','#916644'].map((c,i)=><button key={c} aria-pressed={(f.strap||'')===c} aria-label={[t('Standard','默认','Normal'),t('Ivory','米白','Marfil'),t('Black','黑色','Negro'),t('Tan','棕色','Marrón')][i]} onClick={()=>set({...f,strap:c||undefined})} style={{background:c||'linear-gradient(45deg,#dae4ec 45%,#b65b43 46% 54%,white 55%)'}}/>)}
 <input aria-label={t('Handle colour','自选提手色','Color de asas')} type="color" value={f.strap||'#153b50'} onChange={e=>set({...f,strap:e.target.value},'strap')}/></div>
 <div><label htmlFor="loop">{t('Handle rise','提手净高','Altura del asa')}</label><b>{f.loop/factor} {unit}</b></div>
 <input id="loop" type="range" min="30" max="350" value={f.loop} onChange={e=>set({...f,loop:+e.target.value},'loop')}/>
 <div className="fit-grid">
 {options('finish',t('Surface','表面','Exterior'),[t('Nonwoven','无纺布','No tejido'),t('Laminated','覆膜','Laminado')])}
 {options('seal',t('Closure','封口','Cierre'),[soft?'':t('Zip','拉链','Cremallera'),t('Hook & loop','魔术贴','Velcro'),soft?t('Adhesive','自粘','Adhesivo'):''])}
 {options('edge',t('Trim','包边','Borde'),[t('Standard','默认','Normal'),t('Black','黑色','Negro'),t('Ivory','米白','Marfil')])}
 </div></>}
 <div>{!flat&&<button aria-pressed={open} onClick={toggle}>{open?t('Close bag','合上袋口','Cerrar'):t('View lining','查看内衬','Ver interior')}</button>}
 <button onClick={()=>set(initial(m))}>{t('Reset size & finish','重置尺寸和工艺','Restablecer')}</button></div>
 </section>
}
