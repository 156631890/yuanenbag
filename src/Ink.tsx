import {tx,type Lang} from './data'
import type {Layout} from './designFiles'
import type {Mark} from './mockup'
export const methods=['Factory review','Spot colour','CMYK','CMYK + spot']
export function Ink({lang,face,state,active,edit,patch,select}:{lang:Lang;face:number;state:Layout;active:number;edit:(s:Layout,k?:string)=>void;patch:(p:Partial<Mark>)=>void;select:(i:number,j?:number)=>void}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const group=state.faces[face],m=group[active],other=1-face
 const names=[t('Front','正面','Frente'),t('Back','背面','Dorso'),t('Side','侧面','Lateral')]
 const refs=Array.from(new Set(state.faces.flat().map(v=>v.spot?.trim()).filter(Boolean)))
 function link(){
  if(state.sync){edit({...state,sync:false});return}
  if(state.faces[other].some(v=>v.art||v.word)&&!window.confirm(t('Replace the other side with this design and link both sides?','用当前面的设计替换另一面并保持同步？','¿Sustituir el otro lado y vincular ambas caras?')))return
  edit({...state,sync:true,faces:state.faces.map((v,i)=>i===other?group.map(item=>({...item})):v)})
 }
 function copy(i:number){
  const dest=state.faces[i].filter(v=>v.art||v.word)
  if(dest.length>=3)return
  const next=[...dest,{...m,x:50,y:50}]
  edit({...state,faces:state.faces.map((v,j)=>j===i||state.sync&&i<2&&j<2?next.map(a=>({...a})):v)})
  select(i,dest.length)
 }
 const types=[t('Factory review','由工厂评估','Consultar fábrica'),t('Spot colour','专色','Tinta plana'),'CMYK',t('CMYK + spot','CMYK + 专色','CMYK + tinta plana')]
 return <section className="ink-plan">
 <div className="ds-top"><b>{t('Print specification','印刷参数','Impresión')}</b><span>{names[face]} / {active+1}</span></div>
 <label>{t('Colour process request','整单印刷意向','Proceso solicitado')}<select value={state.method||0} onChange={e=>edit({...state,method:+e.target.value})}>{types.map((v,i)=><option key={v} value={i}>{v}</option>)}</select></label>
 <label>{t('Layer colour reference','本层品牌色号','Referencia de la capa')}<input type="text" value={m.spot||''} placeholder="PANTONE 186 C" maxLength={28} list="studio-inks" onChange={e=>patch({spot:e.target.value.toUpperCase().replace(/[^A-Z0-9. -]/g,'')})}/></label>
 <datalist id="studio-inks">{refs.map(v=><option key={v} value={v}/>)}</datalist>
 <small>{t('Reference only. Screen colour is set separately. Confirm colour and process by proof.','色号单独记录，屏幕颜色需另选。实际工艺和颜色须打样确认。','Referencia independiente del color en pantalla. Confirmar con muestra.')}</small>
 <div className="ds-faces">
 {face<2&&<button aria-pressed={!!state.sync} onClick={link}>{state.sync?'✓ ':''}{t('Link front & back','正背面同步','Vincular caras')}</button>}
 <button aria-pressed={!!m.mirror} onClick={()=>patch({mirror:!m.mirror})}>{t('Mirror layer','水平镜像','Reflejar capa')}</button>
 </div>
 {m.mirror&&m.word&&<small role="status">{t('Text will appear reversed','文字将反向显示','El texto se verá invertido')}</small>}
 <div className="ds-faces">{names.map((v,i)=>i===face||state.sync&&face<2&&i<2||i===2&&!state.fit?.loop?null:<button key={i} disabled={state.faces[i].filter(l=>l.art||l.word).length>=3} onClick={()=>copy(i)}>{t('Copy to','复制到','Copiar a')} {v} ↗</button>)}</div>
 </section>
}
