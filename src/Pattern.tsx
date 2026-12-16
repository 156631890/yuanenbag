import {useEffect,useRef} from 'react'
import {tx,type Lang} from './data'
import {draw,surface,extra,type Model,type Mark} from './mockup'
import {dims,matched,panelH,foldY,type Fit} from './Fit'
import patterns from './patterns.json'

// Front, back, right gusset. The opposite gusset is deliberately unprinted.
export type Scene={model:Model;fit:Fit;faces:Mark[][];art:(HTMLCanvasElement|undefined)[][];lang:Lang;color:string;face:number}
export function zone(m:Model,f:Fit,i:number){
 const w=i<2?f.w:f.d,h=panelH(m,f),pad=m==='cart'&&i<2?.34:.11
 const available=i>=2&&!extra[m]?Math.max(1,foldY(m,f)-f.h+h):h
 const k=Math.min(1-2*pad,.72*available/h)
 return {x:w*(1-k)/2,y:f.h-h+available*.54-h*k/2,w:w*k,h:h*k}
}
export function printFace(s:Scene,i:number){
 const {w,h}=zone(s.model,s.fit,i),box=[0,0,300*Math.min(1,w/h),300*Math.min(1,h/w)]
 const canvas=surface()
 draw(canvas,{c:surface(),box},s.faces[i],s.art[i])
 return {canvas,sw:box[2]*3,sh:box[3]*3}
}
export function plan(s:Scene){
 const {model:m,fit:f}=s,{w,d,h}=f,flat=m==='foil',stock=matched(m,f)
 const span=2*(w+(flat?0:d)),top=flat?40:stock?Math.max(40,f.loop*1.04):0,bottom=flat?0:stock&&w===200?110:d
 const scale=Math.min(1560/span,840/(h+top+bottom))
 const X=(1754-span*scale)/2,Y=609+(top-bottom-h)*scale/2
 const regions=[0,w+(flat?0:d),w,2*w+d].slice(0,flat?2:4).map((x,i)=>({x:X+x*scale,y:Y,w:(i<2?w:d)*scale,h:h*scale}))
 return {X,Y,scale,regions,top,bottom,span,stock}
}
export function sheet(s:Scene,selected=-1){
 const {model:m,fit:f,lang,color}=s,t=(...v:Parameters<typeof tx>)=>tx(...v)[lang]
 const {w,d,h}=f,{X,Y,scale:k,regions,top,bottom,stock}=plan(s)
 const c=surface(1754,1240),g=c.getContext('2d')!
 g.fillStyle='#ffffff';g.fillRect(0,0,c.width,c.height)
 function text(value:string,x:number,y:number,size:number,max=1600){
  g.fillStyle='#123d55';g.font='bold '+size+'px Arial';g.fillText(value,x,y,max)
 }
 text(stock?t('Dieline reference','刀版参考','Troquel de referencia'):t('Panel layout','分面示意','Esquema de caras'),64,80,48,680)
 text(dims(f),890,80,49,810)
 const labels=[t('Front','正面','Frente'),t('Back','背面','Dorso'),t('Side','侧面','Lateral'),t('Blank','留白','Sin arte')]
 regions.forEach(({x,y,w:width,h:height},i)=>{
  g.fillStyle=color||'#b6d4de';g.globalAlpha=selected===i?.24:.1;g.fillRect(x,y,width,height);g.globalAlpha=1
  g.strokeStyle='#19384f';g.lineWidth=2;g.strokeRect(x,y,width,height)
  g.textAlign='center';text(labels[i]+' · '+(i<2?w:d),x+width/2,Y-top*k-16,34,width*.92);g.textAlign='left'
  if(i===3)return
  const a=zone(m,f,i),{canvas,sw,sh}=printFace(s,i)
  g.fillStyle=color||'#d4e3e6';g.fillRect(x+a.x*k,y+a.y*k,a.w*k,a.h*k)
  g.drawImage(canvas,0,0,sw,sh,x+a.x*k,y+a.y*k,a.w*k,a.h*k)
  g.strokeStyle='#c34423';g.lineWidth=3;g.setLineDash([10,6]);g.strokeRect(x+a.x*k,y+a.y*k,a.w*k,a.h*k);g.setLineDash([])
 })
 g.save();g.translate(X,Y);g.scale(k,k)
 function rule(fold:number,x:number,y:number,r:number,b:number){
  g.beginPath();g.moveTo(x,y);g.lineTo(r,b);g.strokeStyle=fold?'#007fb0':'#18354d';g.lineWidth=(fold?3:2)/k
  g.setLineDash(fold?[10/k,5/k]:[]);g.stroke()
 }
 if(stock){
  // Extracted line segments in mm from the PDF layer of 00051.ai.
  for(const [type,x,y,r,b] of (patterns as Record<number,number[][]>)[w]){
   const adjust=(v:number)=>v<0&&Math.abs(v+35)>1?v*f.loop/85:v
   rule(type,x,adjust(y),r,adjust(b))
  }
 }else if(m==='foil'){
  g.strokeRect(0,-40,w,40);rule(1,0,0,w,0)
 }else{
  g.strokeRect(0,h,w,d)
  if(!extra[m])for(const l of [w,2*w+d]){
   const y=foldY(m,f)
   rule(1,l+d/2,0,l+d/2,y);rule(1,l,h,l+d/2,y);rule(1,l+d,h,l+d/2,y)
  }
 }
 g.restore()
 if(selected>=0&&regions[selected]){
  const r=regions[selected];g.lineWidth=6;g.strokeStyle='#007798';g.strokeRect(r.x,r.y,r.w,r.h)
 }
 g.textAlign='center'
 text('↕ '+h+' mm'+(bottom?'     ·     '+t('Base','底片','Base')+' '+w+' × '+bottom+' mm':''),877,Y+(h+bottom)*k+47,32)
 text(t('Blue · folds     /     Orange · artwork guide     /     Sample approval required','蓝线 · 折线        橙框 · 图案参考区        尺寸及印刷范围需打样确认','Azul · pliegues     /     Naranja · guía gráfica     /     Confirmar con muestra'),877,1140,34)
 text('YUANEN    /    '+m.toUpperCase()+'    ·    '+t('Preview only • do not cut','排版示意 · 不可直接用于裁切','Solo referencia • no cortar'),877,1204,30)
 return c
}
export default function Pattern({scene:s,select,move,mini=false,focus=false}:{focus?:boolean;scene:Scene;select:(i:number)=>void;move:(x:number,y:number)=>void;mini?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 const drag=useRef<number|undefined>(undefined)
 const area=plan(s).regions[s.face]
 const ratio=1754/1240
 const width=focus&&area?Math.max(area.w,area.h*ratio)*1.1:1754
 const left=focus&&area?area.x+(area.w-width)/2:0,top=focus&&area?area.y+(area.h-width/ratio)/2:0
 useEffect(()=>{
  const g=ref.current?.getContext('2d')
  if(g){
   const page=sheet(s,s.face)
   g.fillStyle='white';g.fillRect(0,0,1754,1240)
   if(focus&&area){
    g.save();g.beginPath();g.rect((area.x-left)*1754/width-3,(area.y-top)*1754/width-3,area.w*1754/width+6,area.h*1754/width+6);g.clip()
    g.drawImage(page,left,top,width,width/ratio,0,0,1754,1240);g.restore()
   }else g.drawImage(page,0,0)
  }
 },[s.fit,s.faces,s.face,s.color,s.art,s.lang,s.model,focus])
 function at(e:React.PointerEvent<HTMLCanvasElement>){
  const r=e.currentTarget.getBoundingClientRect()
  return [left+(e.clientX-r.left)*width/r.width,top+(e.clientY-r.top)*width/ratio/r.height]
 }
 return <canvas className={mini?'net mini':'net'} width={1754} height={1240} ref={ref} aria-label="2D" onPointerDown={e=>{
  const [x,y]=at(e),i=plan(s).regions.findIndex(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)
  if(i<0||i>2)return
  if(i!==s.face||mini){select(i);return}
  drag.current=i;e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{
  if(!e.currentTarget.hasPointerCapture(e.pointerId)||drag.current!==s.face)return
  const [x,y]=at(e),{regions,scale:k}=plan(s),a=zone(s.model,s.fit,s.face)
  const pct=(n:number)=>Math.max(0,Math.min(100,Math.round(n*100)))
  move(pct(((x-regions[s.face].x)/k-a.x)/a.w),pct(((y-regions[s.face].y)/k-a.y)/a.h))
 }} onLostPointerCapture={()=>drag.current=undefined}/>
}
