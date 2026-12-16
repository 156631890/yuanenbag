import {useState} from 'react'
import {ArrowLeft,ArrowRight,Play} from 'lucide-react'
import {tx,type Lang} from './data'
import {responsiveImage} from './responsive-images'

const stops=[
 ['floor',tx('Workshop','车间全景','Taller'),tx('Look across the production floor. The overhead frames guide material between rollers on each line.','从高处看制袋车间，卷材沿上方的走料架进入各条产线。','Desde arriba se ven las guías que conducen el material entre los rodillos de cada línea.')],
 ['stock',tx('Roll storage','卷材存放','Bobinas'),tx('Rows of white rolls await processing. Roll width affects how many panels fit across a sheet.','白色卷材分排码放。卷材的幅宽会影响一排能裁出多少块袋面。','Las bobinas blancas esperan su turno. El ancho determina cuántas piezas caben en una fila.')],
 ['laminate',tx('Sheet line','片材加工','Láminas'),tx('Follow the material from the supply roll along the processing line. The rollers keep the sheet moving in a straight path.','从放卷端沿加工线观察，片材经过导辊，平整地送往下一工位。','Siga la lámina desde la bobina de alimentación. Los rodillos la guían hacia la siguiente estación.')],
 ['print',tx('Printing','印刷工位','Impresión'),tx('The film travels through the press before cutting. The artwork must line up with the folds of the finished bag.','膜材经过印刷机后再裁切。排版时需要把图案位置与成品折边对齐。','La película pasa por la prensa antes del corte. El diseño debe coincidir con los pliegues de la bolsa.')],
 ['forming',tx('Converting','制袋出料','Confección'),tx('Watch the cut pieces leave the machine. A flat piece is easier to inspect along the edges before packing.','观察裁好的袋片从机组送出。包装前将袋片平放，方便检查边缘。','Las piezas cortadas salen de la máquina. En plano se pueden revisar los bordes antes de embalar.')],
 ['gauge',tx('Thickness check','厚度检查','Espesor'),tx('Here the gauge measures a sample of the finished laminate. Agree on the layer and measuring method when comparing specifications.','图中用量具测量一片复合材料。对比规格时先明确测量哪一层、采用什么方法。','El instrumento mide una muestra del laminado. Para comparar especificaciones, acuerde la capa y el método de medición.')],
 ['wrap',tx('Packing','打包封装','Embalaje'),tx('The team wraps the bundles and secures the edges. Confirm the pack quantity and dimensions before booking freight.','工人包好成品并封住边缘。核算运费前请确认每包数量和外包装尺寸。','El equipo envuelve los bultos y cierra los bordes. Confirme cantidades y medidas antes de contratar el transporte.')],
 ['store',tx('Warehouse','成品仓储','Almacén'),tx('Packed goods line both sides of the aisle. Keep the size and artwork reference on each order when arranging a repeat run.','成品包件沿通道两侧存放。复购时请提供上次的尺寸和印稿版本，方便核对。','Los bultos se apilan a ambos lados del pasillo. Conserve la medida y la versión del diseño para repetir un pedido.')],
 ['dock',tx('Dispatch','装车发运','Expedición'),tx('The loading area is the last stop on our tour. Share a destination and order quantity to discuss shipping.','参观的最后一站是装车区。提供目的地和订购数量后，可进一步确认运输方案。','La visita termina en la zona de carga. Indique el destino y la cantidad para consultar el transporte.')]
] as const

export default function FactoryTour({lang}:{lang:Lang}){
 const [step,go]=useState(0)
 const [watch,setWatch]=useState(false)
 const [key,title,copy]=stops[step]
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 function open(i:number){setWatch(false);go((i+stops.length)%stops.length)}
 return <section className="tour" id="tour" aria-label={t('Factory tour','工厂参观','Visita a la fábrica')}>
  <div className="tour-display">
   <div className="tour-image">
    {stops.map(([id,name],i)=>{
     const file='images/tour/'+id+'.webp'
     return <img key={id} hidden={i!==step||watch} src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:800px) 95vw, (max-width:1550px) 60vw, 940px')} loading={i?'lazy':'eager'} alt={name[lang]}/>
    })}
    {watch?<video key={key} autoPlay controls playsInline muted aria-label={title[lang]} src={import.meta.env.BASE_URL+'images/tour/'+key+'.mp4'} onEnded={()=>setWatch(false)}/>:key!=='gauge'&&<button type="button" onClick={()=>setWatch(true)}><Play size={17} fill="currentColor"/>{t('Play clip','播放实拍','Ver vídeo')}</button>}
   </div>
   <div className="tour-note">
    <div className="design-label">{t('Factory tour','工厂参观','Visita')} · 0{step+1} / 09</div>
    <div aria-live="polite"><h2>{title[lang]}</h2><p>{copy[lang]}</p></div>
    <div className="tour-steps"><button aria-label={t('Previous stop','上一站','Anterior')} onClick={()=>open(step-1)}><ArrowLeft size={20}/></button>
     <button onClick={()=>open(step+1)}>{step===8?t('Start again','回到起点','Volver al inicio'):t('Next stop','下一站','Siguiente')} <ArrowRight size={18}/></button></div>
   </div>
  </div>
  <div className="tour-index">{stops.map(([id,name],i)=><button key={id} aria-pressed={i===step} onClick={()=>open(i)}><span>0{i+1}</span>{name[lang]}</button>)}</div>
 </section>
}
