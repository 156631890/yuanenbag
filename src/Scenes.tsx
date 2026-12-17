import {useState} from 'react'
import {tx,type Lang} from './data'
import type {Model} from './mockup'
const root=import.meta.env.BASE_URL+'images/motion/'
// Measured clear tabletop regions on the original location photographs.
const scenes:[string,number,number,number,number][]=[
 ['',0,0,0,0],['01296',420,256,104,164],['01314',420,0,35,190],
 ['01242',420,0,145,108],['01266',310,226,190,84]
]
export const photoURL=(i:number)=>i?root+scenes[i][0]+'.webp':''
export function drawScene(ctx:CanvasRenderingContext2D,img:HTMLImageElement,index:number){
 if(!index)return
 const [,ref,x,y,w]=scenes[index],k=img.naturalWidth/ref
 ctx.drawImage(img,x*k,y*k,w*k,w*k,0,0,900,900)
 const wash=ctx.createLinearGradient(0,0,0,900)
 wash.addColorStop(0,'#0b203129');wash.addColorStop(.67,'#ffffff05');wash.addColorStop(1,'#0b19222e')
 ctx.fillStyle=wash;ctx.fillRect(0,0,900,900)
}
export function Surround({lang,scene,choose,media,watch,load,pack,model,fill}:{lang:Lang;scene:number;choose:(n:number)=>void;media:boolean;watch:()=>void;load:number;pack:boolean;model:Model;fill:(n:number)=>void}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const names=[t('Studio','棚拍','Estudio'),t('Café','咖啡店','Café'),t('Counter','吧台','Barra'),t('Wood','木桌','Madera'),t('Tea','茶饮店','Té')]
 return <section className="surround">
 <div className="ds-top"><b>{t('Scene preview','场景预览','Ambiente')}</b><button onClick={watch}>{media?'3D · 360°':t('▶ Sample films','▶ 实拍视频','▶ Vídeos')}</button></div>
 <div className="locations">{names.map((name,i)=><button key={i} onClick={()=>choose(i)} aria-pressed={!media&&scene===i}><span style={{backgroundImage:i?'url("'+photoURL(i)+'")':'linear-gradient(120deg,#dde9eb,white)'}}/>{name}</button>)}</div>
 {model!=='foil'&&!media&&<>
 <div className="load-buttons">{[t('Empty','空袋','Vacía'),t('Half','半装','Media'),t('Full','满装','Llena'),t('My load','我的试装','Mi carga')].map((v,i)=>i===3&&!pack?null:<button key={i} onClick={()=>fill(i)} aria-pressed={load===i}>{v}</button>)}</div>
 <small>{load===3?t('Using your item dimensions. Confirm with samples.','按试装参数演示，需实物确认。','Según sus medidas. Confirmar con muestra.'):t('Simulated contents and scenery. Capacity requires a sample test.','场景和装载仅供演示，实际容量需试装。','Escena y carga simuladas. Confirmar capacidad con muestra.')}</small>
 </>}
 </section>
}
export function Film({lang,model}:{lang:Lang;model:Model}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const clips=[['02172',t('Cup loading','装杯','Vasos')],['02175',t('Gusset','侧褶','Fuelle')],['01841',t('Lining','内衬','Interior')],['01889',t('Base','底角','Base')],['01860',t('Bakery','烘焙','Panadería')]]
 const [i,pick]=useState(model==='cake'?4:model==='cup'||model==='tote'||model==='coffee'?0:2)
 const src=root+clips[i][0]
 return <div className="studio-film">
 <video key={src} playsInline muted controls preload="metadata" poster={src+'.jpg'} src={src+'.mp4'} aria-label={clips[i][1]}/>
 <div>{clips.map(([,n],j)=><button key={j} aria-pressed={i===j} onClick={()=>pick(j)}>{n}</button>)}</div>
 <small>{t('Factory sample footage · separate from your design','工厂样品实拍 · 与当前定制设计分开展示','Vídeos de muestras · independientes del diseño')}</small>
 </div>
}

export function SectionView({lang,color,finish}:{lang:Lang;color:string;finish:number}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const [spread,S]=useState(72)
 const labels=[finish===2?t('Foil','铝箔外层','Aluminio'):finish?t('Laminated face','覆膜外层','Laminado'):t('Nonwoven','无纺布','No tejido'),t('EPE foam','珍珠棉','Espuma EPE'),t('Reflective lining','反光内衬','Interior reflectante')]
 return <details className="packing material-view">
 <summary>{t('Explore a sample construction','查看示例材料分层','Explorar capas de ejemplo')}</summary>
 <svg viewBox="0 0 410 226" role="img" aria-label={labels.join(' / ')}>
 <defs>
 <linearGradient id="sheet-light"><stop stopColor="#738595"/><stop offset=".28" stopColor="#f5f8fa"/><stop offset=".6" stopColor="#9dabb9"/><stop offset=".83" stopColor="#fff"/><stop offset="1" stopColor="#92a4b5"/></linearGradient>
 <pattern id="fabric-dot" width="5" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#fff" opacity=".42"/></pattern>
 </defs>
 {[2,1,0].map(i=>{
 const y=85+(i-1)*(9+.54*spread),h=i===1?10:3
 return <g key={i} transform={'translate(8 '+y+')'}>
 <path d={'M0 32 L126 65 L230 37 v'+h+' L126 '+(65+h)+' L0 '+(32+h)+'Z'} fill={i===1?'#a9b9c3':'#455b6b'}/>
 <path d="M0 32L100 0L230 37L126 65Z" fill={i===2||finish===2&&i===0?'url(#sheet-light)':i===1?'#fff':color} stroke="#3a505e" strokeWidth=".6"/>
 <path d="M0 32L100 0L230 37L126 65Z" fill="url(#fabric-dot)"/>
 <path d={'M186 32 L232 32 L255 '+(32+(i-1)*(56-9-.54*spread))} stroke="#317c86" fill="none"/>
 <text x="261" y={37+(i-1)*(56-9-.54*spread)} fill="#15394d" fontSize="13" fontWeight="600">{labels[i]}</text>
 </g>})}</svg>
 <input aria-label={t('Layer spacing','分层间距','Separación')} type="range" min={0} max={100} value={spread} onChange={e=>S(+e.target.value)}/>
 <small>{t('Illustrative stack. Confirm material and thickness by sample.','结构示意，材料组合与厚度以打样为准。','Ejemplo. Confirmar materiales y espesor con muestra.')}</small>
 </details>
}
