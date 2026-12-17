import {bounds,place,scaled,type Box} from './placement'
import {useEffect,useRef} from 'react'
import {tx,type Lang} from './data'
import {draw,surface,extra,type Model,type Mark} from './mockup'
import {dims,matched,panelH,foldY,type Fit} from './Fit'
import patterns from './patterns.json'

// Front, back, right gusset. The opposite gusset is deliberately unprinted.
export type Scene={method?:number;sync?:boolean;model:Model;fit:Fit;faces:Mark[][];art:(HTMLCanvasElement|undefined)[][];lang:Lang;color:string;face:number}
export function zone(m:Model,f:Fit,i:number){
 const w=i<2?f.w:f.d,h=panelH(m,f),pad=m==='cart'&&i<2?.34:.11
 // Medium side panel from 53862.ai: two 65 × 133 mm sections, split at the gusset.
 if(i===2&&f.w===240&&matched(m,f))return {x:5,y:25,w:140,h:133}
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
 if(stock&&w===240){
  for(const x of [245,320,635,710]){
   g.setLineDash([6/k,4/k]);g.lineWidth=2/k;g.strokeStyle='#08798b'
   g.strokeRect(x,25,65,133)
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
export default function Pattern({scene:s,select,move,index=0,mini=false,focus=false}:{index?:number;focus?:boolean;scene:Scene;select:(i:number,j?:number)=>void;move:(v:Partial<Mark>)=>void;mini?:boolean}){
 const ref=useRef<HTMLCanvasElement>(null)
 const drag=useRef<{x:number;y:number;r:Box;scale:number;corner:number}|undefined>(undefined)
 const mark=s.faces[s.face][index],b=zone(s.model,s.fit,s.face),k=plan(s).scale
 const rect=bounds(mark,s.art[s.face][index],b)
 const visible=areaGuard()
 function areaGuard(){return !mini&&!mark.tile&&(mark.art||mark.word)}
 const corners=(r:Box)=>[[r.x,r.y],[r.x+r.w,r.y],[r.x,r.y+r.h],[r.x+r.w,r.y+r.h]]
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
   if(visible&&area){
    const z=1754/width,px=(a:number)=>(area.x-left+a*k)*z,py=(a:number)=>(area.y-top+a*k)*z
    g.strokeStyle='#00b2bc';g.lineWidth=4;g.fillStyle='white'
    g.strokeRect(px(rect.x),py(rect.y),rect.w*k*z,rect.h*k*z)
    const radius=focus?17:10
    for(const [x,y] of corners(rect)){
     g.beginPath();g.arc(px(x),py(y),radius,0,Math.PI*2);g.fill();g.stroke()
    }
    if(focus){
     const cx=px(rect.x+rect.w/2),cy=py(rect.y+rect.h/2)
     const distance=(x:number,y:number,r:number,t:number,n:number)=>{
      if(Math.hypot(r-x,t-y)<54)return
      g.strokeStyle='#00677a';g.lineWidth=3;g.beginPath();g.moveTo(x,y);g.lineTo(r,t);g.stroke()
      const value=Number(n.toFixed(1))+' mm'
      g.font='bold 34px Arial';g.textAlign='center'
      const mid=(x+r)/2,base=(y+t)/2
      g.fillStyle='#ffffffed';g.fillRect(mid-83,base-25,166,50)
      g.fillStyle='#044958';g.fillText(value,mid,base+12,158)
     }
     distance(px(0),cy,px(rect.x),cy,rect.x)
     distance(cx,py(0),cx,py(rect.y),rect.y)
     g.strokeStyle='#00b2bc'
     g.setLineDash([9,7]);g.lineWidth=2
     if(mark.x===50)g.strokeRect(px(b.x+b.w/2),py(b.y),1,b.h*k*z)
     if(mark.y===50)g.strokeRect(px(b.x),py(b.y+b.h/2),b.w*k*z,1)
    }
   }
  }
 },[index,s.fit,s.faces,s.face,s.color,s.art,s.lang,s.model,focus])
 function at(e:React.PointerEvent<HTMLCanvasElement>){
  const r=e.currentTarget.getBoundingClientRect()
  return [left+(e.clientX-r.left)*width/r.width,top+(e.clientY-r.top)*width/ratio/r.height]
 }
 return <canvas className={mini?'net mini':'net'} width={1754} height={1240} ref={ref} aria-label="2D" onPointerDown={e=>{
  const [x,y]=at(e),i=plan(s).regions.findIndex(r=>x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h)
  if(i<0||i>2)return
  if(i!==s.face||mini){select(i);return}
  const u=(x-area.x)/k,v=(y-area.y)/k
  const hit=width*(focus?13:6)/e.currentTarget.getBoundingClientRect().width/k
  const corner=visible?corners(rect).findIndex(([a,b])=>Math.hypot(a-u,b-v)<=hit):-1
  if(corner<0)for(let j=s.faces[i].length-1;j>=0;j--){
   const m=s.faces[i][j],r=bounds(m,s.art[i][j],b)
   if(!m.tile&&(m.art||m.word)&&u>=r.x&&u<=r.x+r.w&&v>=r.y&&v<=r.y+r.h){
    if(j!==index){select(i,j);return}
    break
   }
  }
  if(!visible)return
  drag.current={x:u,y:v,r:rect,scale:mark.scale,corner};e.currentTarget.setPointerCapture(e.pointerId)
 }} onPointerMove={e=>{
  const d=drag.current
  if(!d||!e.currentTarget.hasPointerCapture(e.pointerId))return
  const [x,y]=at(e),dx=(x-area.x)/k-d.x,dy=(y-area.y)/k-d.y
  const {r,corner}=d
  if(corner===-1)move(place(b,r,r.x+dx,r.y+dy,true))
  else{
   const sx=corner%2?1:-1,sy=corner>=2?1:-1
   const scale=scaled(d.scale*(1+(dx*r.w*sx+dy*r.h*sy)/(r.w*r.w+r.h*r.h)))
   const next=bounds({...mark,scale},s.art[s.face][index],b)
   move({scale,...place(b,next,r.x+(sx<0?r.w-next.w:0),r.y+(sy<0?r.h-next.h:0))})
  }
 }} onLostPointerCapture={()=>drag.current=undefined}/>
}
