import {tx,type Lang} from './data'
import type {ProductFamily} from './product-classification'

const body='#cde6f8',edge='#72b1de',lid='#edf8ff',ink='#22557b',accent='#efa932'
function Tote({box}:{box:boolean}){
 return <>
  <path fill={edge} d="M143 104V77Q143 32 187 32T231 77V121H218V77Q218 45 187 45T156 77V110Z"/>
  <path fill={lid} d="M72 115 140 85 328 105 261 137Z"/>
  <path fill={edge} d="M261 137 328 105 324 235 257 271Z"/>
  <path fill={body} d="M72 115 261 137 257 271 76 244Z"/>
  <path fill="none" strokeDasharray="4 4" d="M76 232 257 259 324 224"/>
  {box?<><path fill="#fff" d="M72 115 261 137 328 105V118L261 150 72 128Z"/><path d="m240 139 6 12-7 4-5-12Z" fill={accent}/></>:<path fill="none" d="M294 123 293 211 257 271M293 211 324 235"/>}
  <path fill={ink} d="M112 158V104Q112 56 160 60T208 112V169L193 167V112Q193 78 160 75T127 104V160Z"/>
  <path stroke="#fff" d="m114 139 11 16m0-15-11 14m81-7 11 17m0-15-11 13"/>
  <path fill="none" d="M73 268 256 295M72 262V274M256 288V300M52 113V241M46 113H58M46 241H58"/>
 </>
}
function Pouch({ice}:{ice:boolean}){
 return <>
  <path fill={body} d="M100 44Q186 51 300 44L293 153 301 268Q192 262 100 268L107 150Z"/>
  <path fill={lid} d="M115 65H285Q269 156 284 247H117Q130 153 115 65Z"/>
  <path d="M106 52H294M106 259H294" strokeDasharray="3 3" />
  {ice?<>{[0,1,2].map(n=><rect key={n} fill={edge} x="135" y={78+n*54} width="130" height="45" rx="14"/>)}</>:<>
  <path fill={edge} d="M100 44 130 21H309L300 44Z"/><path stroke={accent} strokeWidth="6" d="M127 34H292"/>
  <path d="m149 208 76-106m-54 106 76-106" opacity=".35"/></>}
 </>
}
function Liner(){
 return <>
  <path fill={lid} d="M55 105 198 49 345 105 199 167Z"/>
  <path fill={edge} d="M63 108 198 58 198 178 63 225Z"/>
  <path fill={body} d="M198 58 338 108 337 223 198 178Z"/>
  <path fill={lid} d="M55 105 199 167 345 105V226L199 287 55 226Z"/>
  <path fill={body} d="M199 167 345 105V226L199 287Z"/>
  <path fill={edge} d="M55 105 199 167 345 105 360 137 200 202 38 135Z"/>
  <path fill="none" strokeDasharray="5 4" d="M66 150V218L190 270M331 151V217L212 269"/>
 </>
}
function Roll(){
 return <>
  <path fill={lid} d="M57 170 188 223 338 160 211 112Z"/>
  <path fill={edge} d="M57 114A55 73 0 0 1 126 45L301 108 254 249 83 185Q52 172 57 114Z"/>
  <ellipse cx="276" cy="179" rx="57" ry="73" fill={lid}/>
  {[47,36,25,15].map(r=><ellipse key={r} cx="276" cy="179" rx={r} ry={r*1.28} fill={r===15?ink:'none'}/>)}
  <path fill={body} d="M58 138Q79 193 133 157L155 145 310 208 234 280 55 214Z"/>
  <path fill="none" stroke={accent} strokeWidth="4" d="M58 209 234 275"/>
 </>
}
const pins:Record<ProductFamily,number[][]>={
 takeaway:[[156,270],[167,203],[202,131]],coolers:[[156,270],[167,203],[238,142]],
 foil:[[103,153],[202,159],[245,36]],ice:[[105,147],[199,153],[263,256]],
 'liners-covers':[[199,266],[121,200],[279,151]],rolls:[[280,179],[137,186],[214,265]]
}
export default function Diagram({family,lang,labels,index,choose}:{family:ProductFamily;lang:Lang;labels:string[];index:number;choose:(n:number)=>void}){
 return <div className="diagram">
  <div className="drawing">
   <svg viewBox="0 0 400 320" fill="none" stroke={ink} strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    {family==='rolls'?<Roll/>:family==='liners-covers'?<Liner/>:family==='ice'||family==='foil'?<Pouch ice={family==='ice'}/>:<Tote box={family==='coolers'}/>}
   </svg>
   {pins[family].map(([x,y],i)=><button key={i} style={{left:x/4+'%',top:y/3.2+'%'}} aria-pressed={index===i} onClick={()=>choose(i)} aria-label={labels[i]}>{i+1}</button>)}
  </div>
  <small>{tx('Example construction · check the selected model','同类结构示意，具体以选定款式为准','Esquema orientativo · confirme el modelo')[lang]}</small>
 </div>
}
