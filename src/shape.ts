import {matched,panelH,type Fit} from './Fit'
import {extra,type Model} from './mockup'
export type Point=[number,number,number]
// 00051.ai uses 25 mm handle strips. 53862.ai confirms a 35 mm closure extension.
export function structure(m:Model,f:Fit,open=false){
 const soft=!extra[m],known=matched(m,f),w=f.w,z=f.d/2
 const span=known?(w===120?30:57.8):m==='cart'?w*.235:w*.255
 const band=known?25:Math.min(24,w*.126)
 const rise=open?0:f.h-panelH(m,f)
 const apex=soft&&!open?1.6:z
 function ribbon(t:number,sign:number,q:number):Point{
  const a=Math.PI*t,v=Math.max(0,Math.sin(a)),s=Math.cos(a)
  const flex=soft?.48:.79,blend=Math.pow(v,flex)
  const left=-Math.sign(s)*Math.pow(Math.abs(s),soft?.43:.78)
  const twist=Math.pow(v,2)*Math.PI*.41
  const u=left*(span+q*band*.5)+sign*blend*2
  const y=-(f.loop+q*band*.5*Math.sin(twist))*blend+2*v*s
  const depth=apex+v*(open?z*.25:soft?3:-z*.26)+q*band*.5*Math.sin(twist)*.55+1.25*Math.sin(a*3)*v
  return [u,y,sign*depth]
 }
 return {ribbon,band,span,rise,apex}
}
export function strapTone(m:Model,f:Fit,c:string){
 return f.strap||['','#212531','#f8efde'][f.edge]||(m==='gold'?'#b59858':m==='cart'?'#323132':m==='pink'?'#fff6f5':c)
}
