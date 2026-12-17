import type {Mark} from './mockup'
export type Box={x:number;y:number;w:number;h:number}
export const clamp=(n:number,min=0,max=100)=>Math.max(min,Math.min(max,n))
export const mm=(n:number)=>Number(n.toFixed(1))
export function bounds(m:Mark,art:HTMLCanvasElement|undefined,b:Box){
 const ratio=art?art.width/art.height:Math.max(1,Array.from(m.word).length*.7)
 const angle=m.angle*Math.PI/180,s=Math.abs(Math.sin(angle)),c=Math.abs(Math.cos(angle))
 const max=Math.min(b.w/(c+s/ratio),b.h/(s+c/ratio))
 const width=max*m.scale/100,height=width/ratio
 const w=width*c+height*s,h=width*s+height*c
 return {x:b.x+(b.w-w)*m.x/100,y:b.y+(b.h-h)*m.y/100,w,h,width,height,angle,max,ratio}
}
export function place(b:Box,r:Box,x:number,y:number,snap=false){
 function axis(distance:number,span:number){
  if(span<.00001)return 50
  if(snap&&Math.abs(distance-span/2)<Math.min(2,span*.08))return 50
  return +clamp(100*distance/span).toFixed(5)
 }
 return {x:axis(x-b.x,b.w-r.w),y:axis(y-b.y,b.h-r.h)}
}
export const scaled=(n:number)=>+clamp(n,10,100).toFixed(5)
