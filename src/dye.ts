// Coordinates in the editor's 300-unit photo frame. Preserve trims and closures.
type Finish={level:number;mask?:string;contrast?:number}
const finishes:Record<string,Finish>={
 foil:{level:185,contrast:1.05,mask:'M70 64L149 83 230 64 242 269 59 269Z'},
 cart:{level:98,mask:'M34 105L97 128 100 123 134 118 131 256 100 264 36 234Z M158 113L217 104 219 201 156 212Z M154 234L217 222 216 239 153 252Z M243 101L261 97 260 230 237 236Z'},
 gold:{level:241,mask:'M39 127L50 130 49 151 56 153 56 133 81 140 80 163 88 165 89 143 108 147 256 139 253 244 111 264 42 225Z'},
 lunch:{level:246},coffee:{level:76},red:{level:229},pink:{level:248},yellow:{level:249},aqua:{level:218},mint:{level:226},wide:{level:169}
}
export function dyePhoto(ctx:CanvasRenderingContext2D,model:string,rgb:number[],alternate?:{level:number;path?:string}){
 const f:Finish=alternate?{level:alternate.level,mask:alternate.path}:finishes[model]
 if(!f)return
 const {width:w,height:h}=ctx.canvas
 const image=ctx.getImageData(0,0,w,h),a=image.data
 let mask:Uint8ClampedArray|undefined
 if(f.mask){
  const c=document.createElement('canvas');c.width=w;c.height=h
  const g=c.getContext('2d')!;g.scale(w/300,h/300);g.fill(new Path2D(f.mask))
  mask=g.getImageData(0,0,w,h).data
 }
  const detail:Record<string,number>={pink:165,yellow:219,aqua:169,mint:211,lunch:212}
 for(let i=0;i<a.length;i+=4){
  const hi=Math.max(a[i],a[i+1],a[i+2]),lo=Math.min(a[i],a[i+1],a[i+2])
  let alpha=mask?mask[i+3]/255:Math.min(1,Math.max(0,(hi-lo-(model==='coffee'?4:8))/(model==='coffee'?10:20)))
  if(model==='gold'&&hi-lo>33)alpha=0
  if(!alpha)continue
  const light=model==='foil'?(hi+lo)/2:hi
  const luminance=.3*a[i]+.58*a[i+1]+.12*a[i+2]
  const d=(light-f.level)*(f.contrast??(model==='coffee'?1.65:1))+(detail[model]?(luminance-detail[model])*.5:0)
  for(let k=0;k<3;k++){
   const target=rgb[k]+d*(.38+rgb[k]/310)
   a[i+k]+=alpha*(target-a[i+k])
  }
 }
 ctx.putImageData(image,0,0)
}
