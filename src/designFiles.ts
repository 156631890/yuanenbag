import {validFit,type Fit} from './Fit'
import {fresh,surface,picture,type Mark,type Model} from './mockup'
export type Layout={sync?:boolean;method?:number;fit?:Fit;color:string;faces:Mark[][]}
export const blank=():Layout=>({color:'',faces:[[fresh()],[fresh()],[fresh()]]})
export function save(blob:Blob,name:string){
 const a=document.createElement('a'),url=URL.createObjectURL(blob)
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)
}
export function draft(model:Model,slug:string,state:Layout,images:Record<string,HTMLImageElement>){
 const logos:Record<string,string>={}
 for(const m of state.faces.flat())if(m.art.startsWith('logo-')&&!logos[m.art]){
  const img=images[m.art],r=Math.min(1,1000/Math.max(img.width,img.height))
  const c=surface(Math.max(1,Math.round(img.width*r)),Math.max(1,Math.round(img.height*r)))
  c.getContext('2d')!.drawImage(img,0,0,c.width,c.height)
  logos[m.art]=c.toDataURL('image/png')
 }
 return JSON.stringify({version:2,model,slug,state,logos})
}
export function share(model:Model,slug:string,state:Layout){
 if(state.faces.flat().some(m=>m.art.startsWith('logo-')))return ''
 const bytes=new TextEncoder().encode(draft(model,slug,state,{}))
 return location.origin+location.pathname+'?bag='+slug+(model==='cup'?'&view=cup':'')+'#design='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_')
}
export function fromLink(){
 const fragment=location.hash.slice(8)
 if(!location.hash.startsWith('#design=')||fragment.length>12000)return ''
 return new TextDecoder().decode(Uint8Array.from(atob(fragment.replaceAll('-','+').replaceAll('_','/')),ch=>ch.charCodeAt(0)))
}
export async function restore(json:string,model:Model,slug:string){
 const d=JSON.parse(json),data:Layout=d.state
 const valid=(v:number,a:number,b:number)=>Number.isFinite(v)&&v>=a&&v<=b
 const hex=(s:string)=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
 if(data.sync!==undefined&&typeof data.sync!=='boolean'||data.method!==undefined&&![0,1,2,3].includes(data.method))throw Error()
 if(data.fit!==undefined&&!validFit(data.fit,model))throw Error()
 if(d.version!==2||d.model!==model||d.slug!==slug||!(data.color===''||hex(data.color))||!Array.isArray(data.faces)||data.faces.length!==3)throw Error()
 const images:Record<string,HTMLImageElement>={}
 for(const group of data.faces){
  if(!Array.isArray(group)||!valid(group.length,1,3))throw Error()
  for(const m of group){
   if(m.mirror!==undefined&&typeof m.mirror!=='boolean'||m.spot!==undefined&&(typeof m.spot!=='string'||!/^[A-Za-z0-9 .-]{0,28}$/.test(m.spot)))throw Error()
   if(!valid(m.x,0,100)||!valid(m.y,0,100)||!valid(m.scale,10,100)||!valid(m.angle,-180,180)||typeof m.tile!=='boolean'||!hex(m.ink)||!['Arial','Georgia','monospace'].includes(m.font)||!['original','mono'].includes(m.mode)||typeof m.word!=='string'||m.word.length>32||/[\r\n]/.test(m.word)||typeof m.art!=='string'||!/^(tea|smile|dots|logo-[\d-]{1,24})?$/.test(m.art))throw Error()
   if(!m.art||images[m.art])continue
   const uploaded=m.art.startsWith('logo-')
   const src=uploaded?d.logos[m.art]:import.meta.env.BASE_URL+'images/customizer/'+m.art+'.webp'
   if(uploaded&&(typeof src!=='string'||src.length>6000000||!src.startsWith('data:image/png;base64,')))throw Error()
   const image=await picture(src)
   if(image.width*image.height>12000000)throw Error()
   images[m.art]=image
  }
 }
 if(data.sync)data.faces[1]=data.faces[0].map(m=>({...m}))
 return {data,images}
}
// A4 proof with a rasterized multilingual page, embedded locally as JPEG.
export async function pdf(sheet:string,title:string,meta:string,notice:string,model:Model,pattern?:HTMLCanvasElement,detail?:HTMLCanvasElement){
 const c=surface(1754,1240),g=c.getContext('2d')!
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 g.fillStyle='#0c334d';g.font='bold 38px Arial';g.fillText(title,60,75,1620)
 g.drawImage(await picture(sheet),60,112,1634,717)
 g.font='24px Arial'
 meta.split('\n').forEach((line,i)=>g.fillText(line,65,865+i*44,1620))
 g.fillStyle='#0870a8';g.font='bold 25px Arial';g.fillText(notice,65,1155,1600)
 g.fillStyle='#354b5e';g.font='21px Arial';g.fillText('YUANEN   /   yuanenbag.com     ·     info@yuanenbag.com     ·     '+new Date().toLocaleDateString('sv-SE'),65,1200)
 const stream='q 842 0 0 595 0 0 cm /I Do Q'
 let raw='%PDF-1.4\n'
 const offsets:number[]=[]
 function obj(text:string){offsets.push(raw.length);raw+=offsets.length+' 0 obj\n'+text+'\nendobj\n'}
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 const pages=[c,...(pattern?[pattern]:[]),...(detail?[detail]:[])]
 obj('<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>')
 for(const page of pages){
 const img=atob(page.toDataURL('image/jpeg',.94).split(',')[1])
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 595] /Resources << /XObject << /I '+(offsets.length+2)+' 0 R >> >> /Contents '+(offsets.length+3)+' 0 R >>')
 obj('<< /Type /XObject /Subtype /Image /Width 1754 /Height 1240 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+img.length+' >>\nstream\n'+img+'\nendstream')
 obj('<< /Length '+stream.length+' >>\nstream\n'+stream+'\nendstream')
 }
 const xref=raw.length,size=offsets.length+1
 raw+='xref\n0 '+size+'\n0000000000 65535 f \n'+offsets.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+size+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF'
 save(new Blob([Uint8Array.from(raw,ch=>ch.charCodeAt(0))],{type:'application/pdf'}),'YUANEN-'+model+'.pdf')
}
