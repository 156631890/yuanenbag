import {structure,strapTone} from './shape'
import {fabricMesh} from './Fabric'
import {grain} from './grain'
import {fits} from './Packing'
const weave=Array.from(grain,c=>parseInt(c,16)-8)
import {zone,printFace} from './Pattern'
import {panelH,foldY,matched} from './Fit'
import {useEffect,useRef,useState} from 'react'
import {tx,type Lang} from './data'
import {extra,models,surface,type Mark,type Model} from './mockup'

type V=[number,number,number]
import {dims,type Fit} from './Fit'
// Mean luminance across the silver web on factory photo 03007.JPG, 32 bands.
const roll=[140,171,194,201,202,194,181,162,141,123,111,103,104,108,116,123,129,133,135,135,133,128,125,119,113,107,99,93,86,80,71,64]
const trim=['','#212531','#f8efde']
const riseOf=(m:Model,f:Fit)=>f.h-panelH(m,f)
export const tone=(model:Model)=>extra[model]?.tone||({cup:'#d9bf9b',tote:'#d6ba99',cake:'#efd2d1',meal:'#e7e8ed'} as Record<string,string>)[model]
function shade(color:string,level:number){
 const rgb=[1,3,5].map(i=>Math.round(Math.min(255,parseInt(color.slice(i,i+2),16)*level+Math.max(0,level-1)*38)))
 return 'rgb('+rgb.join(',')+')'
}
type Props={fit:Fit;open:boolean;photo?:HTMLImageElement;model:Model;color:string;faces:Mark[][];art:(HTMLCanvasElement|undefined)[][];lang:Lang;face:number}
export function materials(scene:Props){
 const {model,color,fit,photo}=scene
 const {w,d}=fit,h=fit.h-riseOf(model,fit),cloth=color||tone(model),soft=!extra[model],foil=model==='foil'
 return [w,w,d,d].map((width,i)=>{
  const c=surface(600,Math.max(185,Math.min(1250,Math.round(600*h/width)))),g=c.getContext('2d')!
  const fill=g.createLinearGradient(0,0,600,0)
  for(const [u,v] of [[0,.69],[.018,1.07],[.045,.94],[.16,1],[.48,1.07],[.85,.97],[.974,.92],[1,.68]])fill.addColorStop(u,shade(cloth,v))
  g.fillStyle=fill;g.fillRect(0,0,600,c.height)
  const pixels=g.getImageData(0,0,600,c.height)
  // Transfer local luminance contrast only, without the sample colour or its artwork.
  let grain:Uint8ClampedArray|undefined
  if(photo){
   const [x,y,bw,bh]=models[model].box
   const sx=photo.width/300,sy=photo.height/300
   g.drawImage(photo,(x+bw*.16)*sx,(y+bh*.15)*sy,bw*.68*sx,bh*.7*sy,0,0,600,c.height)
   grain=g.getImageData(0,0,600,c.height).data
  }
  let seed=413+i
  const folds=Array.from({length:600},(_,x)=>Math.exp(-Math.min(x,600-x)/62))
  for(let n=0;n<pixels.data.length;n+=4){
   const x=n/4%600,y=Math.floor(n/2400)
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   const grainY=grain&&x>12&&x<587?Math.max(-18,Math.min(18,grain[n+1]-(grain[n-47]+grain[n+49])/2)):0
   const crease=folds[x]*Math.sin(.07*x+.021*y+Math.sin(y*.016))*14
   const l=grainY+weave[(y%96)*96+x%96]*(fit.finish===0?1.65:.45)+crease+(seed/4294967296-.5)*(foil?30:13)+(foil?Math.sin(y*.4+x*x*.00012)*10:fit.finish===0?(x%7===y%7?-13:(x+y)%7===0?6:0):Math.sin(x*.035+y*.006)*3)
   for(let k=0;k<3;k++)pixels.data[n+k]+=l
  }
  g.putImageData(pixels,0,0)
  const border=trim[fit.edge]||(model==='gold'?'#ad8847':model==='red'||model==='cart'?'#282931':model==='pink'||model==='coffee'?'#faf3ed':shade(cloth,.72))
  g.strokeStyle=border;g.lineWidth=soft?5:12;g.strokeRect(5,5,590,c.height-10)
  if(!soft&&!foil&&fit.seal===0){
   g.fillStyle=border;g.fillRect(0,0,600,23);g.fillRect(0,32,600,8)
   g.strokeStyle='#0006';g.lineWidth=5;g.beginPath();g.moveTo(0,26);g.lineTo(600,26);g.stroke()
  }
  g.lineWidth=1.8;g.setLineDash([6,4]);g.strokeStyle='#ffffff77';g.strokeRect(14,14,572,c.height-28)
  if(!soft&&!foil&&fit.seal===0){
   const shadow=g.createLinearGradient(0,40,0,c.height)
   shadow.addColorStop(0,'#0003');shadow.addColorStop(.07,'#fff1');shadow.addColorStop(.79,'#0000');shadow.addColorStop(1,'#0002')
   g.fillStyle=shadow;g.fillRect(10,40,580,c.height-50)
   g.lineWidth=2;g.strokeStyle='#ffffff73';g.strokeRect(18,46,564,c.height-64)
   g.setLineDash([]);g.strokeStyle='#0004';g.lineWidth=1.5
   for(let j=0;j<600;j+=7)g.strokeRect(j,24,4,7)
  }
  if(fit.seal===1&&i<2){
   g.fillStyle=border;g.fillRect(192,0,216,36)
   g.strokeStyle='#ffffff99';g.strokeRect(198,4,204,27)
  }
  if(foil){
   g.fillStyle='#fff5';g.fillRect(0,0,10,c.height);g.fillRect(590,0,10,c.height)
  }
  if(i>=2&&soft){
   const fold=g.createLinearGradient(0,0,600,0)
   fold.addColorStop(0,'#0000');fold.addColorStop(.495,'#16334355');fold.addColorStop(.51,'#fff3');fold.addColorStop(1,'#0000')
   g.fillStyle=fold;g.fillRect(0,0,600,c.height)
   g.strokeStyle='#0003';g.lineWidth=3;g.beginPath();g.moveTo(300,0);g.lineTo(300,c.height*(foldY(model,fit)-fit.h+h)/h);g.lineTo(0,c.height);g.moveTo(300,c.height*(foldY(model,fit)-fit.h+h)/h);g.lineTo(600,c.height);g.stroke()
  }
  return c
 })
}
export function textures(scene:Props,bases:HTMLCanvasElement[]){
 const {model,fit,faces}=scene,h=panelH(model,fit)
 return bases.map((base,i)=>{
  if(i>2||!faces[i].some(m=>m.word||m.art))return base
  const width=i<2?fit.w:fit.d,c=surface(base.width,base.height),g=c.getContext('2d')!
  g.drawImage(base,0,0)
  const r=zone(model,fit,i),{canvas,sw,sh}=printFace(scene,i)
  g.drawImage(canvas,0,0,sw,sh,r.x*600/width,(r.y-fit.h+h)*c.height/h,r.w*600/width,r.h*c.height/h)
  return c
 })
}
// Orthographic projection of the four panels, gussets, rim, lid and strap loops.
export function render(canvas:HTMLCanvasElement,model:Model,color:string,skins:HTMLCanvasElement[],degrees:number,pitch:number,zoom:number,f:Fit,open=false){
 if(open)pitch=Math.max(f.pack?60:35,pitch)
 const ctx=canvas.getContext('2d')!,a=degrees*Math.PI/180,b=pitch*Math.PI/180
 const {w,h,d,loop}=f,x=w/2,z=d/2
 const soft=!extra[model],foil=model==='foil',rise=open?0:riseOf(model,f)
 const {ribbon,span,band}=structure(model,f,open)
 const length=Math.hypot(w,d)
 const scale=zoom*Math.min(744/length,775/((h+(foil?40:loop))*Math.cos(b)+length*Math.sin(b)))
 const cs=Math.cos(a),sn=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b)
 const base=color||tone(model),strap=strapTone(model,f,base)
 const project=([u,v,k]:V):[number,number]=>[450+(u*cs-k*sn)*scale,450+((v-(h-(foil?40:loop))/2)*cb+(u*sn+k*cs)*sb)*scale]
 ctx.clearRect(0,0,900,900)
 ctx.save();ctx.translate(451,project([0,h,0])[1]);ctx.scale(1,.22)
 const shadow=ctx.createRadialGradient(0,0,1,0,0,length*scale*.6);shadow.addColorStop(0,'#12344b55');shadow.addColorStop(1,'#12344b00')
 ctx.fillStyle=shadow;ctx.fillRect(-600,-600,1200,1200);ctx.restore()
 function path(points:V[],paint:string,line=0){
  ctx.beginPath();points.forEach((v,i)=>i?ctx.lineTo(...project(v)):ctx.moveTo(...project(v)))
  if(line){ctx.strokeStyle=paint;ctx.lineWidth=line*scale;ctx.stroke()}
  else{ctx.closePath();ctx.fillStyle=paint;ctx.fill();ctx.strokeStyle=paint;ctx.lineWidth=.85;ctx.stroke()}
 }
 function fabric(points:V[],shadeLevel:number){
  path(points,shade(base,shadeLevel))
  ctx.save();ctx.clip()
  const [u,v]=project(points[0]),[r,t]=project(points[1]),[j,l]=project(points[3])
  ctx.transform((r-u)/600,(t-v)/600,(j-u)/600,(l-v)/600,u,v)
  ctx.globalAlpha=.55;ctx.drawImage(skins[3],0,0,600,600)
  ctx.restore()
 }
 function handle(sign:number){
  if(foil)return
  const side=(q:number)=>Array.from({length:73},(_,i)=>ribbon(i/72,sign,q))
  ctx.lineJoin='round'
  for(let j=0;j<72;j++){
   const a=j/72,b=(j+1)/72
   const light=.86+.13*Math.cos(a*Math.PI*4)+.11*Math.sin(a*Math.PI)+sign*.04
   path([ribbon(a,sign,-1),ribbon(b,sign,-1),ribbon(b,sign,1),ribbon(a,sign,1)],shade(strap,light))
  }
  path(side(1),shade(strap,.57),1.5)
  path(side(-1),shade(strap,.63),1.3)
  for(const q of [-.73,.73]){
   path(side(q),shade(strap,1.09),.85)
   ctx.setLineDash([scale*2,scale*1.5]);path(side(q),'#ffffff70',.65);ctx.setLineDash([])
  }
 }
 const front=cs>=0?1:-1
 if(open){
  if(!soft&&f.seal===0&&front>0){
   const lid=Math.min(d*.78,loop*.85),back=-z-d*.15
   const cover:V[]=[[-x,0,-z],[x,0,-z],[x,-lid,back],[-x,-lid,back]]
   path(cover,'#ccd6de')
   path([...cover,cover[0]],shade(strap,.86),4)
   for(let n=0;n<28;n++){
    const u=w*(n/28-.5)
    path([[u,0,-z],[u,-lid,back]],n%2?'#fff4':'#465b6a20',w/28)
   }
  }
  handle(-front)
  const rim:V[]=[[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]]
  ctx.save()
  path(rim,'#798892');ctx.clip()
  const top=project([0,0,0])[1]
  const silver=ctx.createLinearGradient(450-scale*z,top-scale*z*.3,450+scale*z,top+scale*z*.3)
  roll.forEach((v,i)=>silver.addColorStop(i/31,shade('#d6e1eb',.22+v/215)))
  ctx.fillStyle=silver;ctx.fillRect(0,0,900,900)
  ctx.globalAlpha=.24
  ctx.globalCompositeOperation='luminosity'
  ctx.drawImage(skins[3],0,0,900,900)
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
  for(const [u,,k] of rim)path([[u,0,k],[u*.85,h*.22,k*.85]],'#25384a66',1)
  path(rim.map(([u,,k])=>[u*.85,h*.22,k*.85]),'#162c4099')
  if(f.pack&&fits(model,f,f.pack)){
   const [kind,bw,bd,bh,n]=f.pack
   const dark=['#ae794e','#b97746','#e1cfbc'][kind]
   const count=kind===1?n:1
   for(let j=0;j<count;j++){
    const u=(j-(count-1)/2)*bw, y=h-bh*(kind===1?1:n)
    if(kind===1){
     for(const [dy,r,color] of [[6,bw*.5,dark],[0,bw*.5,'#fff8eb'],[-1,bw*.42,'#d4c6b2'],[-2,bw*.38,'#fff8eb']] as const){
      const [a,b]=project([u,y+dy,0])
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(a,b,r*scale,r*scale*sb,0,0,2*Math.PI);ctx.fill()
     }
    }else{
     const corners:V[]=[[-bw/2,y,-bd/2],[bw/2,y,-bd/2],[bw/2,y,bd/2],[-bw/2,y,bd/2]]
     path(corners,dark);path([...corners,corners[0]],'#ffebd1',3)
     path([[-bw*.43,y,0],[bw*.43,y,0]],'#fff7',6)
    }
   }
  }
  ctx.restore();path([...rim,rim[0]],shade(strap,.65),4)
 }else if(!soft&&!foil){
  fabric([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]],1.12)
  path([[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z],[-x,0,-z]],shade(base,.66),2)
 }
 const body=open&&soft?skins.map(c=>{
  // Opening unfolds the shoulder. Keep the artwork on the same lower panel.
  const out=surface(600,Math.round(c.height*h/panelH(model,f))),g=out.getContext('2d')!
  const offset=out.height-c.height
  g.drawImage(c,0,18,600,5,0,0,600,offset)
  g.drawImage(c,0,offset)
  return out
 }):skins
 const mesh=!foil&&fabricMesh(ctx,body,[w,d,h,rise],[cs,sn,cb,sb],[soft?1:.67,soft?1:0,(foldY(model,f)-rise)/(h-rise),loop],scale,f.finish)
 for(const i of [0,1,2,3]){
  const normal=[cs,-cs,sn,-sn][i]
  if(normal<.0001)continue
  const k=i%2===0?1:-1
  const left:V=i<2?[-k*x,rise,k*z]:[k*x,rise,k*z],right:V=i<2?[k*x,rise,k*z]:[k*x,rise,-k*z]
  const [px,py]=project(left),[qx,qy]=project(right)
  const light=.18*(1-normal)+.08*(px>450?1:0)
  if(!mesh){
  ctx.save();ctx.transform((qx-px)/600,(qy-py)/600,0,(h-rise)*cb*scale/body[i].height,px,py)
  ctx.drawImage(body[i],0,0);ctx.fillStyle='rgba(4,20,33,'+light+')';ctx.fillRect(0,0,600,body[i].height);ctx.restore()
  if(f.finish){
   ctx.save();ctx.transform((qx-px)/600,(qy-py)/600,0,(h-rise)*cb*scale/body[i].height,px,py)
   const shine=ctx.createLinearGradient(-500+normal*890,0,150+normal*890,180)
   shine.addColorStop(0,'#fff0');shine.addColorStop(.28,foil?'#fff9':'#fff4');shine.addColorStop(.43,'#fff0');shine.addColorStop(.85,'#13243819');shine.addColorStop(1,'#fff0')
   if(foil){
    const metal=ctx.createLinearGradient(60,0,500+normal*100,body[i].height*.26)
    roll.forEach((v,j)=>metal.addColorStop(j/31,shade('#d6e1eb',.24+v/220)))
    ctx.globalCompositeOperation='overlay';ctx.globalAlpha=.63;ctx.fillStyle=metal
    ctx.fillRect(0,0,600,body[i].height)
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1
   }
   ctx.fillStyle=shine;ctx.fillRect(0,0,600,body[i].height);ctx.restore()
  }
  }
  if(soft&&!open){
   if(i<2){
    fabric([left,right,[k*x,0,0],[-k*x,0,0]],1.09-light)
    const lip=Math.min(22,rise*.42)
    path([[-x,0,0],[x,0,0],[x,lip,k*z*lip/rise],[-x,lip,k*z*lip/rise]],shade(base,.93-light))
    path([[-x,lip,k*z*lip/rise],[x,lip,k*z*lip/rise]],shade(base,.55),1.7)
    path([[-x,1,0],[x,1,0]],shade(base,1.18),1.5)
    if(f.seal===1)path([[-x*.35,4,k*z*4/rise],[x*.35,4,k*z*4/rise]],strap,8)
    for(const s of [-1,1]){
     const u=s*span
     const tape=(v:number):V[]=>[[u+v,0,0],[u+v,rise,k*z],[u+v,rise+10,k*z]]
     path([...tape(-band/2),...tape(band/2).reverse()],strap)
     for(const side of [-1,1])path(tape(side*band*.42),shade(strap,.8),.75)
    }
   }else{
    path([left,right,[k*x,0,0]],shade(base,.75-light))
    path([[k*x,0,0],[k*x,rise,0]],shade(base,.53),1)
   }
  }
  if(i<2&&!foil){
   if(!soft&&!open&&f.seal===0){
    const u=x*.83
    path([[u,4,k*z],[u-7,19,k*z]],'#434952',6)
    path([[u,4,k*z],[u-7,19,k*z]],'#dfe4e8',3)
   }
   for(const side of [-1,1]){
    const u=side*span,r=band*.46,v=rise+Math.min(23,h*.18)
    path([[u,rise,k*z],[u,v,k*z]],strap,r*2+2)
    ctx.setLineDash([2*scale,scale])
    path([[u-r,rise,k*z],[u+r,v,k*z],[u-r,v,k*z],[u+r,rise,k*z],[u-r,rise,k*z]],'#ffffffac',.7)
    ctx.setLineDash([])
   }
  }
  if(model==='cart'&&i<2){
   for(const s of [-1,1])path([[s*w*.235,0,k*z],[s*w*.235,h,k*z]],strap,14)
   path([[-w*.235,h*.76,k*z],[w*.235,h*.76,k*z]],strap,13)
  }
 }
 if(foil){
  const z0=front*z
  path([[-x,0,z0],[x,0,z0],[x,-40,z0],[-x,-40,z0]],shade(base,.85))
  path([[-x,-25,z0],[x,-25,z0]],'#fafafa',12)
 }
 if(!open)handle(-front)
 handle(front)
}
export default function Orbit(props:Props & {skins:HTMLCanvasElement[]}){
 const {lang,model,color,face}=props,t=(...v:Parameters<typeof tx>)=>tx(...v)[lang]
 const ref=useRef<HTMLCanvasElement>(null),drag=useRef<number[]>([])
 const [angle,A]=useState([32,204,76][face]),[pitch,B]=useState(15),[zoom,Z]=useState(1)
 function download(){
  if(!ref.current)return
  const out=surface(1200,1290),g=out.getContext('2d')!
  g.fillStyle='#f4f7f9';g.fillRect(0,0,out.width,out.height)
  g.drawImage(ref.current,0,0,1200,1200)
  g.font='bold 25px Arial';g.fillStyle='#11354a'
  g.fillText('YUANEN    /    3D    /    '+model.toUpperCase()+'    ·    '+dims(fit)+'    ·    '+(color||tone(model))+'    ·    '+t('Concept only','效果示意','Boceto'),44,1243)
  const link=document.createElement('a');link.download='YUANEN-3D-'+model+'.jpg';link.href=out.toDataURL('image/jpeg',.94);link.click()
 }
 const {skins,fit,open}=props
 useEffect(()=>A([32,204,76][face]),[face])
 useEffect(()=>{if(ref.current)render(ref.current,model,color,skins,angle,pitch,zoom,fit,open)},[model,color,skins,angle,pitch,zoom,fit,open])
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
 <small><b>{dims(fit)}</b> · {t('Drag to rotate · Concept','拖动旋转 · 效果示意','Gire · Boceto')}</small>
 </div>
}
