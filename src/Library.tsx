import {useState} from 'react'
import {type Lang,tx} from './data'
import {href} from './routes'
import {responsiveImage} from './responsive-images'
import './planner.css'
const media=[["foil-facing", "images/factory/2026/silver-roll.webp", "foil-insulated-box-liners"], ["epe-foam", "images/factory/plant16/measure.webp", "epe-foam-foil-insulation-rolls"], ["nonwoven-fabric", "images/factory/2026/taizhou-materials.webp", "self-seal-non-woven-milk-tea-bags"], ["bubble-insulation", "images/factory/2026/customization-insulation-processing.webp", "foil-bubble-insulation-rolls"], ["lamination-coating", "images/factory/plant16/laminate.webp", "self-seal-non-woven-food-service-bags"], ["printing-branding", "images/factory/plant16/print-roll.webp", "self-seal-non-woven-delivery-bags"], ["bag-making-sealing", "images/factory/2026/outfeed-line.webp", "machine-formed-gusseted-foil-bags"], ["quality-control", "images/factory/plant16/segregation.webp", "segmented-ice-sheets"]]
export default function Library({lang}:{lang:Lang}){
 const [pair,P]=useState([0,1])
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const topics=[
 [t('Foil facing','铝箔面层','Cara aluminizada'),t('Check which side faces the load and inspect the folds for cracks.','确认与货物接触的面，检查折角有无开裂。','Confirme la cara interior y revise grietas en los pliegues.')],
 [t('EPE foam','珍珠棉','Espuma EPE'),t('Compare thickness before and after compression in the packed box.','对比装箱受压前后的厚度。','Compare el espesor antes y después de comprimir la caja.')],
 [t('Nonwoven fabric','无纺布','Tejido no tejido'),t('Match the fabric weight and test the handle with a full load.','核对克重，满载试提检查提手。','Confirme el gramaje y pruebe las asas con carga.')],
 [t('Bubble insulation','气泡隔热层','Burbuja aislante'),t('Fold a sample around the box and check corner clearance.','沿箱体折包，检查角位余量。','Envuelva la caja y compruebe la holgura en las esquinas.')],
 [t('Lamination','覆膜复合','Laminación'),t('Bend the sample and inspect the edges for separation.','弯折样片，检查边缘是否分层。','Doble la muestra y compruebe si se separan las capas.')],
 [t('Printing','印刷','Impresión'),t('Review logo position against the seam on a folded sample.','在成型样袋上核对标志与接缝的距离。','Revise la distancia del logotipo a la costura en la bolsa.')],
 [t('Sealing','制袋封合','Sellado'),t('Measure the opening between seals with the actual load.','用实物试装，测量两侧封边之间的净开口。','Mida la abertura entre sellos con el producto real.')],
 [t('Quality checks','质量检查','Control de calidad'),t('Keep an approved sample to compare dimensions, finish and packing.','保留签样，核对尺寸、表面和包装方式。','Conserve la muestra para verificar medidas, acabado y embalaje.')]]
 return <section className="planner"><div className="container">
 <div className="pl-head"><span>YUANEN / 01 — 08</span><a href={href('/configure/',lang)}>{t('Product finder','在线选型','Selector')} →</a></div>
 <h1>{t('Materials & processes','材料与工艺中心','Materiales y procesos')}</h1>
 <p>{t('Select two topics to compare sample checks.','选择两项，对照查看打样检查要点。','Elija dos temas para comparar las pruebas.')}</p>
 <div className="pl-tabs">{topics.map(([name],i)=><button key={i} aria-pressed={pair.includes(i)} onClick={()=>P(pair.includes(i)?pair.filter(v=>v!==i):[...pair.slice(-1),i])}>{name}</button>)}</div>
 <div className="pl-pair">{pair.map(i=>{
 const [slug,file,bag]=media[i]
 return <article key={i} className="pl-panel"><img alt={topics[i][0]} src={import.meta.env.BASE_URL+file} {...responsiveImage(file,'(max-width:760px) 88vw, 42vw')}/><h2>0{i+1}　{topics[i][0]}</h2><p>{topics[i][1]}</p>
 <div className="pl-tabs"><a className="pl-link" href={href('/configure/',lang)+'?bag='+bag}>{t('Configure related product','配置关联产品','Configurar producto')} →</a>{lang==='en'&&<a href={href('/materials/'+slug+'/',lang)}>Read guide ↗</a>}</div></article>})}</div></div></section>
}
