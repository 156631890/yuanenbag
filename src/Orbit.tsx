import {useEffect,useMemo,useRef,useState} from 'react'
import {tx,type Lang} from './data'
import {extra,draw,surface,type Mark,type Model} from './mockup'

type V=[number,number,number]
const sizes:Record<Model,V>={
 cup:[120,260,100],tote:[210,260,110],meal:[235,230,160],cake:[252,195,210],
 cart:[250,180,140],lunch:[205,155,142],gold:[238,167,200],coffee:[189,220,180],
 red:[220,172,165],pink:[230,165,127],yellow:[239,188,140],aqua:[199,171,157],
 mint:[242,183,228],wide:[265,175,130],foil:[208,275,12]
}
export const tone=(model:Model)=>extra[model]?.tone||({cup:'#d9bf9b',tote:'#d6ba99',cake:'#efd2d1',meal:'#e7e8ed'} as Record<string,string>)[model]
function shade(color:string,level:number){
 const rgb=[1,3,5].map(i=>Math.round(Math.min(255,parseInt(color.slice(i,i+2),16)*level+Math.max(0,level-1)*38)))
 return 'rgb('+rgb.join(',')+')'
}
type Props={model:Model;color:string;faces:Mark[][];art:(HTMLCanvasElement|undefined)[][];lang:Lang;face:number}
function textures({model,color,faces,art}:Props){
 const [w,h,d]=sizes[model],cloth=color||tone(model),soft=!extra[model],foil=model==='foil'
 return [w,w,d,d].map((width,i)=>{
  const c=surface(600,Math.min(1250,Math.round(600*h/width))),g=c.getContext('2d')!
  const fill=g.createLinearGradient(0,0,600,0)
  for(const [u,v] of [[0,.69],[.018,1.07],[.045,.94],[.16,1],[.48,1.07],[.85,.97],[.974,.92],[1,.68]])fill.addColorStop(u,shade(cloth,v))
  g.fillStyle=fill;g.fillRect(0,0,600,c.height)
  const pixels=g.getImageData(0,0,600,c.height)
  for(let n=0;n<pixels.data.length;n+=4){
   const x=n/4%600,y=Math.floor(n/2400)
   const l=(Math.random()-.5)*(foil?28:10)+(foil?Math.sin(y*.4+x*x*.00012)*10:(x%4===0||y%4===0?-4:0))
   for(let k=0;k<3;k++)pixels.data[n+k]+=l
  }
  g.putImageData(pixels,0,0)
  const border=model==='gold'?'#ad8847':model==='red'||model==='cart'?'#282931':model==='pink'||model==='coffee'?'#faf3ed':shade(cloth,.72)
  g.strokeStyle=border;g.lineWidth=soft?5:12;g.strokeRect(5,5,590,c.height-10)
  if(!soft&&!foil){
   g.fillStyle=border;g.fillRect(0,0,600,23);g.fillRect(0,32,600,8)
   g.strokeStyle='#0006';g.lineWidth=5;g.beginPath();g.moveTo(0,26);g.lineTo(600,26);g.stroke()
  }
  g.lineWidth=1.8;g.setLineDash([6,4]);g.strokeStyle='#ffffff77';g.strokeRect(14,14,572,c.height-28)
  if(!soft&&!foil){
   const shadow=g.createLinearGradient(0,40,0,c.height)
   shadow.addColorStop(0,'#0003');shadow.addColorStop(.07,'#fff1');shadow.addColorStop(.79,'#0000');shadow.addColorStop(1,'#0002')
   g.fillStyle=shadow;g.fillRect(10,40,580,c.height-50)
   g.lineWidth=2;g.strokeStyle='#ffffff73';g.strokeRect(18,46,564,c.height-64)
   g.setLineDash([]);g.strokeStyle='#0004';g.lineWidth=1.5
   for(let j=0;j<600;j+=7)g.strokeRect(j,24,4,7)
  }
  if(i>=2&&soft){
   g.strokeStyle='#0003';g.lineWidth=3;g.beginPath();g.moveTo(300,0);g.lineTo(300,c.height*.79);g.lineTo(0,c.height);g.moveTo(300,c.height*.79);g.lineTo(600,c.height);g.stroke()
  }
  // Each panel carries only its own print. The opposite gusset is unprinted.
  if(i<3){
   const print=surface(),ratio=width/h
   const box=[0,0,300*Math.min(1,ratio),300*Math.min(1,1/ratio)]
   draw(print,{c:surface(),box},faces[i],art[i])
   const pad=(model==='cart'&&i<2)?.34:.11
   const scale=Math.min((600*(1-pad*2))/box[2],c.height*.72/box[3])
   g.drawImage(print,0,0,box[2]*3,box[3]*3,300-box[2]*scale/2,c.height*.54-box[3]*scale/2,box[2]*scale,box[3]*scale)
  }
  return c
 })
}
// Orthographic projection of the four panels, gussets, rim, lid and strap loops.
function render(canvas:HTMLCanvasElement,model:Model,color:string,skins:HTMLCanvasElement[],degrees:number,pitch:number,zoom:number){
 const ctx=canvas.getContext('2d')!,a=degrees*Math.PI/180,b=pitch*Math.PI/180
 const [w,h,d]=sizes[model],x=w/2,z=d/2
 const soft=!extra[model],foil=model==='foil',rise=soft?h*.24:0,loop=foil?0:model==='cart'?35:soft?68:90
 const length=Math.hypot(w,d)
 const scale=zoom*Math.min(744/length,750/(h+loop+length*.32))
 const cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 const base=color||tone(model),strap=model==='gold'?'#b59858':model==='cart'?'#323132':model==='pink'?'#fff6f5':base
 const project=([u,v,k]:V):[number,number]=>[450+(u*cs-k*sn)*scale,450+((v-(h-loop)/2)*cb+(u*sn+k*cs)*sb)*scale]
 ctx.clearRect(0,0,900,900)
 ctx.save();ctx.translate(451,project([0,h,0])[1]);ctx.scale(1,.22)
 const shadow=ctx.createRadialGradient(0,0,1,0,0,length*scale*.6);shadow.addColorStop(0,'#12344b55');shadow.addColorStop(1,'#12344b00')
 ctx.fillStyle=shadow;ctx.fillRect(-600,-600,1200,1200);ctx.restore()
 function path(points:V[],paint:string,line=0){
  ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(...project(v)):ctx.moveTo(...project(v)))
  if(line){ctx.strokeStyle=paint;ctx.lineWidth=line*scale;ctx.stroke()}
  else{ctx.closePath();ctx.fillStyle=paint;ctx.fill();ctx.strokeStyle=paint;ctx.lineWidth=.85;ctx.stroke()}
 }
 function handle(sign:number){
  if(foil)return
  const cut=soft?5:z*.78,left=model==='cart'?w*.15:w*.28
  const pts:V[]=[]
  for(let i=0;i<=40;i++){
   const t=i*Math.PI/40
   pts.push([-left*Math.cos(t),-loop*Math.sin(t),sign*(cut-(soft?0:z*.25)*Math.sin(t))])
  }
  ctx.lineJoin='round'
  path(pts,shade(strap,.55),15);path(pts,strap,12);path(pts.map(([u,v,k])=>[u,v-3,k]),shade(strap,1.16),1)
 }
 if(!soft&&!foil){
  path([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]],shade(base,1.12))
  path([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z],[-x,0,-z]],shade(base,.66),2)
 }
 for(const i of [0,1,2,3]){
  const normal=[cs,-cs,sn,-sn][i]
  if(normal<.0001)continue
  const k=i%2===0?1:-1
  const left:V=i<2?[-k*x,rise,k*z]:[k*x,rise,k*z],right:V=i<2?[k*x,rise,k*z]:[k*x,rise,-k*z]
  const [px,py]=project(left),[qx,qy]=project(right)
  const light=.18*(1-normal)+.08*(px>450?1:0)
  ctx.save();ctx.transform((qx-px)/600,(qy-py)/600,0,(h-rise)*cb*scale/skins[i].height,px,py)
  ctx.drawImage(skins[i],0,0);ctx.fillStyle='rgba(4,20,33,'+light+')';ctx.fillRect(0,0,600,skins[i].height);ctx.restore()
  if(soft){
   if(i<2){
    path([left,right,[k*x,0,0],[-k*x,0,0]],shade(base,1.09-light))
    path([[-x,1,0],[x,1,0]],shade(base,.69),3)
    for(const s of [-1,1]){
     const u=s*w*.255
     path([[u,0,0],[u,rise,k*z],[u,rise+14,k*z]],strap,12)
    }
   }else{
    path([left,right,[k*x,0,0]],shade(base,.75-light))
    path([[k*x,0,0],[k*x,rise,0]],shade(base,.53),1)
   }
  }
  if(model==='cart'&&i<2){
   for(const s of [-1,1])path([[s*w*.235,0,k*z],[s*w*.235,h,k*z]],strap,14)
   path([[-w*.235,h*.76,k*z],[w*.235,h*.76,k*z]],strap,13)
  }
 }
 const front=cs>=0?1:-1
 handle(-front);handle(front)
}
export default function Orbit(props:Props){
 const {lang,model,color,face}=props,t=(...v:Parameters<typeof tx>)=>tx(...v)[lang]
 const ref=useRef<HTMLCanvasElement>(null),drag=useRef<number[]>([])
 const [angle,A]=useState([32,204,76][face]),[pitch,B]=useState(15),[zoom,Z]=useState(1)
 function download(){
  if(!ref.current)return
  const out=surface(1200,1290),g=out.getContext('2d')!
  g.fillStyle='#f4f7f9';g.fillRect(0,0,out.width,out.height)
  g.drawImage(ref.current,0,0,1200,1200)
  g.font='bold 25px Arial';g.fillStyle='#11354a'
  g.fillText('YUANEN    /    3D    /    '+model.toUpperCase()+'    ·    '+(color||tone(model))+'    ·    '+t('Concept only','效果示意','Boceto'),44,1243)
  const link=document.createElement('a');link.download='YUANEN-3D-'+model+'.jpg';link.href=out.toDataURL('image/jpeg',.94);link.click()
 }
 const skins=useMemo(()=>textures(props),[model,color,props.faces,props.art])
 useEffect(()=>A([32,204,76][face]),[face])
 useEffect(()=>{if(ref.current)render(ref.current,model,color,skins,angle,pitch,zoom)},[model,color,skins,angle,pitch,zoom])
 return <div className="orbit">
 <canvas ref={ref} width={900} height={900} tabIndex={0} aria-label={t('Rotate bag with arrow keys','方向键旋转袋子','Gire con las flechas')} onKeyDown={e=>{
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))e.preventDefault()
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')A(angle+(e.key==='ArrowLeft'?-10:10))
 if(e.key==='ArrowUp'||e.key==='ArrowDown')B(Math.max(1,Math.min(36,pitch+(e.key==='ArrowUp'?4:-4))))
 }} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);drag.current=[e.clientX,e.clientY,angle,pitch]}}
 onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)&&drag.current.length){
 const [x,y,a,b]=drag.current;A((a+(x-e.clientX)*300/e.currentTarget.clientWidth+720)%360);B(Math.max(1,Math.min(36,b+(e.clientY-y)*.22)))
 }}}/>
 <div className="orbit-strip"><button disabled={zoom<=.8} onClick={()=>Z(Math.max(.8,zoom-.1))}>−</button><input type="range" aria-label={t('Rotation','旋转角度','Rotación')} min={0} max={359} value={Math.round((angle%360+360)%360)} onChange={e=>A(Number(e.target.value))}/><button disabled={zoom>=1.3} onClick={()=>Z(Math.min(1.3,zoom+.1))}>＋</button>
 <button aria-label={t('Reset view','重置视角','Restablecer vista')} onClick={()=>{A(32);B(15);Z(1)}}>↺</button>
 <button className="orbit-save" onClick={download}>JPG ↓</button></div>
 <small>{t('Drag to rotate · 3D concept, not to scale','拖动旋转 · 三维示意，比例以实物为准','Arrastre para girar · boceto 3D sin escala')}</small>
 </div>
}
