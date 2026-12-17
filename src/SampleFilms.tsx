import {responsiveImage} from './responsive-images'
import {useState} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {tx,type Lang} from './data'
import {href} from './routes'

const features=[
 ['01785',tx('Handle attachment','提带连接','Asas'),tx('Check where the handle meets the outer panel. Test the grip with the bag filled to its intended weight.','看提带与袋身的连接位置。装入预期重量后，再检查提握是否舒适。','Compruebe la unión de las asas con el cuerpo y pruebe el agarre con el peso previsto.')],
 ['01841',tx('Inner lining','内衬结构','Forro interior'),tx('Open the bag fully to check the lining at the corners. Leave room for the lid and the top fold.','完全撑开袋口，检查四角内衬。为盒盖和封口折边留出空间。','Abra la bolsa para revisar las esquinas del forro. Reserve espacio para la tapa y el pliegue de cierre.')],
 ['01930',tx('Base folds','袋底折角','Pliegues de la base'),tx('Unfold the base and set the filled bag on a flat surface. Check that the corners sit evenly around your packaging.','展开袋底，装好产品后放在平面上，确认四角舒展、底部平稳。','Despliegue la base y apoye la bolsa llena en una superficie plana. Compruebe que las esquinas asienten bien.')]
] as const
export default function SampleFilms({lang}:{lang:Lang}){
 const [index,select]=useState(0)
 const [file,name,copy]=features[index]
 const root=import.meta.env.BASE_URL+'images/collection17/'
 const t=(en:string,zh:string,es:string)=>tx(en,zh,es)[lang]
 return <section className="sample-films" id="construction">
  <div className="sample-film-copy">
   <h2>{t('A closer look at the bag','样袋工艺近看','Detalles de la bolsa')}</h2>
   <p>{t('Reference clips from our nonwoven range. Confirm the construction on your sample.','以下为无纺布系列样袋实拍，具体结构以确认样为准。','Vídeos de nuestra gama no tejida. Confirme la estructura en su muestra.')}</p>
   <div className="film-choice">{features.map(([id,label],i)=><button key={id} type="button" aria-pressed={i===index} onClick={()=>select(i)}><span>0{i+1}</span>{label[lang]}</button>)}</div>
   <p aria-live="polite">{copy[lang]}</p>
   <a className="text-link" href={href('/about/',lang)+'#process-films'}>{t('See the production process','查看生产工序','Ver el proceso de producción')}<ArrowUpRight size={16}/></a>
  </div>
  <div className="film-display">
   <video key={file} playsInline muted controls preload="none" aria-label={name[lang]} poster={root+file+'.webp'} src={root+file+'.mp4'}/>
   <div>{features.map(([id,label],i)=>i===index?null:<button type="button" key={id} onClick={()=>select(i)} aria-label={label[lang]}><img loading="lazy" src={root+id+'.webp'} {...responsiveImage('images/collection17/'+id+'.webp','(max-width:760px) 28vw, 170px')} alt=""/><span>0{i+1}</span></button>)}</div>
  </div>
 </section>
}
