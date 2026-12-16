export const models={
 cup:{box:[104,160,68,112],side:55,outline:'M100 279L100 161 110 108 108 108 115 87 117 87 126 27 145 10 161 12 181 32 190 88 192 88 203 158 203 276 177 286Z M145 88L156 28 162 29 158 88Z',base:218},
 tote:{box:[73,146,120,112],side:67,outline:'M67 266L65 158 79 103 76 103 83 88 99 88 98 38 115 22 156 23 180 42 190 88 216 88 234 161 235 264 200 278Z M114 41L157 42 165 88 126 88Z',base:213},
 cake:{box:[70,172,116,84],side:83,outline:'',base:234},
 meal:{box:[75,143,115,114],side:64,outline:'M68 264L67 161 82 101 79 101 85 85 103 85 101 39 119 23 151 22 176 40 188 85 214 85 231 163 231 261 197 277Z M120 40L157 40 162 85 129 85Z',base:236}
}
export type Model=keyof typeof models
export function template(slug:string,single:boolean):Model|undefined{
 if(!slug.startsWith('self-seal-non-woven-'))return
 if(/cake|bakery/.test(slug))return 'cake'
 if(slug.includes('food-service'))return 'meal'
 return single?'cup':'tote'
}
export type Mark={x:number;y:number;scale:number;art:string;ink:string;mode:string;word:string}
export const fresh=():Mark=>({x:50,y:50,scale:75,art:'',mode:'original',ink:'#102c45',word:''})
export function surface(w=900,h=900){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
export async function picture(src:string){
 const i=new Image();i.src=src;await i.decode();return i
}
const rgb=(h:string)=>[1,3,5].map(n=>parseInt(h.slice(n,n+2),16))
export function basePanel(model:Model,photo:HTMLImageElement,color:string,face:number){
 const m=models[model],c=surface(),g=c.getContext('2d')!
 g.scale(3,3)
 const [x,y,w,h]=m.box
 if(!face){
  g.drawImage(photo,0,0,300,300)
  if(color){
   const pixels=g.getImageData(0,0,900,900),a=pixels.data,v=rgb(color)
   for(let j=0;j<a.length;j+=4){
    if((model==='cup'||model==='tote')&&Math.min(a[j],a[j+1],a[j+2])>247)continue
    const shade=(a[j]*.3+a[j+1]*.6+a[j+2]*.1)-m.base
    for(let k=0;k<3;k++)a[j+k]=v[k]+shade*(.38+v[k]/350)
   }
   const layer=surface();layer.getContext('2d')!.putImageData(pixels,0,0)
   g.save()
   if(m.outline)g.clip(new Path2D(m.outline),'evenodd')
   g.drawImage(layer,0,0,300,300);g.restore()
  }
  g.globalCompositeOperation='destination-over';g.fillStyle='white';g.fillRect(0,0,300,300)
  return {c,box:[x,y,w,h]}
 }
 const width=face===1?w:m.side,left=150-width/2,top=147-h/2
 g.fillStyle='#f5f7f9';g.fillRect(0,0,300,300)
 g.strokeStyle='#cbd6db';g.lineWidth=.5
 for(let i=0;i<300;i+=12){g.strokeRect(i,0,0,300);g.strokeRect(0,i,300,0)}
 g.strokeStyle=color||({cup:'#d9bf9b',tote:'#d6ba99',cake:'#efd2d1',meal:'#e7e8ed'})[model]
 if(face===1){
  g.lineWidth=10;g.beginPath();g.roundRect(126,top-64,48,68,10);g.stroke()
 }
 g.fillStyle=g.strokeStyle;g.fillRect(left-9,top-26,width+18,h+44)
 g.strokeStyle='#152b3b66';g.lineWidth=.65;g.strokeRect(left-9,top-26,width+18,h+44)
 g.strokeRect(left-9,top-26,width+18,11)
 g.setLineDash([2,2]);g.strokeRect(left-4,top-10,width+8,h+22)
 if(face===2)g.strokeRect(150,top-15,0,h+33)
 return {c,box:[left,top,width,h]}
}
export function artwork(i:HTMLImageElement,kind:string,mode:string,ink:string){
 const ratio=Math.min(1,1200/Math.max(i.width,i.height))
 const c=surface(Math.max(1,Math.round(i.width*ratio)),Math.max(1,Math.round(i.height*ratio))),g=c.getContext('2d')!
 g.drawImage(i,0,0,c.width,c.height)
 if(kind==='tea'||kind==='smile'||mode==='mono'){
  const d=g.getImageData(0,0,c.width,c.height),a=d.data,v=rgb(ink)
  for(let j=0;j<a.length;j+=4){
   if(kind==='tea'||kind==='smile')a[j+3]*=Math.max(0,1-a[j+1]/180)
   for(let k=0;k<3;k++)a[j+k]=v[k]
  }
  g.putImageData(d,0,0)
  if(kind==='tea'||kind==='smile'){
   let l=c.width,r=0,t=c.height,b=0
   for(let n=0;n<a.length/4;n++)if(a[n*4+3]>115){
    const x=n%c.width,y=Math.floor(n/c.width)
    l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
   }
   if(l<r&&t<b){
    const trim=surface(r-l+1,b-t+1)
    trim.getContext('2d')!.drawImage(c,-l,-t)
    return trim
   }
  }
 }
 return c
}
export function draw(out:HTMLCanvasElement,panel:ReturnType<typeof basePanel>,mark:Mark,art?:HTMLCanvasElement){
 const g=out.getContext('2d')!,[x,y,w,h]=panel.box
 g.save();g.drawImage(panel.c,0,0)
 g.scale(3,3)
 const ratio=art?art.width/art.height:Math.max(1,Array.from(mark.word).length*.7)
 const width=Math.min(w,h*ratio)*mark.scale/100,height=width/ratio
 g.translate(x+(w-width)*mark.x/100,y+(h-height)*mark.y/100)
 if(art)g.drawImage(art,0,0,width,height)
 else if(mark.word){
 g.font='bold '+height*.86+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=mark.ink;g.fillText(mark.word,width/2,height/2,width)
 }
 g.restore()
}
