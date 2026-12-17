import {projectCards as projects,projectFile,casePath} from './project-cards'
import {imageUrl,productImages} from './product-media'
import {sampleLabels} from './sample-options'
import { officeAddress, officeHours, officeLabel, hoursLabel } from './office-info'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowUpRight, Check, Download, Mail, X, ImagePlus } from 'lucide-react'
import { bags, brand, tx, type Lang } from './data'
import { href } from './routes'
import { styleOptions, usageOptions } from './catalog-data'
import { trackEnquiry, trackReceipt } from './analytics'
import { commercialProfile, stockFor } from './commercial-data'
import { whatsappLink } from './whatsapp'
import './nonwoven-purchase.css'
import './product-purchase.css'
import { usePurchaseProfile } from './usePurchaseProfile'

export default function Enquiry({lang,bag,onBagChange}:{lang:Lang;bag:string;onBagChange:(value:string)=>void}) {
  const t=(en:string,zh:string,es?:string)=>tx(en,zh,es)[lang]
  const [sourceRef,setSourceRef]=useState('')
  const [summary,setSummary]=useState('')
  useEffect(()=>{
    const q=new URLSearchParams(location.search)
    if(!q.has('brief')&&q.get('bag')===bag)setSourceRef(q.get('project')||q.get('sample')||'')
    else setSourceRef('')
  },[bag])
  function updateSummary(){
    const el=form.current
    if(!el)return
    const get=(name:string)=>(el.elements.namedItem(name) as HTMLInputElement|null)?.value.trim()
    setSummary([get('bagColour'),get('dimensions'),get('quantity')&&[get('quantity'),get('quantityUnit')].filter(Boolean).join(' ')].filter(Boolean).join(' · '))
  }
  useEffect(()=>{const id=requestAnimationFrame(updateSummary);return ()=>cancelAnimationFrame(id)},[bag,sourceRef])
  const [brief,setBrief]=useState('')
  const [sending,setSending]=useState(false)
  const [photo,setPhoto]=useState<File>()
  const [thumb,setThumb]=useState('')
  const [attachmentError,attachmentMessage]=useState('')
  const [checking,check]=useState(false)
  const [dragging,drag]=useState(false)
  const picker=useRef<HTMLInputElement>(null)
  const sequence=useRef(0)
  const [proof,setProof]=useState('')
  const [sent,setSent]=useState('')
  const [error,setError]=useState('')
  const inFlight=useRef(false)
  const started=useRef(false)
  const form=useRef<HTMLFormElement>(null)
  const status=useRef<HTMLDivElement>(null)
  const dialog=useRef<HTMLDialogElement>(null)
  const [orderMethod,setOrderMethod]=useState('')
  const isContainer=bag==='insulated-shipping-container-liners'
  const isNonwoven=bag==='self-seal-non-woven-delivery-bags'
  const commercial=isNonwoven?commercialProfile(bag):undefined
  const orderOption=commercial?.options[Number(orderMethod)]
  useEffect(()=>{setOrderMethod('');setProof('')},[bag])
  useEffect(()=>{
    if(!bag||!form.current||new URLSearchParams(location.search).get('brief')!=='1')return
    try{
      const d=JSON.parse(sessionStorage.getItem('ye-config')||'null')
      if(d?.bag!==bag||d.lang!==lang||typeof d.text!=='string'||d.text.length>3000)return
      for(const [key,value] of Object.entries({details:d.text,quantity:d.quantity,destination:d.destination,quantityUnit:d.unit})){
        const el=form.current.elements.namedItem(key)
        if(typeof value==='string'&&((el instanceof HTMLInputElement&&el.type!=='hidden')||el instanceof HTMLSelectElement||el instanceof HTMLTextAreaElement)&&!el.value)el.value=value
      }
      if(typeof d.image==='string'&&d.image.startsWith('data:image/jpeg;base64,')&&d.image.length<2796204)setProof(d.image)
      sessionStorage.removeItem('ye-config')
    }catch{/* Manual entry remains available. */}
  },[bag,lang])
  useEffect(()=>{
    const params=new URLSearchParams(window.location.search)
    if(!form.current||params.has('brief'))return
    if(bag && params.get('bag')===bag){
      const qty=params.get('qty')||''
      const field=form.current.querySelector<HTMLInputElement>('input[name=quantity]')
      if(field&&!field.value&&/^[1-9]\d{0,8}$/.test(qty)&&Number(qty)<=100000000)field.value=qty
    }
    const sample=params.get('sample')
    if(!sample||!Object.prototype.hasOwnProperty.call(sampleLabels,sample))return
    const option=sampleLabels[sample]
    if(option.bag!==params.get('bag'))return
    const note=form.current.querySelector<HTMLTextAreaElement>('textarea[name=details]')
    const colour=form.current.querySelector<HTMLInputElement>('input[name=bagColour]')
    const name=option.name[lang]
    const reference=t('Colour reference','配色参考','Referencia de color')+' · '+name+' ('+sample+')'
    if(option.bag!==bag){
      // Preserve edits, but never carry an untouched reference to a different product.
      if(note?.value===reference)note.value=''
      if(colour?.value===name)colour.value=''
    }else if(note&&!note.value){
      if(colour&&!colour.value)colour.value=name
      note.value=reference
    }
  },[bag,lang])
  useEffect(()=>{
    if(!photo){setThumb('');return}
    const url=URL.createObjectURL(photo)
    setThumb(url)
    return ()=>URL.revokeObjectURL(url)
  },[photo])
  async function attach(files:FileList|null){
    drag(false)
    if(!files?.length||sending)return
    const id=++sequence.current
    const file=files[0]
    const invalid=t('Choose one JPG, PNG or WebP up to 2 MB, 12 MP and 5000 px per side.','限一张 JPG、PNG 或 WebP，2 MB 以内，最多 1200 万像素，单边最长 5000 像素。','Elija un JPG, PNG o WebP de hasta 2 MB, 12 MP y 5000 px por lado.')
    check(true);attachmentMessage('')
    try{
      if(files.length!==1||!file.size||file.size>2097152||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error()
      const image=await createImageBitmap(file)
      const ok=image.width*image.height<=12000000&&Math.max(image.width,image.height)<=5000
      image.close()
      if(!ok)throw Error()
      if(id===sequence.current){setProof('');setPhoto(file);setError('')}
    }catch{if(id===sequence.current)attachmentMessage(invalid)}
    finally{if(id===sequence.current)check(false)}
  }
  const isTrolley=bag==='insulated-shopping-trolley-bags'
  const isWine=bag==='insulated-wine-bags'
  const isDrum=bag==='insulated-drum-covers'
  const isIBC=bag==='insulated-ibc-covers'
  const isCage=bag==='insulated-roll-cage-covers'
  const isPallet=bag==='insulated-pallet-covers'
  const isBubbleRoll=bag==='foil-bubble-insulation-rolls'
  const isRoll=bag==='epe-foam-foil-insulation-rolls'||isBubbleRoll
  const isMaterialProduct=isContainer||isTrolley||isWine||isDrum||isIBC||isCage||isPallet||isRoll
  const selectedBag=bags.find(item=>item.slug===bag)
  const purchase=selectedBag?usePurchaseProfile(selectedBag.slug):undefined
  const productUrl=selectedBag?`${brand.site}${href(`/products/${selectedBag.slug}/`,lang)}`:`${brand.site}${href('/contact/',lang)}`
  const project=projects.find(p=>p.slug===sourceRef&&p.product===bag)
  const sampleRef=Object.hasOwn(sampleLabels,sourceRef)&&sampleLabels[sourceRef].bag===bag?sampleLabels[sourceRef]:null
  const catalogRef=project||sampleRef?sourceRef:''
  const refLabel=project?project.title[lang]:sampleRef?sampleRef.name[lang]+' · '+catalogRef:''
  const previewFile=selectedBag&&productImages(selectedBag)[0]?.file
  const preview=project?import.meta.env.BASE_URL+projectFile(project.images[0]):sampleRef?import.meta.env.BASE_URL+'images/colour-room/'+catalogRef+'.webp':previewFile?imageUrl(previewFile):''
  const refLink=project?brand.site+href(casePath(project),lang):productUrl
  const emailLink='mailto:'+brand.email+(selectedBag?'?subject='+encodeURIComponent('YUANEN | '+selectedBag.name[lang])+'&body='+encodeURIComponent([productUrl,refLabel,project&&refLink,summary].filter(Boolean).join('\n')+'\n\n'):'')
  const whatsappUrl=whatsappLink(lang,productUrl,selectedBag?.name[lang])
  // Keep every existing value available; put common packaging choices first.
  const preferredStyles=['handle','zipper','ultrasonic','foldable']
  const preferredUses=['thermal','supermarket','shopping','promotion']
  const orderedStyles=[...styleOptions.filter(([id])=>preferredStyles.includes(id)),...styleOptions.filter(([id])=>!preferredStyles.includes(id))]
  const orderedUses=[...usageOptions.filter(([id])=>preferredUses.includes(id)),...usageOptions.filter(([id])=>!preferredUses.includes(id))]
  const foilHint = lang !== 'en' ? '' : ({
    'self-adhesive-foil-bags': 'Measure the filled pack across its widest rim. Include thickness and length so we can check the opening and flap overlap.',
    'gusseted-self-seal-foil-bags': 'Give the closed box length, width and height. If the lid overhangs the base, include both widths and tell us how many boxes share one bag.',
  } as Record<string,string>)[bag]
  const dimensionLabel=isContainer?t('Container internal L × W × H (mm or m)','箱内净长 L × 净宽 W × 净高 H（mm 或 m）','Interior del contenedor L × W × H (mm o m)'):isTrolley?t('Rail circumference × clear mounting width (mm or in)','横杆周长 × 可用安装宽度（mm 或 in）','Perímetro de barra × ancho libre de montaje (mm o in)'):isWine?t('Bottle maximum diameter D × capped height H (include unit)','酒瓶最大外径 D × 带封帽总高 H（注明单位）','Diámetro máximo D × altura H con cierre (indique unidad)'):isDrum?t('Maximum drum diameter D × total height H (include unit)','圆桶最大外径 D × 总高 H（注明单位）','Diámetro máximo D × altura total H (indique unidad)'):isIBC?t('IBC external W × D × H above pallet deck (include unit)','吨桶外宽 × 外深 × 托盘面以上高度（注明单位）','IBC: ancho × fondo × altura desde plataforma (unidad)'):isCage?t('Cage external W × D × H above deck (include unit)','笼车外宽 × 外深 × 底座以上高度（注明单位）','Carro: ancho × fondo × altura desde plataforma (unidad)'):isRoll?t('Roll width W (m), length L (m), thickness T (mm)','卷宽 W（m）、卷长 L（m）、厚度 T（mm）','Ancho W (m), longitud L (m), espesor T (mm)'):isPallet?t('Loaded pallet W × D × H (include unit)','整托货堆宽 × 深 × 高（注明单位）','Carga del palé: ancho × fondo × alto (indique unidad)'):selectedBag?.type==='cooler'
    ? t('Dimensions (W × D × H; include unit)','尺寸（宽 × 深 × 高；注明单位）','Medidas (ancho × fondo × alto; indique unidad)')
    : selectedBag?.type==='ice'
      ? t('Dimensions (W × H × T; include unit)','尺寸（宽 × 高 × 厚；注明单位）','Medidas (ancho × alto × grosor; indique unidad)')
      : t('Dimensions (state order and unit)','尺寸（注明顺序和单位）','Medidas (indique orden y unidad)')
  const dimensionExample=isContainer?t('Leave unknown measurements blank; add container type and fixing photos','未知尺寸可留空；补充箱型与固定点照片','Deje medidas desconocidas en blanco; añada tipo y fotos'):isTrolley?t('Leave blank if unmeasured; give trolley model in details','未测量可留空，在需求中注明车型','Si no tiene medidas, indique el modelo en detalles'):isWine?t('Measure each bottle type including gift sleeves','分别测量每种瓶型，计入礼套','Mida cada tipo de botella incluida su funda'):isDrum?t('Include rim, hoops and fixed protrusions','计入桶沿、加强箍及固定突出部位','Incluya rebordes, aros y salientes fijos'):isIBC?t('Include cage projections; locate cap and valve separately','计入框架突出件；另列桶盖和阀门位置','Incluya salientes; detalle tapa y válvula aparte'):isCage?t('Include hinges and handles; exclude castors','计入铰链和把手；不计脚轮','Incluya bisagras y asas; excluya ruedas'):isRoll?t('State roll or sheet dimensions and units','注明卷材或裁片尺寸及单位','Indique medidas de rollo o lámina y unidades'):isPallet?t('Maximum load dimensions; height above pallet deck','货堆最大外廓；高度从托盘面起算','Medidas máximas; altura desde la plataforma'):selectedBag?.type==='ice'
    ? t('e.g. W 15 × H 20 cm (empty)','例如 宽 15 × 高 20 cm（空袋）','p. ej. ancho 15 × alto 20 cm (vacío)')
    : t('e.g. W 380 × D 100 × H 400 mm (external)','例如 宽 380 × 深 100 × 高 400 mm（外尺寸）','p. ej. ancho 380 × fondo 100 × alto 400 mm (exterior)')
  useEffect(()=>{if(brief)dialog.current?.showModal()},[brief])
  function prepare() {
    if(!form.current?.reportValidity())return
    const data=new FormData(form.current)
    const labels:Record<string,string>={name:t('Name','姓名'),email:t('Email','邮箱'),company:t('Company','公司'),bag:isMaterialProduct?t('Product','产品','Producto'):t('Bag format','袋型'),style:t('Requested style','期望袋型','Formato solicitado'),usage:t('Intended use','预期用途','Uso previsto'),quantity:t('Quantity','数量'),dimensions:dimensionLabel,destination:t('Destination','目的地'),postalCode:t('Postal code','邮编','Código postal'),orderMethod:t('Order method','订购方式','Método de pedido'),stockSize:t('Size option','规格','Medida'),bagColour:t('Bag colour','袋色','Color de bolsa'),details:t('Project details','详细需求')}
    trackEnquiry('enquiry_draft_prepared')
    const lines=Object.entries(labels).filter(([key])=>!isMaterialProduct||!(isContainer?['style','usage','stockSize','bagColour']:['style','usage']).includes(key)).map(([key,label])=>{
      let value=String(data.get(key)||'').trim()
      if(key==='orderMethod')value=commercial?.options[Number(value)]?.name[lang] && value!=='' ? commercial.options[Number(value)].name[lang] : t('To discuss','待讨论','Por confirmar')
      if(key==='quantity')value=value ? [value,data.get('quantityUnit')].filter(Boolean).join(' ') : t('To confirm','待确认','Por confirmar')
      if(key==='style')value=styleOptions.find(([id])=>id===value)?.[1][lang]||t('To discuss','待讨论')
      if(key==='usage')value=usageOptions.find(([id])=>id===value)?.[1][lang]||t('To discuss','待讨论')
      if(key==='bag')value=bags.find(b=>b.slug===value)?.name[lang]||t('To discuss','待讨论')
      return `${label}: ${value||'—'}`
    })
    if(refLabel)lines.unshift(refLabel,refLink)
    setBrief(`YUANEN — ${isContainer?t('CONTAINER LINER ENQUIRY','集装箱保温内衬需求单','CONSULTA DE REVESTIMIENTO TÉRMICO'):isTrolley?t('SHOPPING TROLLEY BAG ENQUIRY','购物拉车外挂保温袋需求单','CONSULTA DE BOLSA PARA CARRO DE COMPRA'):isWine?t('WINE BAG ENQUIRY','分隔式酒瓶保温袋需求单','CONSULTA DE BOLSA TÉRMICA PARA VINO'):isDrum?t('DRUM COVER ENQUIRY','工业圆桶保温罩需求单','CONSULTA DE FUNDA PARA BIDÓN'):isIBC?t('IBC COVER ENQUIRY','吨桶保温罩需求单','CONSULTA DE FUNDA IBC'):isCage?t('ROLL CAGE COVER ENQUIRY','笼车保温罩需求单','CONSULTA DE FUNDA PARA CARRO'):isRoll?t('INSULATION ROLL ENQUIRY','保温卷材需求单','CONSULTA DE ROLLOS AISLANTES'):isPallet?t('PALLET COVER ENQUIRY','托盘保温罩需求单','CONSULTA DE FUNDA PARA PALÉ'):t('CUSTOM BAG ENQUIRY','包装袋定制需求单')}\n\n${lines.join('\n\n')}\n\n${sent ? `Reference: ${sent}` : t('Draft only. This file has not been sent. Final specifications, pricing and availability require confirmation.','仅为需求草稿，尚未发送。最终规格、报价与供应情况需要确认。')}`)
  }
  async function send(event:FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if(inFlight.current||sent||checking)return
    const data=new FormData(event.currentTarget)
    if(isRoll && data.get('quantity') && !data.get('quantityUnit')){
      setError(t('Choose rolls or sheets for this quantity.','请确认数量单位是卷还是片。','Seleccione rollos o láminas para esta cantidad.'))
      event.currentTarget.querySelector<HTMLSelectElement>('select[name="quantityUnit"]')?.focus()
      return
    }
    if(!data.get('quantityUnit') || !data.get('quantity'))data.delete('quantityUnit')
    const details=event.currentTarget.querySelector<HTMLTextAreaElement>('textarea[name="details"]')
    if(details && details.value.trim().length<10){
      details.setCustomValidity(t('Describe your project in at least 10 characters.','请至少填写 10 个字，不含首尾空格。','Describa su proyecto con al menos 10 caracteres.'))
      details.reportValidity()
      return
    }
    const file=photo
    data.delete('image')
    const source=(window as Window & {yeSource?:()=>string}).yeSource?.()||'unknown'
    const payload={...Object.fromEntries(data.entries()),lang,source,catalogRef,consent:data.get('consent')==='on',image:proof.split(',')[1]||''}
    inFlight.current=true;setSending(true);setError('')
    const controller=new AbortController()
    const timeout=setTimeout(()=>controller.abort(),65000)
    try {
      if(file instanceof File && file.size){
        const invalid=t('Please use a JPG, PNG or WebP up to 2 MB and 12 MP, with no side over 5000 px.','请选择 2 MB 以内的 JPG、PNG 或 WebP，最多 1200 万像素，长边不超过 5000 像素。','Use JPG, PNG o WebP de hasta 2 MB y 12 MP, con un máximo de 5000 px por lado.')
        if(file.size>2097152||!['image/jpeg','image/png','image/webp'].includes(file.type)){setError(invalid);return}
        try{
          const bitmap=await createImageBitmap(file)
          const ok=bitmap.width*bitmap.height<=12000000&&Math.max(bitmap.width,bitmap.height)<=5000
          bitmap.close()
          if(!ok){setError(invalid);return}
          payload.image=await new Promise<string>((resolve,reject)=>{
            const reader=new FileReader()
            reader.onerror=()=>reject()
            reader.onload=()=>resolve(String(reader.result).split(',')[1])
            reader.readAsDataURL(file)
          })
        }catch{setError(invalid);return}
      }
      const response=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:controller.signal})
      const result=await response.json().catch(()=>null)
      if(!response.ok||result?.ok!==true||result.mail!=='accepted'||typeof result.reference!=='string') {
        if(payload.image && [413,422,503].includes(response.status)){
          setError(t('Image submission was not confirmed. Try a smaller picture or remove it and send it by email.','图片提交未确认。请缩小图片，或移除图片后改用邮件补充。','No se confirmó la imagen. Pruebe una más pequeña o retírela y envíela por correo.'))
          return
        }
        setError(response.status===429
          ?t('Too many attempts. Please wait 10 minutes or contact us directly below.','提交次数较多，请等候 10 分钟，或通过下方邮箱、WhatsApp 联系我们。','Demasiados intentos. Espere 10 minutos o contáctenos directamente abajo.')
          :t('Your enquiry could not be confirmed as sent. Your details are still here. Please contact us by email or WhatsApp below.','未能确认询盘发送成功，填写内容已保留。请通过下方邮箱或 WhatsApp 联系我们。','No se pudo confirmar el envío. Sus datos se conservan. Contáctenos por correo o WhatsApp abajo.'))
        return
      }
      setSent(result.reference)
      try { trackReceipt(result) } catch { /* A tag failure cannot undo delivery. */ }
    } catch {
      setError(t('The connection was interrupted. Delivery is unconfirmed; your details are still here. Contact us below before resending to avoid duplicates.','连接中断，暂时无法确认发送结果，填写内容已保留。请先通过下方联系方式核实，避免重复提交。','La conexión se interrumpió y el envío no está confirmado. Sus datos se conservan. Contáctenos antes de reenviar para evitar duplicados.'))
    } finally {
      clearTimeout(timeout);inFlight.current=false;setSending(false)
      requestAnimationFrame(()=>status.current?.focus())
    }
  }
  function download() {
    trackEnquiry('enquiry_brief_download')
    const url=URL.createObjectURL(new Blob(['\uFEFF'+brief],{type:'text/plain;charset=utf-8'}))
    const a=document.createElement('a');a.href=url;a.download=`yuanen-enquiry-${lang}.txt`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
  }
  return <div className="enquiry-layout">
    <div className="enquiry-intro"><span className="eyebrow">{t('YOUR PACKAGING REQUIREMENTS','从需求开始')}</span><h1>{t('Request an Insulated Packaging Quote','保温冷链包装定制询价','Solicitar cotización de embalaje térmico')}</h1>{selectedBag&&<a className="enquiry-product-link" href={href(`/products/${selectedBag.slug}/`,lang)}>{selectedBag.short[lang]}</a>}<p className="lead">{t('Tell us what you need and where it will ship. You can confirm quantities later.','请告诉我们用途和收货地区，数量和规格可以稍后确认。','Cuéntenos qué necesita y a dónde se enviará. Puede confirmar la cantidad más adelante.')}</p>{brand.whatsapp&&<p className="enquiry-whatsapp"><a className="button outline" href={whatsappUrl} target="_blank" rel="noopener noreferrer">{t('Discuss on WhatsApp','通过 WhatsApp 沟通','Consultar por WhatsApp')}<ArrowUpRight size={18}/></a></p>}</div>
    <form ref={form} className="enquiry-form" onInput={updateSummary} onSubmit={send} onChange={()=>{
      updateSummary()
      if(!started.current){trackEnquiry('enquiry_form_start');started.current=true}
      if(sent)setSent('')
      if(error)setError('')
    }} aria-busy={sending}>
      <fieldset disabled={sending} className="enquiry-fields">
      <div hidden aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
      {selectedBag&&<div className="quote-selection order-snapshot">
        {preview&&<img src={preview} alt={refLabel||selectedBag.name[lang]} loading="lazy"/>}
        <div><strong>{selectedBag.name[lang]}</strong>
        {refLabel&&<a href={refLink} target="_blank" rel="noopener noreferrer">{project?t('Project','案例','Proyecto'):t('Sample','参考样袋','Muestra')} · {refLabel}</a>}
        {summary&&<p>{summary}</p>}</div>{brand.email&&<a href={emailLink} onClick={()=>trackEnquiry('enquiry_email_open')}>{t('Email a reference photo','用邮件发送参考图','Enviar foto por correo')}</a>}</div>}
      <div className="form-heading"><span>01 — {t('YOUR DETAILS','联系信息')}</span><span>{t('* Required','* 必填')}</span></div>
      <div className="field-row"><label>{t('Your name *','姓名 *')}<input name="name" autoComplete="name" required maxLength={80}/></label><label>{t('Work email *','工作邮箱 *')}<input name="email" type="email" autoComplete="email" required maxLength={160}/></label></div>
      <div className="form-heading spaced"><span>02 — {t('YOUR PROJECT','项目需求')}</span></div>
      <div className="field-row"><label>{isMaterialProduct?t('Product *','产品 *','Producto *'):t('Bag format *','袋型 *')}<select name="bag" value={bag} onChange={e=>onBagChange(e.target.value)} required><option value="">{t('Select a bag format','请选择袋型')}</option>{bags.map(b=><option key={b.slug} value={b.slug}>{b.short[lang]}</option>)}<option value="custom">{t('Other / help me choose','其他 / 需要选型建议')}</option></select></label><label>{isRoll?t('Quantity (optional)','预计数量（选填）','Cantidad (opcional)'):bag==='segmented-ice-sheets'?t('Sheets (optional)','预计片数（选填）','Láminas (opcional)'):t('Pieces (optional)','预计件数（选填）','Unidades (opcional)')}<input name="quantity" type="number" min="1" step="1" max="100000000" placeholder={isContainer?t('Enter the planned number of liners','填写预计内衬数量','Indique la cantidad de revestimientos'):isNonwoven?t('Enter your planned quantity','填写预计采购数量','Indique la cantidad prevista'):t('e.g. 3000','例如 3000')}/></label></div>
      {isRoll ? <label>{t('Quantity unit','数量单位','Unidad')}<select name="quantityUnit" defaultValue=""><option value="">{t('To confirm','待确认','Por confirmar')}</option><option value="rolls">{t('Rolls','卷','Rollos')}</option><option value="sheets">{t('Sheets','片','Láminas')}</option></select></label> : <input type="hidden" name="quantityUnit" value={bag==='segmented-ice-sheets'?'sheets':'pieces'}/>}
      {foilHint && <label>Packed dimensions (include unit)<input name="dimensions" maxLength={100}/><small>{foilHint}</small></label>}
      {commercial&&<><p className="form-note">{commercial.moq[lang]}</p><details className="enquiry-optional enquiry-product-options"><summary>{t('Printing, size & colour (optional)','印刷、尺寸与袋色（选填）','Impresión, medida y color (opcional)')}</summary>
        <label>{t('Printing / order method (optional)','印刷／订购方式（选填）','Impresión / método de pedido (opcional)')}<select name="orderMethod" value={orderMethod} onChange={e=>setOrderMethod(e.target.value)} aria-describedby="order-method-hint"><option value="">{t('Help me choose','需要选型建议','Ayúdenme a elegir')}</option>{commercial.options.map((o,i)=><option key={o.name.en} value={i}>{o.name[lang]}</option>)}</select></label>
        <p id="order-method-hint">{orderMethod!==''&&orderOption?<>{orderOption.moq[lang]} — {orderOption.scope[lang]} {orderOption.sample[lang]}</>:commercial.moq[lang]}</p>
        {orderMethod!=='2'&&<label>{t('Standard size (optional)','常规尺寸（选填）','Medida estándar (opcional)')}<select key={bag} name="stockSize" defaultValue="" aria-describedby="stock-size-hint"><option value="">{t('Help me choose a size','需要尺寸建议','Ayúdenme a elegir medida')}</option>{stockFor(commercial).map(row=><option key={row.dimensions} value={`${row.dimensions} cm`}>{row.sizeLabel?.[lang]} — {row.dimensions} cm</option>)}</select><small id="stock-size-hint">{commercial.dimensions[lang]} {commercial.tolerance?.[lang]}</small></label>}
        <label>{t('Preferred bag colour (optional)','期望袋色（选填）','Color de bolsa preferido (opcional)')}<input name="bagColour" maxLength={80} placeholder={t('State a colour or request the swatch card','填写颜色或索取色卡','Indique color o solicite la carta')}/><small>{commercial.colors?.[lang]}</small></label>
      </details></>}
      {purchase&&<details className="enquiry-fit-help"><summary>{t('What to measure for this product','此款产品怎样测量','Qué medir para este producto')}</summary><p>{purchase.measure[lang]}</p><a className="text-link" href={href(`/products/${bag}/`,lang)+'#dimensions'}>{t('View product measurements','查看产品测量说明','Ver medidas del producto')}</a></details>}
      <label>{t('Delivery country / region *','交货国家 / 地区 *')}<input name="destination" autoComplete="country-name" required maxLength={100}/></label>
      {(isContainer||isTrolley||isWine||isRoll||isCage||isIBC||isDrum)&&<label>{dimensionLabel}<input name="dimensions" maxLength={100} placeholder={dimensionExample}/></label>}{isDrum&&<p className="form-note">{t('If you have not measured the drum, leave dimensions blank and tell us the model. Note the bung positions and available clearance in Project details.','尚未测量可留空，先提供桶型。请在详细需求中注明桶塞位置和上方可用取盖空间。','Si aún no tiene medidas, deje el campo en blanco e indique el modelo. Anote la posición de los tapones y el espacio superior en los detalles.')}</p>}{isPallet&&<><label>{dimensionLabel}<input name="dimensions" maxLength={100} placeholder={dimensionExample}/></label><p className="form-note">{t("Include wrapping and overhang. Exclude pallet height. Leave blank if not yet measured; we will confirm fitting clearance separately.","计入缠膜与突出部分，不含托盘本体高度。尚未测量可留空，套入余量另行确认。","Incluya film y salientes, sin la altura del palé. Si aún no tiene medidas, deje en blanco; la holgura se confirma por separado.")}</p></>}<details className="enquiry-optional"><summary>{t('Additional details (optional)','补充资料（选填）','Detalles adicionales (opcionales)')}</summary>
      <label>{t('Delivery postal code (optional)','交货邮编（选填）','Código postal de entrega (opcional)')}<input name="postalCode" autoComplete="postal-code" maxLength={20}/><small>{t('Helps us check freight options; freight is confirmed separately.','用于核算运输方案，运费另行确认。','Ayuda a revisar el transporte; el flete se confirma aparte.')}</small></label>
      <label>{t('Company','公司')}<input name="company" autoComplete="organization" maxLength={140}/></label>
      {!isMaterialProduct&&<div className="field-row"><label>{t('Requested style','期望袋型','Formato solicitado')}<select name="style"><option value="">{t('To discuss','待讨论')}</option>{orderedStyles.map(([id,label])=><option key={id} value={id}>{label[lang]}</option>)}</select></label><label>{t('Intended use','预期用途','Uso previsto')}<select name="usage"><option value="">{t('To discuss','待讨论')}</option>{orderedUses.map(([id,label])=><option key={id} value={id}>{label[lang]}</option>)}</select></label></div>}
      {!isMaterialProduct&&!foilHint&&<div className="field-row"><label>{dimensionLabel}<input name="dimensions" maxLength={100} placeholder={dimensionExample}/></label></div>}
      </details>
      <label>{t('Project details (min. 10 characters) *','详细需求（至少 10 个字）*','Detalles (mín. 10 caracteres) *')}<textarea onInput={e=>e.currentTarget.setCustomValidity('')} name="details" rows={5} required minLength={10} maxLength={3000} placeholder={isContainer?t('Container type, internal L × W × H and units, permitted fixing points, door opening, loading layout and floor requirements. Leave unknown values blank.','箱型、箱内净长 × 净宽 × 净高及单位、允许使用的固定点、门口净空、装载图与底部要求。未知项可留空。','Tipo, L × W × H interiores y unidades, fijaciones permitidas, entrada, carga y suelo. Deje datos desconocidos en blanco.'):isNonwoven?t('Example: Two stacked meal boxes, 22 × 16 × 12 cm in total. One-colour logo. Please suggest a size.','说明内装物、印刷需求与期望收货日期。尺寸或颜色尚未确定时，可以请我们推荐。','Indique contenido, impresión y fecha de llegada deseada. Si no sabe la medida o el color, solicite una recomendación.'):isTrolley?t('Trolley model, lower anchor position, wheel/ground clearance, bag internal W × D × H with units, packed weight and artwork. Unknown measurements can remain blank.','车型、下部固定位置、轮子及地面间隙、袋体内部宽 × 深 × 高与单位、装载重量和印刷。未知尺寸可留空。','Modelo, fijación inferior, espacio de ruedas/suelo, ancho × fondo × alto interiores con unidades, peso y diseño. Puede dejar medidas desconocidas en blanco.'):isWine?t('Bottle types, bottle count, measured size, total filled weight, artwork and route. Leave unmeasured sizes blank.','瓶型、装瓶数量、实测尺寸、装满后的总重量、印刷与路线。尚未测量的尺寸可留空。','Tipos de botella, cantidad, medidas, peso total, diseño y ruta. Deje en blanco las medidas desconocidas.'):isDrum?t('Drum model, bung positions, cap removal clearance, laminate, quantity and destination.','桶型、桶塞位置、取盖空间、复合材料、数量及目的地。','Modelo de bidón, tapones, espacio para retirar la tapa, laminado, cantidad y destino.'):isIBC?t('IBC model, external envelope, cap and valve positions, connection clearance, laminate, quantity and destination.','吨桶型号、外廓、桶盖与阀门位置、接头余量、复合材料、数量及目的地。','Modelo IBC, contorno, tapa y válvula, espacio de conexiones, laminado, cantidad y destino.'):isCage?t('Cage model, external envelope, front access, wheel and brake clearance, laminate, quantity and destination.','笼车型号、外廓、前帘开口、脚轮与刹车余量、复合材料、数量及目的地。','Modelo, contorno exterior, acceso frontal, espacio de ruedas y frenos, laminado, cantidad y destino.'):isBubbleRoll?t('Rolls or sheets, quantity unit, facing and bubble construction, dimensions, core, destination and target date.','整卷或裁片、数量单位、面层与气泡结构、尺寸、纸芯、目的地与目标日期。','Rollos o láminas, unidad, cara y burbujas, medidas, núcleo, destino y fecha.'):isRoll?t('Rolls or cut sheets, quantity unit, facing and foam requirements, dimensions, core, destination and target date.','整卷或裁片、数量单位、面层及泡棉要求、尺寸、纸芯、目的地与目标日期。','Rollos o láminas, unidad, cara reflectante, espuma, medidas, núcleo, destino y fecha.'):isPallet?t('Goods, route and exposure time, ambient conditions, open-bottom fit, material preferences, sample or production quantity and target date. Unknown details can be discussed.','货物类别、路线与暴露时间、环境条件、开放底部适配、材料要求、样品或批量需求及目标日期。未知信息可沟通确认。','Mercancía, ruta, tiempo de exposición, ambiente, base abierta, material, muestras o producción y fecha. Los datos pendientes pueden acordarse.'):t('Materials, printing, intended use, target delivery date and any testing requirements…','材质、印刷、用途、目标交期及测试要求……')}/></label>
      <div className="attach-block" role="group" aria-labelledby="attachment-label">
        <div id="attachment-label">{t('Reference image','参考图片','Imagen de referencia')} <span>{t('Optional','选填','Opcional')}</span></div>
        <input ref={picker} type="file" hidden name="image" aria-labelledby="attachment-label" accept="image/jpeg,image/png,image/webp"
          onChange={e=>{void attach(e.currentTarget.files);e.currentTarget.value=''}}/>
        <div className="attach-area" data-drag={dragging} onDragOver={e=>{e.preventDefault();drag(true)}} onDragLeave={()=>drag(false)}
          onDrop={e=>{e.preventDefault();void attach(e.dataTransfer.files)}}>
         <button className="pick-photo" type="button" disabled={sending||checking} onClick={()=>picker.current?.click()} aria-describedby="attach-tip">
          {thumb||proof?<img src={thumb||proof} alt={t('Image preview','图片预览','Vista previa')}/>:<ImagePlus size={25}/>}
          <span><strong>{checking?t('Checking image…','正在检查图片…','Comprobando…'):photo||proof?t('Replace image','更换图片','Cambiar imagen'):t('Choose an image','选择图片','Elegir imagen')}</strong>
           <small>{photo?photo.name+' · '+Math.ceil(photo.size/1024)+' KB':proof?t('Design preview','设计预览','Diseño adjunto'):t('Photo, drawing or design preview','产品照片、尺寸图或设计预览','Foto, medidas o diseño')}</small>
          </span>
         </button>
         {(photo||proof)&&<button className="drop-photo" type="button" disabled={sending} onClick={()=>{sequence.current++;check(false);setPhoto(undefined);setThumb('');setProof('');setError('');attachmentMessage('')}}><X size={16}/>{t('Remove','移除','Quitar')}</button>}
        </div>
        {attachmentError&&<div className="attach-error" role="alert">{attachmentError}</div>}
        <small id="attach-tip">JPG / PNG / WebP · 2 MB · 12 MP · 5000 px<br/>{t('Sent with your enquiry to info@yuanenbag.com. Do not include IDs or confidential files.','仅在提交询价时随邮件发送至 info@yuanenbag.com。请勿上传证件或机密文件。','Se enviará con la consulta a info@yuanenbag.com. No adjunte documentos de identidad ni archivos confidenciales.')}</small>
      </div>
      <label className="check-field"><input name="consent" type="checkbox" required/><span>{t('I have read the ','我已阅读')}<a href={href('/privacy/',lang)} target="_blank" rel="noreferrer">{t('privacy information','隐私说明')}</a>{t(' and agree to be contacted about this enquiry.','，并同意就本次询价接收联系。',' y acepto que me contacten sobre esta consulta.')}</span></label>
      <div className="button-row"><button className="button primary" type="submit" disabled={sending||Boolean(sent)}>{sending?t('Sending…','正在发送…','Enviando…'):sent?t('Enquiry sent','已提交询盘','Consulta enviada'):t('Send enquiry','发送询盘','Enviar consulta')}<ArrowUpRight size={18}/></button><button className="button outline" type="button" onClick={prepare} disabled={sending}>{t('Preview / download brief','预览 / 下载需求单','Ver / descargar consulta')}</button></div>
      </fieldset>
      <div ref={status} tabIndex={-1} role={error?'alert':'status'} aria-live="polite" className="enquiry-status">
        {sent&&<><strong>{t('Thank you. We have received your enquiry.','已收到您的需求，请保留咨询编号。','Gracias. Hemos recibido su consulta.')}</strong><p>{t('Our team will reply to your email after reviewing the requirements. Keep this reference for follow-up:','我们将核对需求后回复您的邮箱。请保留此编号以便查询：','Nuestro equipo revisará los requisitos y responderá a su correo. Guarde esta referencia:')} <span style={{overflowWrap:'anywhere'}}>{sent}</span></p>{brand.email&&<a className="button outline" href={'mailto:'+brand.email+'?subject='+encodeURIComponent(sent+' | '+(selectedBag?.name[lang]||'YUANEN'))} onClick={()=>trackEnquiry('enquiry_email_open')}>{t('Follow up by email','凭编号补充资料','Enviar más información')}</a>}</>}
        {error&&<p>{error}</p>}
        {error&&<div className="button-row"><a className="button outline" href={emailLink} onClick={()=>trackEnquiry('enquiry_email_open')}><Mail size={18}/>{brand.email}</a><a className="button outline" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a></div>}
      </div>
      <p className="form-note">{t('Prices, specifications and delivery dates require written confirmation.','价格、规格及交期以书面确认为准。','Precios, especificaciones y plazos requieren confirmación por escrito.')}</p>
    </form>
    <aside className="enquiry-contact"><div className="contact-facts"><p>{officeLabel[lang]}<strong>{officeAddress[lang]}</strong></p><p>{hoursLabel[lang]}<strong>{officeHours[lang]}</strong></p><p>{t('COMPANY','企业')}<strong>{lang === 'en' ? 'Wenzhou Yuanen Crafts Co., Ltd.' : brand.chineseName}</strong></p><p>{t('Telephone','联系电话','Teléfono')}{brand.phones.map(phone=><a key={phone} href={`tel:${phone.replace(/\s/g,'')}`}>{phone}</a>)}</p>{brand.email&&<p>{t('Email','邮箱')}<a href={emailLink} onClick={()=>trackEnquiry('enquiry_email_open')}>{brand.email}</a></p>}{brand.whatsapp&&<p>WHATSAPP<a href={whatsappUrl} target="_blank" rel="noreferrer">{brand.whatsapp}</a></p>}</div><p className="small muted">{t('Send your requirements directly to our team. You can also download a copy for your records.','填写需求后可直接提交给我们，也可下载需求单留存。','Envíe sus requisitos directamente a nuestro equipo o descargue una copia.')}</p></aside>
    <dialog ref={dialog} className="brief-dialog" onClose={()=>setBrief('')} aria-labelledby="brief-title"><button className="icon-button close-dialog" onClick={()=>dialog.current?.close()} aria-label={t('Close','关闭')}><X/></button><div className="success-icon"><Check/></div><h2 id="brief-title">{t('Your brief is ready.','需求单已生成。')}</h2><p>{sent?t('Save a copy of your submitted enquiry.','保存已提交询盘的副本。','Guarde una copia de la consulta enviada.'):t('Review and save your draft. It has not been sent.','请核对并保存草稿。需求单尚未发送。')}</p><textarea aria-label={t('Enquiry draft','询价草稿')} value={brief} readOnly rows={13}/><div className="button-row"><button className="button primary" onClick={download}><Download size={18}/>{t('Download brief','下载需求单')}</button>{brand.email&&<a className="button outline" onClick={()=>trackEnquiry('enquiry_email_open')} href={`mailto:${brand.email}?subject=${encodeURIComponent(isContainer?t('Container liner enquiry — YUANEN','集装箱保温内衬询价 — 远恩','Consulta de revestimiento térmico — YUANEN'):isTrolley?t('Shopping trolley bag enquiry — YUANEN','购物拉车外挂保温袋询价 — 远恩','Consulta de bolsa para carro — YUANEN'):isWine?t('Wine bag enquiry — YUANEN','分隔式酒瓶保温袋询价 — 远恩','Consulta de bolsa térmica para vino — YUANEN'):isDrum?t('Drum cover enquiry — YUANEN','工业圆桶保温罩询价 — 远恩','Consulta de funda para bidón — YUANEN'):isIBC?t('IBC cover enquiry — YUANEN','吨桶保温罩询价 — 远恩','Consulta de funda IBC — YUANEN'):isCage?t('Roll cage cover enquiry — YUANEN','笼车保温罩询价 — 远恩','Consulta de funda para carro — YUANEN'):isPallet?t('Pallet cover enquiry — YUANEN','托盘保温罩询价 — 远恩','Consulta de funda para palé — YUANEN'):t('Custom bag enquiry — YUANEN','包装袋定制询价 — 远恩'))}&body=${encodeURIComponent(brief)}`}><Mail size={18}/>{t('Open email app','打开邮件应用')}</a>}</div></dialog>
  </div>
}
