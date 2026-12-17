import {useState} from 'react'
import {ArrowUpRight, Plus, Minus} from 'lucide-react'
import {tx,type Lang} from './data'
import {href} from './routes'
import {responsiveImage} from './responsive-images'

type Props = {lang:Lang}
const media = (name:string) => import.meta.env.BASE_URL+'images/showroom/'+name

export function LineFilm({lang,full=false}:Props & {full?:boolean}){
  const [clip,choose]=useState(0)
  const file=import.meta.env.BASE_URL+'images/colour-room/'
  const clips=[
    [media('line.mp4'),import.meta.env.BASE_URL+'images/factory/2026/outfeed-line.webp',tx('Overview','全流程','Recorrido')[lang]],
    [file+'02370.mp4',file+'02637.webp',tx('Workstation','出料工位','Estación')[lang]],
    [file+'02324.mp4',file+'02663.webp',tx('Outfeed','辊道出料','Salida')[lang]],
  ]
  const title=tx('From rolls to finished bags','从卷材到成袋','De la bobina a la bolsa')[lang]
  const text=tx('A silent tour of the workshop, the rollers and the collection of foil bags at the end of the line.','无声实拍，依次展示车间、卷材过辊、铝箔袋出料与收袋。','Vídeo sin sonido del taller, los rodillos y la recogida de bolsas de aluminio al final de la línea.')[lang]
  return <figure className={'line-film'+(full?' line-film-wide':'')} id="production-film">
    <div className="line-view"><video key={clip} controls playsInline muted preload="none" width="1280" height="720" aria-label={clips[clip][2]} poster={clips[clip][1]} src={clips[clip][0]}/>
     <div className="line-choices">{clips.map((c,i)=><button key={c[0]} type="button" aria-pressed={clip===i} onClick={()=>choose(i)}>{c[2]}</button>)}</div>
    </div>
    <figcaption><strong>{title}</strong><span>{text}</span></figcaption>
  </figure>
}

const work=[
  ['tea','self-seal-non-woven-milk-tea-bags',tx('Colours at the counter','门店里的杯袋配色','Colores en el mostrador'),tx('Compare the contrast of a simple mark on blue with a larger illustration on yellow.','对比蓝色袋面上的简洁标志与黄色袋面上的大幅插画。','Compare el símbolo sobre azul con la ilustración de mayor tamaño sobre amarillo.')],
  ['range','self-seal-non-woven-food-service-bags',tx('Takeaway in three sizes','餐饮外卖 · 三种尺寸','Comidas en tres tamaños'),tx('Three widths carry the same brush lettering. A dark base and matching handles frame the design.','三种宽度沿用同一组书法字，深色底边和提手上下呼应。','Tres anchos conservan la misma caligrafía, con asas y base oscuras.')],
  ['counter','self-seal-non-woven-delivery-bags',tx('At the pickup counter','门店取餐场景','En el mostrador'),tx('A yellow panel makes the black lettering easy to spot when several orders stand side by side.','多份订单并排摆放时，黄色袋面上的黑色文字仍然醒目。','El fondo amarillo destaca las letras negras entre varios pedidos.')],
] as const

export function Portfolio({lang,inset=false}:Props & {inset?:boolean}){
  return <section className={'projects'+(inset?'':' container')} id="projects">
    <div className="design-label">{tx('Project gallery','定制案例','Proyectos')[lang]}</div>
    <div className="project-row"><h2>{tx('Printed bags in use','从袋样到门店','Bolsas impresas en uso')[lang]}</h2><a href={href('/cases/',lang)}>{tx('All projects','全部案例','Todos los proyectos')[lang]} ↗</a></div>
    <div className="project-list">{work.map(([photo,slug,title,body])=>{
      const file=(photo==='tea'?'images/tour/':'images/showroom/')+photo+'.webp'
      return <a key={photo} href={href('/products/'+slug+'/',lang)}>
        <div><img src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width: 680px) 92vw, (max-width: 1500px) 31vw, 450px')} alt={title[lang]} loading="lazy"/></div>
        <h3>{title[lang]}<ArrowUpRight size={21} aria-hidden/></h3>
        <p>{body[lang]}</p>
        <span className="project-link">{tx('Explore a similar bag','查看相近袋型','Ver bolsa similar')[lang]}</span>
      </a>
    })}</div>
  </section>
}

const samplePhotos=[
  'editorial/2026-11-06-guide-cover-revisions/tote-handle-drop-measurement-reference',
  'factory/plant16/laminate','factory/plant16/printline','showroom/range','factory/plant16/outfeed'
]
const plan=[
  [tx('Size & fit','尺寸与装载','Medidas y ajuste'),tx('Measure the widest point of the filled box or tray, including the lid. Leave room above it for the closure.','测量装满后连盖的最大长宽高，并在顶部为封口留出空间。','Mida el envase lleno con tapa y deje espacio para el cierre.')],
  [tx('Materials','面料与保温层','Materiales'),tx('Tell us the load, journey time and whether the bag will be reused. Compare foil, foam and fabric samples.','提供装载重量、配送时间和使用次数，对比铝膜、发泡层和外层面料。','Indique peso, duración del viaje y frecuencia de uso para comparar lámina, espuma y tejido.')],
  [tx('Print placement','印刷位置','Ubicación del diseño'),tx('Mark the front and back artwork. Check the space between the handles, side folds and seams.','标明正反面图案，核对提手、侧折与接缝之间的可印区域。','Marque el diseño en ambas caras y revise asas, pliegues y costuras.')],
  [tx('Sample approval','样袋确认','Aprobación de muestra'),tx('Load the sample with the actual contents. Check the base, grip, closure and colour in daylight.','用实际货物试装，核对袋底、提手、封口，并在自然光下确认颜色。','Pruebe la muestra con el contenido real y revise base, asas, cierre y color a la luz del día.')],
  [tx('Production','批量生产','Producción'),tx('Confirm quantities by size, the approved sample and carton packing before the production run.','量产前按规格确认数量、签样版本及装箱方式。','Confirme cantidades por tamaño, muestra aprobada y embalaje antes de fabricar.')],
] as const
export function SamplePlan({lang}:Props){
  const [active,setActive]=useState(0)
  return <section className="sample-plan">
    <div><div className="design-label">YUANEN / OEM</div><h2>{tx('Plan your sample','准备定制样袋','Prepare su muestra')[lang]}</h2>
    <div className="plan-photo">{samplePhotos.map((name,i)=>{
      const file='images/'+name+'.webp'
      return <img key={name} src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 86vw, 35vw')} alt={plan[i][0][lang]} loading="lazy" hidden={Math.max(active,0)!==i}/>
    })}</div>
    <a className="text-link"  href={href('/contact/',lang)}>{tx('Send your specifications','提交定制需求','Enviar especificaciones')[lang]} <ArrowUpRight size={18}/></a></div>
    <div>{plan.map(([title,body],i)=><div className="plan-row" key={i}>
      <button type="button" aria-expanded={active===i} aria-controls={'plan-'+i} onClick={()=>setActive(active===i?-1:i)}>
        <span>0{i+1}</span>{title[lang]}{active===i?<Minus size={18}/>:<Plus size={18}/>}
      </button>
      <p hidden={active!==i} id={'plan-'+i}>{body[lang]}</p>
    </div>)}</div>
  </section>
}
