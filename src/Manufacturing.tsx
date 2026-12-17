import {tx,type Lang} from './data'
import {href} from './routes'
import {responsiveImage} from './responsive-images'


export const scale=tx(
 'Our factories in Wenzhou and Taizhou occupy 28,800 m² in total. We have over 200 team members, a daily capacity of 3 million pieces and a typical inventory of 50 million units across all product lines. Availability and lead time depend on the specifications.',
 '远恩在浙江温州和台州设有工厂，总占地面积 28,800 平方米，团队超过 200 人。两地综合日产能为 300 万件，各品类常备库存合计 5,000 万件。具体款式的库存与交期请按规格确认。',
 'Nuestras fábricas en Wenzhou y Taizhou ocupan en total 28.800 m². Contamos con más de 200 personas, una capacidad diaria de 3 millones de unidades y existencias habituales de 50 millones de unidades entre todas las líneas. La disponibilidad y los plazos dependen de las especificaciones.'
)
import {equipment} from './plant-summary'
export {equipment}
export const planning=tx(
 'We use an ERP system to coordinate materials, production runs and dispatch. For split deliveries, specify the quantity, destination and requested arrival date for each shipment.',
 '我们通过 ERP 系统协调备料、排产和发货。如需分批交付，请分别注明每批数量、收货地点和期望到货日期。',
 'Coordinamos los materiales, la producción y los envíos mediante un sistema ERP. Para entregas parciales, indique la cantidad, el destino y la fecha de recepción deseada de cada envío.'
)
const foil={
 file:'laminate',
 alt:tx('Roll material feeding through a laminating machine','覆膜机组上的卷材沿导辊走料','Bobina de material que pasa por los rodillos de la laminadora'),
 heading:tx('Foil packaging plant','铝箔保温袋工厂','Planta de envases de aluminio'),
 body:tx('Around 20 machines handle insulation production, material reversing, lamination, bag making and granulation. For a new bag, we first check the layer order, foil orientation and finished dimensions.',
 '约 20 台主要设备，包括制棉机、反转机、覆膜机、制袋机和造粒机。新款制袋前，先核对材料层次、膜面朝向和成品尺寸。',
 'Unas 20 máquinas permiten producir el aislante, invertir el material, laminar, fabricar bolsas y granular. Para cada modelo nuevo comprobamos el orden de las capas, la orientación de la lámina y las medidas finales.')
}
const fabric={
 file:'printline',
 alt:tx('Printing units and roll feed along the workshop aisle','印刷机组、卷材进料端与操作通道','Unidades de impresión y entrada de bobinas junto al pasillo del taller'),
 heading:tx('Nonwoven bag plant','无纺布袋工厂','Planta de bolsas de tejido no tejido'),
 body:tx('Around 10 machines cover extrusion coating, conventional and digital printing, and bag making. We compare printing options using your artwork, print area, fabric colour and quantity per design.',
 '约 10 台主要设备，包括淋膜机、印刷机、制袋机和数码印刷机。根据图稿、印刷面积、布料底色和每款数量选择印刷方案。',
 'Unas 10 máquinas se destinan al recubrimiento por extrusión, la impresión convencional y digital y la fabricación de bolsas. Para elegir la impresión valoramos el diseño, el área impresa, el color del tejido y la cantidad por modelo.')
}
const checks=[
 {file:'measure',heading:tx('Material thickness','材料测厚','Espesor del material'),
 alt:tx('A thickness gauge on a foil laminate sample','用测厚仪测量银色复合材料','Medición del espesor de una muestra laminada'),
 body:tx('Compare the same layers at the same point on each sample. A reading for the whole laminate includes more than the insulating layer.',
 '比对样品时，在对应位置测量相同层次的材料。复合后的总厚度与单层保温材料的厚度要分开记录。',
 'Se comparan las mismas capas en el mismo punto de cada muestra. El espesor total del laminado incluye otras capas además del aislante.')},
 {file:'outfeed',heading:tx('Bag dimensions','出料与样袋核对','Medidas de la bolsa'),
 alt:tx('Bag panels being collected at the machine outlet','操作人员在出料工位整理袋片','Recogida de piezas a la salida de la máquina'),
 body:tx('Check the width, gusset and opening against the approved sample. For similar designs, identify each size and artwork version separately.',
 '按确认样核对袋宽、折边和开口方向。多款图案相近时，分别注明每款的规格和图稿版本。',
 'Se comprueban el ancho, el fuelle y la abertura con la muestra aprobada. Para diseños parecidos se identifica cada tamaño y versión del arte final.')},
 {file:'segregation',heading:tx('Goods on hold','不合格品隔离','Separación de productos no conformes'),
 alt:tx('Sign and barrier marking the designated holding area','车间不合格品隔离区的标识与围栏','Señal y barrera de la zona de productos no conformes'),
 body:tx('A marked area with a physical barrier keeps nonconforming goods separate from other stock while they await review.',
 '车间设置不合格品隔离区，用标识和围栏将待处理品与正常流转的产品分开。',
 'Una zona señalizada y delimitada por una barrera separa los productos no conformes del resto de las existencias mientras se revisan.')}
]
const order=[
 {file:'print-roll',heading:tx('Confirm the artwork','确认印刷稿','Confirmación del diseño'),
 alt:tx('Red printed film moving through the rollers','印有红色图案的膜材经过导辊','Película impresa en rojo entre los rodillos'),
 body:tx('Send the print size, placement and colour reference. Ask us to compare conventional and digital printing for your material and order size.','提供图案尺寸、位置和颜色参考，结合材料与数量比较常规印刷和数码印刷。','Indique el tamaño, la posición y el color de referencia. Podemos comparar la impresión convencional y la digital según el material y el volumen del pedido.')},
 {file:'dispatch-stock',heading:tx('Plan production and dispatch','排产与分批交付','Planificación de la producción y los envíos'),
 alt:tx('Packed goods grouped along the warehouse aisle','成品分区堆放，仓库中间留出出货通道','Productos embalados y agrupados junto al pasillo del almacén'),body:planning}
]
export function Workshop({lang,mode}:{lang:Lang;mode:'machines'|'checks'|'order'}){
 const isCheck=mode==='checks',isOrder=mode==='order'
 const items=isCheck?checks:isOrder?order:[foil,fabric]
 const title=isCheck?tx('Quality checks on the factory floor','车间质量管理','Controles de calidad en el taller'):isOrder?tx('From artwork to dispatch','从确认图稿到发货','Del diseño al envío'):tx('Equipment in our two bag plants','两类包装工厂的生产设备','Maquinaria de las dos plantas de bolsas')
 const label=isCheck?tx('Quality control','现场管理','Control de calidad'):isOrder?tx('Order planning','订单安排','Gestión de pedidos'):tx('Production equipment','生产设备','Equipos de producción')
 return <section className={'container plant-section plant-'+mode} id={'plant-'+mode}>
 <span className="eyebrow">{label[lang]}</span><h2>{title[lang]}</h2>
 {!isOrder&&<p>{(isCheck?tx('The photos show three checks on the production floor. For a specific order, agree on the sample, inspection points and acceptance criteria before production.','以下实拍展示材料测厚、出料核对和不合格品隔离。批量生产前，请与我们确认样袋、检查位置和验收要求。','Las fotos muestran tres controles en el taller. Antes de producir un pedido, acordamos la muestra de referencia, los puntos de inspección y los criterios de aceptación.'):equipment)[lang]}</p>}
 <div className="plant-cards">{items.map(item=>{
  const file='images/factory/plant16/'+item.file+'.webp'
  return <article key={file}><img src={import.meta.env.BASE_URL+file} alt={item.alt[lang]} loading="lazy" decoding="async" {...responsiveImage(file,'(max-width:760px) 92vw, '+(isCheck?'(max-width:1440px) 30vw, 440px':'(max-width:1440px) 46vw, 680px'))}/>
  <h3>{item.heading[lang]}</h3><p>{item.body[lang]}</p></article>
 })}</div>
 {mode==='machines'&&lang==='en'&&<p><a className="text-link" href={href('/materials/',lang)}>Materials and manufacturing →</a></p>}
 {mode==='machines'&&<a className="text-link" href={href('/customization/',lang)+'#plant-order'}>{tx('Plan a custom order','查看定制流程','Planificar un pedido a medida')[lang]} →</a>}
 {mode==='order'&&<a className="text-link" href={href('/about/',lang)+'#plant-machines'}>{tx('Explore our equipment','查看生产设备','Ver la maquinaria')[lang]} →</a>}
 </section>
}

export const plantQuestions=[
 {q:tx('Where does YUANEN manufacture insulated packaging?','远恩的生产布局和日产能如何？','¿Dónde fabrica YUANEN sus envases térmicos?'),a:scale},
 {q:tx('Which machines are included in the equipment count?','约 30 台设备是怎样统计的？','¿Qué incluye el recuento de maquinaria?'),a:equipment},
 {q:tx('How are materials and shipments scheduled?','分批交货要提供哪些信息？','¿Cómo se planifican los envíos parciales?'),a:planning}
]
export function PlantAnswers({lang}:{lang:Lang}){
 return <section className="container plant-section plant-answers"><h2>{tx('Factory questions','工厂常见问题','Preguntas sobre la fábrica')[lang]}</h2>
 {plantQuestions.map(({q,a})=><details key={q.en}><summary>{q[lang]}</summary><p>{a[lang]}</p></details>)}</section>
}
