import {extra,type Model} from './mockup'
import {foldY,type Fit} from './Fit'
import {structure,strapTone,type Point} from './shape'
import {save} from './designFiles'

// glTF positions are metres, Y up. Scene represents the closed sample.
export function exportModel(model:Model,f:Fit,color:string,skins:HTMLCanvasElement[]){
 const views:object[]=[],accessors:object[]=[],images:object[]=[],materials:object[]=[],primitives:object[]=[]
 const chunks:Uint8Array[]=[]
 let length=0
 function add(bytes:Uint8Array){
  const i=views.push({buffer:0,byteOffset:length,byteLength:bytes.byteLength})-1
  const padded=new Uint8Array((bytes.length+3)&~3);padded.set(bytes)
  chunks.push(padded);length+=padded.byteLength
  return i
 }
 function attr(a:number[],n:number,indices=false){
  const arr=indices?new Uint16Array(a):new Float32Array(a)
  const min=Array(n).fill(Infinity),max=Array(n).fill(-Infinity)
  arr.forEach((v,j)=>{min[j%n]=Math.min(min[j%n],v);max[j%n]=Math.max(max[j%n],v)})
  return accessors.push({bufferView:add(new Uint8Array(arr.buffer)),componentType:indices?5123:5126,count:a.length/n,type:['','SCALAR','VEC2','VEC3'][n],min,max})-1
 }
 function material(hex:string,image?:HTMLCanvasElement){
  const rgb=[1,3,5].map(j=>(parseInt(hex.slice(j,j+2),16)/255)**2.2)
  const pbr={metallicFactor:f.finish===2?.54:0,roughnessFactor:f.finish===1?.43:f.finish===2?.31:.86,baseColorFactor:[...rgb,1]}
  if(image){
   const bin=atob(image.toDataURL('image/jpeg',.94).split(',')[1])
   const index=images.push({bufferView:add(Uint8Array.from(bin,x=>x.charCodeAt(0))),mimeType:'image/jpeg'})-1
   Object.assign(pbr,{baseColorTexture:{index}})
  }
  return materials.push({doubleSided:true,pbrMetallicRoughness:pbr})-1
 }
 function grid(nx:number,ny:number,mat:number,point:(u:number,v:number)=>Point){
  const pos:number[]=[],uv:number[]=[],ids:number[]=[]
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,[x,y,z]=point(u,v)
   pos.push(x*.001,(f.h-y)*.001,z*.001);uv.push(u,v)
   const a=j*(nx+1)+i,b=a+nx+1
   if(i<nx&&j<ny)ids.push(a,b,a+1,b,b+1,a+1)
  }
  const normals=pos.map(()=>0)
  for(let i=0;i<ids.length;i+=3){
   const [a,b,c]=ids.slice(i,i+3).map(k=>k*3)
   const ab=[0,1,2].map(k=>pos[b+k]-pos[a+k]),ac=[0,1,2].map(k=>pos[c+k]-pos[a+k])
   for(let q=0;q<3;q++){
    const l=(q+1)%3,r=(q+2)%3,n=ab[l]*ac[r]-ab[r]*ac[l]
    for(const j of [a,b,c])normals[j+q]+=n
   }
  }
  for(let j=0;j<normals.length;j+=3){
   const norm=Math.hypot(normals[j],normals[j+1],normals[j+2])
   if(norm<1e-14)normals[j+1]=1
   else for(let l=0;l<3;l++)normals[j+l]/=norm
  }
  primitives.push({attributes:{POSITION:attr(pos,3),NORMAL:attr(normals,3),TEXCOORD_0:attr(uv,2)},indices:attr(ids,1,true),material:mat})
 }
 const {w,d,h}=f,x=w/2,z=d/2,soft=!extra[model]
 const {rise,span,band,ribbon}=structure(model,f)
 const base=material(color),strap=material(strapTone(model,f,color))
 const crease=(foldY(model,f)-rise)/(h-rise)
 for(let side=0;side<4;side++){
  const sign=side%2?-1:1
  grid(96,96,material('#ffffff',skins[side]),(u,t)=>{
   const s=2*u-1,curve=Math.sin(t*Math.PI),edge=Math.abs(s)**5
   const spread=(soft?1:.67)*Math.min(w,d,h-rise)
   const fold=Math.max(0,Math.min(1,(t-crease)/(1-crease)))
   const dart=soft&&side>=2?.11*Math.exp(-Math.abs(Math.abs(s)-fold)*5)*curve*(1-edge):0
   const seam=Math.sin(s*37+t*13+Math.sin(t*17))*edge+Math.sin(t*55+s*13)*t**6
   const swell=curve*(1-s*s)*.056+seam*.008*(1-edge)*Math.min(1,t/.08)-dart
   const a=sign*s*((side<2?x:z)+spread*curve*(.012-.046*edge))
   const b=sign*((side<2?z:x)+spread*(swell-.034*edge*curve))
   const y=rise+t*(h-rise)+spread*(.012*Math.sin(s*4)*curve*(1-edge)-.025*edge*t*t)
   return side<2?[a,y,b]:[b,y,-a]
  })
 }
 grid(64,64,base,(u,v)=>[(2*u-1)*x,h-Math.min(w,d,h-rise)*(soft?1:.67)*.025*Math.max(Math.abs(2*u-1),Math.abs(2*v-1))**5,(1-2*v)*z])
 if(soft){
  for(const sign of [-1,1]){
   grid(1,1,base,(u,v)=>[sign*(2*u-1)*x,v*rise,sign*v*z])
   grid(1,1,base,(u,v)=>[sign*x,v*rise,sign*(1-2*u)*v*z])
  }
 }else grid(1,1,base,(u,v)=>[(2*u-1)*x,0,(2*v-1)*z])
 if(model==='foil')grid(1,1,base,(u,v)=>[(2*u-1)*x,(v-1)*40,z])
 else for(const sign of [-1,1]){
  grid(96,16,strap,(t,q)=>{
   const [a,b,c]=ribbon(t,sign,Math.cos(q*Math.PI*2))
   return [a,b,c+Math.sin(q*Math.PI*2)*1.1]
  })
  for(const hand of [-1,1]){
   if(soft)grid(1,1,strap,(u,v)=>[hand*span+band*(u-.5),rise*v,sign*(z*v+1.6)])
   grid(1,1,strap,(u,v)=>[hand*span+band*(u-.5),rise+v*(model==='cart'?h:Math.min(23,h*.18)),sign*(z+1.6)])
  }
 }
 const doc={asset:{version:'2.0',generator:'YUANEN Studio'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name:model}],meshes:[{primitives}],materials,images,textures:images.map((_,source)=>({source})),buffers:[{byteLength:length}],bufferViews:views,accessors}
 const json=new TextEncoder().encode(JSON.stringify(doc)),n=(json.length+3)&~3
 const out=new Uint8Array(28+n+length),dv=new DataView(out.buffer)
 const write=(i:number,v:number)=>dv.setUint32(i,v,true)
 write(0,0x46546c67);write(4,2);write(8,out.length);write(12,n);write(16,0x4e4f534a)
 out.fill(32,20,20+n);out.set(json,20);write(20+n,length);write(24+n,0x004e4942)
 let cursor=28+n
 for(const a of chunks){out.set(a,cursor);cursor+=a.length}
 save(new Blob([out],{type:'model/gltf-binary'}),'YUANEN-'+model+'.glb')
}
