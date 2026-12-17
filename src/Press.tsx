import {useState} from 'react'
import {tx,type Lang} from './data'
import {extra,type Mark} from './mockup'
import {zone,type Scene} from './Pattern'
import {bounds,place,scaled,mm} from './placement'

function Measure({name,value,min,max,set}:{name:string;value:number;min:number;max:number;set:(n:number)=>void}){
 const [raw,typing]=useState<string>()
 const invalid=raw!==undefined&&(raw===''||+raw<min-.05||+raw>max+.05)
 return <label>{name}<input type="number" inputMode="decimal" step=".1" min={mm(min)} max={mm(max)} value={raw??mm(value)} aria-invalid={invalid}
 onFocus={e=>e.target.select()} onChange={e=>{
  const v=e.target.value
  typing(v)
  if(v!==''&&+v>=min-.05&&+v<=max+.05)set(+v)
 }} onBlur={()=>typing(undefined)} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/>
 {invalid&&<small>{mm(min)} – {mm(max)}</small>}</label>
}
export function legend(s:Scene,i:number,j:number){
 const m=s.faces[i][j],r=bounds(m,s.art[i][j],zone(s.model,s.fit,i))
 return m.tile?'repeat':mm(r.width)+'×'+mm(r.height)+' mm · L '+mm(r.x)+' T '+mm(r.y)+' mm'
}
export default function Press({s,index,patch,replace,image}:{s:Scene;index:number;patch:(v:Partial<Mark>)=>void;replace:(v:Mark[])=>void;image?:HTMLImageElement}){
 const t=(...v:Parameters<typeof tx>)=>tx(...v)[s.lang as Lang]
 const i=s.face,b=zone(s.model,s.fit,i),group=s.faces[i],m=group[index],r=bounds(m,s.art[i][index],b)
 const width=i===2?s.fit.d:s.fit.w
 const fold=i===2&&!extra[s.model]&&r.x<width/2&&r.x+r.w>width/2
 const dpi=image&&m.art.startsWith('logo-')?Math.floor(25.4*Math.min(image.naturalWidth/r.width,image.naturalHeight/r.height)):0
 const boxes=group.map((l,j)=>bounds(l,s.art[i][j],b))
 const ready=group.length===3&&group.every(l=>!l.tile&&(l.art||l.word))
 function space(vertical:boolean){
  const key=vertical?'h':'w',axis=vertical?'y':'x'
  const gap=(b[key]-boxes.reduce((sum,z)=>sum+z[key],0))/2
  const list=boxes.map((_,j)=>j).sort((a,c)=>boxes[a][axis]-boxes[c][axis])
  let start=b[axis]
  const copy=group.slice()
  for(const j of list){
   const v=boxes[j];copy[j]={...group[j],...place(b,v,vertical?v.x:start,vertical?start:v.y)}
   start+=gap+v[key]
  }
  replace(copy)
 }
 const anchor=(x:number,y:number)=>patch(place(b,r,x,y))
 const cmds=[['⇤',t('Left','靠左','Izquierda'),{x:0}],['↔',t('Centre horizontally','水平居中','Centrar X'),{x:50}],['⇥',t('Right','靠右','Derecha'),{x:100}],['⤒',t('Top','顶对齐','Arriba'),{y:0}],['↕',t('Centre vertically','垂直居中','Centrar Y'),{y:50}],['⤓',t('Bottom','底对齐','Abajo'),{y:100}]] as const
 return <section className="press">
 <div className="ds-top"><b>{t('Artwork size','图案尺寸','Medidas del diseño')}</b><output>mm · {m.angle}°</output></div>
 <div className="press-pair">
 <Measure name={t('Width','宽度','Ancho')} value={r.width} min={r.max*.1} max={r.max} set={v=>patch({scale:scaled(v/r.max*100)})}/>
 <Measure name={t('Height','高度','Alto')} value={r.height} min={r.max*.1/r.ratio} max={r.max/r.ratio} set={v=>patch({scale:scaled(v*r.ratio/r.max*100)})}/>
 </div>
 <small>{t('Proportions locked. Offsets use the rotated frame.','宽高等比联动，边距按旋转后的外框计算。','Proporción fija. Márgenes desde el marco girado.')}</small>
 <div className="press-pair">
 <Measure name={t('From left','距左边','Izquierda')} value={r.x} min={b.x} max={b.x+b.w-r.w} set={v=>anchor(v,r.y)}/>
 <Measure name={t('From right','距右边','Derecha')} value={width-r.w-r.x} min={width-b.x-b.w} max={width-b.x-r.w} set={v=>anchor(width-v-r.w,r.y)}/>
 <Measure name={t('From opening','距袋口','Desde boca')} value={r.y} min={b.y} max={b.y+b.h-r.h} set={v=>anchor(r.x,v)}/>
 <Measure name={t('From base','距袋底','Desde base')} value={s.fit.h-r.h-r.y} min={s.fit.h-b.y-b.h} max={s.fit.h-b.y-r.h} set={v=>anchor(r.x,s.fit.h-v-r.h)}/>
 </div>
 <div className="press-align">{cmds.map(([a,label,v])=><button key={a} title={label} aria-label={label} onClick={()=>patch(v)}>{a}</button>)}</div>
 {ready&&<div className="ds-faces">{['w','h'].map((k,j)=><button key={k} disabled={boxes.reduce((sum,z)=>sum+(j?z.h:z.w),0)>(j?b.h:b.w)} onClick={()=>space(!!j)}>{j?t('Space vertically','垂直等距','Espaciar Y'):t('Space horizontally','水平等距','Espaciar X')}</button>)}</div>}
 {dpi>0&&<small className={dpi<150?'risk':''}>{t('Source resolution','原图有效分辨率','Resolución original')} · {dpi} PPI {dpi<150?t(' · Check detail before printing',' · 建议换用高清原图',' · Verifique el detalle'):''}</small>}
 {fold&&<small className="risk">{t('Artwork crosses the side fold','图案跨过侧褶中心线','El diseño cruza el pliegue')}</small>}
 </section>
}
