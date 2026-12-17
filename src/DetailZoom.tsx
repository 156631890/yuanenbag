import {useEffect,useRef,useState,type ReactNode} from 'react'
import {ZoomIn,ZoomOut} from 'lucide-react'
import {tx,type Lang} from './data'

export default function DetailZoom({lang,children}:{lang:Lang;children:ReactNode}){
 const [zoom,setZoom]=useState(false)
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  const modal=box.current?.closest('dialog')
  const reset=()=>setZoom(false)
  modal?.addEventListener('close',reset)
  return ()=>modal?.removeEventListener('close',reset)
 },[])
 const label=zoom?tx('Zoom out','缩小','Reducir')[lang]:tx('Zoom in','放大细节','Ampliar')[lang]
 return <div className="detail-zoom" data-zoom={zoom} onTouchStart={e=>{if(zoom)e.stopPropagation()}} onTouchEnd={e=>{if(zoom)e.stopPropagation()}}>
  <div ref={box} className="zoom-window" onClick={e=>{
   const view=e.currentTarget
   const rect=view.getBoundingClientRect()
   const x=e.clientX-rect.left,y=e.clientY-rect.top
   setZoom(!zoom)
   if(!zoom)requestAnimationFrame(()=>view.scrollTo(x*2-rect.width/2,y*2-rect.height/2))
  }}><div>{children}</div></div>
  <button type="button" title={label} aria-label={label} aria-pressed={zoom} onClick={()=>{
   setZoom(!zoom)
   if(!zoom)requestAnimationFrame(()=>{const v=box.current;if(v)v.scrollTo(v.clientWidth/2,v.clientHeight/2)})
  }}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
 </div>
}
