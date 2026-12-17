import {href} from './routes'
import {responsiveImage} from './responsive-images'
import {useState} from 'react'
import {ArrowRight} from 'lucide-react'
import {tx,type Lang} from './data'
const stages=[
 ['02427',tx('Sheet feed','片材走料','Avance de lámina'),tx('Watch the surface move past the guide. Ask for a material sample to check texture and flexibility.','观察片材通过导向位置时的表面纹路。可索取材料样品核对手感和柔韧性。','Observe la lámina en la guía. Pida una muestra para comprobar la textura y la flexibilidad.')],
 ['02869',tx('Print pass','印刷走位','Pasada de impresión'),tx('Follow the carriage across the sheet. Before a print run, check artwork scale and placement on the sample.','观察机头横向移动。正式印刷前，在样袋上核对图案尺寸和位置。','Siga el cabezal sobre la lámina. Compruebe escala y posición del diseño en la muestra.')],
 ['01845',tx('Bag forming','制袋加工','Confección'),tx('The machine head travels over the sheet. Confirm fold positions and the usable opening on a finished sample.','机头沿导轨运行。请在成品样袋上复核折边位置和有效开口。','El cabezal recorre la lámina. Verifique los pliegues y la abertura útil en una muestra terminada.')],
 ['02866',tx('Thickness check','厚度测量','Medición'),tx('The gauge reading applies only to this sample. Agree the test points and tolerances for your order before production.','测厚仪读数仅代表画面中的样品。量产前需明确测量位置和允许公差。','La lectura solo corresponde a esta muestra. Acuerde puntos de medición y tolerancias antes de producir.')],
 ['02490',tx('Bundling','成品捆扎','Agrupado'),tx('See how flat bags are grouped for handling. Specify your preferred count per bundle when requesting a quote.','观察折平后的袋子如何整理、捆扎。询价时可注明每捆希望装多少只。','Vea cómo se agrupan las bolsas plegadas. Indique la cantidad deseada por paquete.')],
 ['01824',tx('Outer packing','外包装封包','Embalaje'),tx('The outer package is sealed with tape. Share carton or marking requirements with your enquiry.','工人用胶带封包。询价时可提出外箱和唛头要求。','Se cierra el embalaje con cinta. Indique los requisitos de cajas o marcas en su consulta.')],
 ['02292',tx('Warehouse','仓储周转','Almacén'),tx('Packed goods are arranged in the warehouse. Confirm the pack count and how you want different designs separated.','成品封包后在仓库整理码放。不同图案的分装方式和每包数量需要单独确认。','Los paquetes se organizan en el almacén. Confirme las cantidades y la separación por diseño.')],
 ['02330',tx('Loading bay','装货区域','Zona de carga'),tx('The loading area connects the workshop to vehicle collection. Share the delivery city and shipping requirements for a freight estimate.','画面为车间外的车辆交接区域。提供目的城市和运输要求，便于核对运费。','La zona de carga comunica el taller con los vehículos. Indique ciudad y condiciones de entrega para estimar el transporte.')]
] as const
export default function ProcessFilms({lang}:{lang:Lang}){
 const [step,setStep]=useState(0)
 const [id,name,note]=stages[step]
 const portrait=['01824','01845','02866'].includes(id)
 const path=import.meta.env.BASE_URL+(['02427','02869','02490'].includes(id)?'images/showroom/':'images/collection17/')
 return <><section id="process-films" className="process-sequence">
   <div className="process-title"><h2>{tx('On the factory floor','车间工序实拍','En el taller')[lang]}</h2><span aria-hidden="true">0{step+1} / 08</span></div>
   <div className="process-steps">{stages.map(([code,label],i)=><button type="button" key={code} aria-pressed={i===step} onClick={()=>setStep(i)}><span>0{i+1}</span>{label[lang]}</button>)}</div>
   <div className="process-scene">
    <div className={portrait?'process-screen portrait-stage':'process-screen'} style={portrait?{backgroundImage:'url('+path+id+'.webp)'}:undefined}>
     {id==='02866'?<img src={path+id+'.webp'} alt={name[lang]} loading="lazy"/>:
       <video key={id} muted playsInline controls preload="none" aria-label={name[lang]} poster={path+id+'.webp'} src={path+id+'.mp4'}/>}
    </div>
    <div className="process-text" aria-live="polite"><h3>{name[lang]}</h3><p>{note[lang]}</p>
     <button type="button" onClick={()=>setStep((step+1)%stages.length)}>{stages[(step+1)%stages.length][1][lang]} <ArrowRight size={17}/></button>
    </div>
   </div>
 </section>
 <section id="dispatch" className="dispatch"><img loading="lazy" src={import.meta.env.BASE_URL+'images/collection17/02508.webp'} {...responsiveImage('images/collection17/02508.webp','(max-width:760px) 95vw, 630px')} alt={tx('Packed goods in the warehouse','成品仓库通道','Pasillo del almacén')[lang]}/><div><h2>{tx('Plan your shipment','出货前核对','Planifique el envío')[lang]}</h2><ul>{[tx('Quantity per design and per pack','各款数量与每包件数','Cantidad por diseño y paquete'),tx('Carton dimensions and shipping marks','外箱尺寸及唛头','Dimensiones y marcas de las cajas'),tx('Delivery city, postal code and target date','收货城市、邮编及期望到货日','Ciudad, código postal y fecha prevista')].map(label=><li key={label.en}>{label[lang]}</li>)}</ul><a className="button primary" href={href('/contact/',lang)}>{tx('Discuss shipping','咨询出货安排','Consultar el envío')[lang]}</a></div></section></>
}
