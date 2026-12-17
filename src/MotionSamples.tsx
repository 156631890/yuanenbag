import {useState} from 'react'
import {tx,type Lang} from './data'
import {href} from './routes'
import {responsiveImage} from './responsive-images'

const samples=[
 ['01922','food-service',tx('Black & olive','黑色与橄榄绿','Negro y oliva'),tx('Compare gold lettering on two different backgrounds. Notice how the black handles blend into one bag and stand out on the other.','对比两种底色上的金色图案。同样的黑提带，在黑色袋身上融为一体，在绿色袋身上则形成反差。','Compare las letras doradas sobre dos fondos. Las asas negras se funden con una bolsa y contrastan con la otra.')],
 ['01892','bakery',tx('Bakery side fold','烘焙袋侧折','Fuelle de panadería'),tx('Watch the bag turn from the printed front to the side fold. Leave space between the bread illustration and the crease.','从正面转到侧面，看面包图案与折线的距离。排版时给侧折留出空间。','Observe el giro desde el frontal hasta el fuelle. Deje margen entre el dibujo y el pliegue.')],
 ['01779','delivery',tx('Handle colours','提带配色','Colores de asas'),tx('Compare the same pale handles against several panel colours before choosing a combination for your sample.','把浅色提带和不同颜色的袋身放在一起对照，再决定样袋的配色组合。','Compare las asas claras con varios colores de fondo antes de elegir la combinación de su muestra.')]
] as const
export default function MotionSamples({lang}:{lang:Lang}){
 const [active,set]=useState(0)
 const [id,format,title,text]=samples[active]
 const path=import.meta.env.BASE_URL+'images/folio/'
 return <section className="print-reels" id="print-films">
  <video key={id} muted controls playsInline preload="none" aria-label={title[lang]} poster={path+id+'.webp'} src={path+id+'.mp4'}/>
  <div><h2>{tx('Samples in motion','实拍样袋短片','Muestras en vídeo')[lang]}</h2>
   <div className="reel-nav">{samples.map(([file,,label],i)=><button type="button" key={file} aria-pressed={active===i} onClick={()=>set(i)}><img loading="lazy" alt="" src={path+file+'.webp'} {...responsiveImage('images/folio/'+file+'.webp','100px')}/>{label[lang]}</button>)}</div>
   <p aria-live="polite">{text[lang]}</p><a href={href('/products/self-seal-non-woven-'+format+'-bags/',lang)}>{tx('View similar product','查看相近产品','Ver producto similar')[lang]} ↗</a>
  </div>
 </section>
}
