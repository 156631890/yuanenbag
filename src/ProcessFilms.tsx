import {useState} from 'react'
import {ArrowRight} from 'lucide-react'
import {tx,type Lang} from './data'
const stages=[
 ['02427',tx('Sheet feed','片材走料','Avance de lámina'),tx('Watch the surface move past the guide. Ask for a material sample to check texture and flexibility.','观察片材通过导向位置时的表面纹路。可索取材料样品核对手感和柔韧性。','Observe la lámina en la guía. Pida una muestra para comprobar la textura y la flexibilidad.')],
 ['02869',tx('Print pass','印刷走位','Pasada de impresión'),tx('Follow the carriage across the sheet. Before a print run, check artwork scale and placement on the sample.','观察机头横向移动。正式印刷前，在样袋上核对图案尺寸和位置。','Siga el cabezal sobre la lámina. Compruebe escala y posición del diseño en la muestra.')],
 ['02490',tx('Bundling','成品捆扎','Agrupado'),tx('See how flat bags are grouped for handling. Specify your preferred count per bundle when requesting a quote.','观察折平后的袋子如何整理、捆扎。询价时可注明每捆希望装多少只。','Vea cómo se agrupan las bolsas plegadas. Indique la cantidad deseada por paquete.')]
] as const
export default function ProcessFilms({lang}:{lang:Lang}){
 const [step,setStep]=useState(0)
 const [id,name,note]=stages[step]
 const path=import.meta.env.BASE_URL+'images/showroom/'
 return <section id="process-films" className="process-films">
  <div className="process-menu"><h2>{tx('On the factory floor','车间工序实拍','En el taller')[lang]}</h2>
   {stages.map(([code,label],i)=><button type="button" key={code} aria-pressed={i===step} onClick={()=>setStep(i)}><span>0{i+1}</span>{label[lang]}<ArrowRight size={18}/></button>)}
   <p aria-live="polite">{note[lang]}</p>
  </div>
  <video key={id} muted playsInline controls preload="none" aria-label={name[lang]} poster={path+id+'.webp'} src={path+id+'.mp4'}/>
 </section>
}
