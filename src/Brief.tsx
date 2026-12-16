import DesignStudio from './DesignStudio'
import {template} from './mockup'
import {useState} from 'react'
import {tx,type Lang,type Bag} from './data'
import {commercialProfile,stockFor} from './commercial-data'
import {productFamily,productMaterialLabel} from './product-classification'
import {ProductMedia} from './Catalog'
import {href} from './routes'
export default function Brief({bag,lang,info,suggestion,back}:{bag:Bag;lang:Lang;info:string;suggestion:string;back:()=>void}){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const [data,set]=useState<Record<string,string>>({}),[error,E]=useState(false)
 const [design,setDesign]=useState({description:'',image:'',color:''})
 const [revision,bump]=useState(0)
 const [include,attach]=useState(true)
 const single=data.size?data.size.includes('12×10×26'):suggestion?suggestion==='12×10×26':bag.slug.includes('milk-tea')
 const model=template(bag.slug,single)
 const spec=design.description
 const plain=t('Plain','不印刷','Sin impresión')
 const printed=/\n(Front|Back|Side) ·/.test(spec),built=spec.includes('\n3D ')
 const f=productFamily(bag),roll=f==='rolls',ice=f==='ice',carry=f==='coolers'||f==='takeaway'
 const profile=commercialProfile(bag.slug),rows=profile?stockFor(profile):[]
 const sizes=rows.map(r=>[r.sizeLabel?.[lang],r.dimensions+' cm',r.thickness,r.capacity+(r.group==='segmented'?t(' cells',' 格',' celdas'):'')].filter(Boolean).join(' · '))
 const shades=[[t('Navy','藏青','Azul marino'),'#163451'],[t('Red','红色','Rojo'),'#c42e3a'],[t('Yellow','黄色','Amarillo'),'#f1c74d'],[t('Green','绿色','Verde'),'#237a68'],[t('Black','黑色','Negro'),'#212329'],[t('White','白色','Blanco'),'#fff']]
 const materials=[productMaterialLabel(bag)[lang],...(carry?[t('Non-woven exterior','无纺布外层','Exterior no tejido'),t('Paper exterior','纸外层','Exterior de papel')]:[]),t('Foil facing','铝箔面层','Cara aluminizada'),t('EPE foam','珍珠棉','Espuma EPE'),t('Bubble insulation','气泡隔热层','Burbuja aislante')]
 const pending=t('To confirm','待确认','Por confirmar')
 const labels:Record<string,string>={
 size:t('Catalogue size','目录规格','Medida de catálogo'),custom:t('Requested dimensions with units','期望尺寸及单位','Medidas con unidades'),
 material:t('Material preference','材料偏好','Material preferido'),color:t('Colour / Pantone','颜色 / 潘通色号','Color / Pantone'),
 print:t('Branding','印刷需求','Impresión'),handle:t('Handle','提手','Asas'),closure:t('Closure','封口','Cierre'),
 quantity:t('Quantity','数量','Cantidad'),units:t('Order unit','计量单位','Unidad'),sample:t('Sample','打样需求','Muestra'),
 destination:t('Destination','交货国家或地区','Destino'),date:t('Target arrival','期望到货日期','Fecha de entrega'),notes:t('Additional requirements','其他要求','Requisitos adicionales')}
 function field(k:string,opts?:string[],type='text',placeholder=''){
 const attrs={name:k,value:data[k]||'',onChange:(e:{target:{value:string}})=>{set({...data,[k]:e.target.value});E(false)}}
 return <label>{labels[k]}{opts?<select {...attrs}><option value="">{pending}</option>{opts.map((v,i)=><option key={i}>{v}</option>)}</select>:k==='notes'?<textarea rows={3} maxLength={600} {...attrs}/>:<input {...attrs} list={k==='material'?'pl-materials':undefined} type={type} min={type==='number'?1:undefined} max={type==='number'?100000000:undefined} maxLength={100} placeholder={placeholder}/>}</label>
 }
 const rolls=t('Rolls','卷','Rollos'),sheets=t('Sheets','片','Láminas')
 const units=roll?data.units:bag.slug==='segmented-ice-sheets'?sheets:t('Pieces','件','Unidades')
 const text=[bag.name[lang]+' / '+bag.slug,info,spec,t('Requested specification · subject to factory review','客户需求 · 待工厂确认','Solicitud pendiente de revisión'),...Object.keys(labels).map(k=>k==='units'||(built&&['size','custom','closure','handle','material'].includes(k))||(k==='custom'&&data.size)||!data[k]?.trim()?'':labels[k]+' — '+data[k].trim()+(k==='quantity'?' '+(units||pending):''))].filter(Boolean).join('\n')
 const contact=href('/contact/',lang)+'?bag='+bag.slug
 return <><button className="pl-link" onClick={back}>← {t('Change product','重新选型','Cambiar producto')}</button>
  {model&&<DesignStudio catalogue={(data.size||'')+' #'+revision} slug={bag.slug} title={bag.name[lang]} lang={lang} model={model} change={(description,image,color)=>{setDesign({description,image,color});if(/\n(Front|Back|Side) ·/.test(description)&&data.print===plain)set({...data,print:''})}}/>}
 <form id="specs" className="pl-layout pl-config"  onSubmit={e=>{
 e.preventDefault()
 try{
 sessionStorage.setItem('ye-config',JSON.stringify({lang,bag:bag.slug,text,image:include?design.image:'',quantity:data.quantity,destination:data.destination,unit:units===rolls?'rolls':units===sheets?'sheets':''}))
 location.assign(contact+'&brief=1')
 }catch{E(true)}
 }}>
 <aside className="pl-panel"><div className="pl-photo"><ProductMedia bag={bag} lang={lang} detail sizes="(max-width:760px) 90vw, 380px"/></div>
 <a className="pl-link" target="_blank" rel="noopener" href={href('/products/'+bag.slug+'/',lang)}>{bag.name[lang]} ↗</a>
 <small>{productMaterialLabel(bag)[lang]}</small>
 {profile&&<details><summary>{t('Order & sample terms','起订及打样说明','Pedido y muestras')}</summary><p>{profile.moq[lang]}</p><p>{profile.sample[lang]}</p><p>{profile.lead[lang]}</p></details>}
 </aside>
 <div className="pl-panel"><h2>{t('Size & finish','规格与工艺','Medidas y acabado')}</h2>
 {info&&<strong>{info}</strong>}
 {!built&&suggestion&&rows.some(r=>r.dimensions===suggestion)&&<button className="pl-link" type="button" onClick={()=>{
 const index=rows.findIndex(r=>r.dimensions===suggestion)
 if(index>=0)set({...data,size:sizes[index]})
 }}>{t('Use preliminary match','采用初步匹配规格','Usar medida sugerida')} · {suggestion} cm ＋</button>}
 {built&&<strong>{spec.split('\n')[1]}</strong>}
 {!built&&profile&&<small>{profile.dimensions[lang]}</small>}
 {rows.length>0&&(built?<label>{labels.size}<select value="" onChange={e=>{bump(n=>n+1);set({...data,size:e.target.value})}}><option value="" disabled>{t('Replace 3D size','替换三维尺寸','Cambiar medidas 3D')}</option>{sizes.map(v=><option key={v}>{v}</option>)}</select></label>:field('size',sizes))}
 {!built&&!ice&&!profile?.fixedSizes&&!data.size&&field('custom',undefined,'text',roll?t('Width × length','幅宽 × 卷长','Ancho × largo'):'cm / mm / in')}
 <small>{t('Options below are requests. We check compatibility, pricing and timing before production.','以下为意向选项，工厂将核对可行性、价格和交期。','Confirmaremos viabilidad, precio y plazos de las opciones solicitadas.')}</small>
 <div className="pl-fields">
 <datalist id="pl-materials">{[...new Set(materials)].map(m=><option key={m} value={m}/>)}</datalist>
 {!built&&!ice&&field('material',undefined,'text',productMaterialLabel(bag)[lang])}
 {!ice&&field('color',undefined,'text',design.color||t('e.g. navy','例如深蓝','Ej. azul marino'))}
 {!roll&&field('print',[...(printed?[]:[plain]),t('Single colour logo','单色标志','Logotipo a un color'),t('Multicolour design','多色图案','Diseño multicolor')])}
 {!built&&carry&&field('handle',[t('Short handles','短提手','Asas cortas'),t('Shoulder length','肩背长度','Asas largas')])}
 {!built&&f==='coolers'&&field('closure',[t('Zip','拉链','Cremallera'),t('Hook and loop','魔术贴','Cierre de contacto')])}
 </div>
 {!model&&!ice&&<div className="pl-swatches">{shades.map(([name,color])=><button key={name} type="button" title={name} aria-label={name} aria-pressed={data.color===name} onClick={()=>set({...data,color:name})}><span style={{background:color}}/></button>)}</div>}
 <h2>{t('Order details','订单需求','Pedido')}</h2><div className="pl-fields">
 {field('quantity',undefined,'number',units||pending)}
 {roll&&<label>{labels.units}<select required={!!data.quantity} value={data.units||''} onChange={e=>set({...data,units:e.target.value})}><option value="">{pending}</option><option>{rolls}</option><option>{sheets}</option></select></label>}
 {field('sample',[t('Existing sample','现有样品','Muestra existente'),t('Custom sample','定制打样','Muestra personalizada'),t('No sample','无需样品','Sin muestra')])}
 {field('destination')}{field('date',undefined,'date')}</div>{field('notes')}
 {design.image&&<div><img width="100%" alt={t('Design proof','设计预览','Boceto')} src={design.image}/><label style={{display:'flex',alignItems:'center'}}><input type="checkbox" style={{width:22}} checked={include} onChange={e=>attach(e.target.checked)}/>{t('Attach this preview to the enquiry','将效果图带到询价表单','Adjuntar el boceto a la consulta')}</label></div>}
 <div className="pl-review"><strong>{t('Your request','配置清单','Su solicitud')}</strong><p>{text}</p></div>
 <small>{t('Review and attach an image on the next page. Nothing is sent yet.','下一页可核对清单、上传设计图片，此步骤不会发送询价。','Revise y adjunte una imagen en la página siguiente. Aún no se envía nada.')}</small>
 {text.length>3000&&<p role="alert">{t('Shorten your request to 3000 characters.','请将需求精简至 3000 字符以内。','Reduzca la solicitud a 3000 caracteres.')}</p>}
 <div className="pl-tabs"><button className="primary" disabled={text.length>3000} type="submit">{t('Continue to enquiry','带入询价表单','Continuar a la consulta')} →</button>
 <a className="pl-link" download={'YUANEN-'+bag.slug+'.txt'} href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}>{t('Download brief','下载清单','Descargar resumen')} ↓</a></div>
 {error&&<a href={contact}>{t('Storage unavailable. Save your brief and open contact.','浏览器无法暂存，请下载清单并打开联系页。','Guarde el resumen y abra el contacto.')}</a>}
 </div></form></>
}
