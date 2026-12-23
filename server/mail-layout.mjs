import {products,references,entryPages,projectPhotos} from './mail-catalog.mjs'

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function matchReference(bag,key){
  return typeof key==='string' && Object.hasOwn(references,key) && references[key][0]===bag
}

export function enquiryCard(data,code,attached,kind){
  const site='https://yuanenbag.com'
  const product=Object.hasOwn(products,data.bag)?products[data.bag]:null
  const key=matchReference(data.bag,data.catalogRef)?data.catalogRef:''
  const sample=key?references[key]:null
  const project=sample && !/^\d+$/.test(key)
  const chosen=String(data.details||'').match(/\(\/cases\/([\w-]+)\/\), photo (\/(?:media|images)\/[\w./-]+)(?=\s|$)/)
  const selected=chosen&&Object.hasOwn(projectPhotos,chosen[1])&&projectPhotos[chosen[1]].includes(chosen[2])?chosen[2]:''
  const photo=sample?.[2]||product?.[1]
  const name=product?.[0]||data.bag||(attached?'Custom packaging enquiry':'General enquiry')
  const url=product?site+'/products/'+data.bag+'/':''
  const related=project?site+'/cases/'+key+'/':sample?site+'/contact/?bag='+data.bag+'&sample='+key:''
  const ref=sample?(project?'Project':'Sample')+' · '+sample[1]+' · '+key:''
  const origin=data.entryPath&&entryPages[data.entryPath]
  const models=data.models?.split(',')||[]
  const linkedImage=attached&&data.imageFor&&models.includes(data.imageFor)?products[data.imageFor][0]:''
  const coverage=attached?(linkedImage?'For '+linkedImage:models.length?'See customer brief for image scope':'Entire enquiry'):'None'
  const language=({en:'English',es:'Español',zh:'简体中文'})[data.lang]||data.lang
  const dest=[data.destination,data.postalCode].filter(Boolean).join(' ')
  const checklist=[]
  if(kind==='3D Design Enquiry')checklist.push(data.studio
    ?'Open the editable JSON in the matching template. Verify dimensions, artwork and print colours with the buyer before production.'
    :'No editable JSON attached. Ask for the saved design if changes are needed.')
  if(!data.quantity || /^(to confirm|待确认|por confirmar|a confirmar)$/i.test(data.quantity.trim()))checklist.push('Check the customer brief for quantities by item and confirm any missing quantities and units.')
  if(!data.dimensions)checklist.push('Check the brief for dimensions and units. Confirm missing measurements where applicable.')
  const followUp=checklist.join('\n')
  const rows=[
    ['Sales follow-up',followUp],
    ['Editable 3D designs',data.studio],['Company',data.company],[data.bag?'Primary quantity':'Estimated quantity',[data.quantity,data.quantityUnit].filter(Boolean).join(' ')],
    ['Dimensions',data.dimensions],['Colour',data.bagColour],['Style',data.style],['Use',data.usage],
    ['Order type',data.orderMethod],['Stock size',data.stockSize],['Requirements and product list',data.details],
    ['Customer image',coverage],['Form language',language],['Acquisition channel',data.source==='unknown'?'':data.source],['Submitted (UTC)',data.submittedAt]
  ]
  const text=[kind,followUp&&'Sales follow-up: '+followUp,'Customer: '+data.name,'Reply to: '+data.email,'Destination: '+dest,
    origin&&'Reference page: '+origin+'\n'+site+data.entryPath,
    name,url,ref,related,photo&&site+photo,selected&&'Selected design photo: '+site+selected,...models.slice(1).map((id,i)=>'Item '+(i+2)+' · '+products[id][0]+'\n'+site+'/products/'+id+'/'),
    ...Object.entries(data).filter(([key,v])=>v!==''&&!['name','email','destination','entryPath','models','imageFor'].includes(key)).map(([key,v])=>key+': '+v),
    linkedImage&&'Image for: '+linkedImage].filter(Boolean).join('\n\n')
  const link=(path,label)=>'<a style="color:#993610" href="'+escape(site+path)+'">'+escape(label)+'</a>'
  const overview='<div style="padding:14px;background:#f8f5ef;margin-bottom:16px"><strong>'+escape(data.name)+'</strong> · '+escape(dest)+'<br><a style="color:#993610" href="mailto:'+escape(data.email)+'">'+escape(data.email)+'</a>'+
    (origin?'<p>Reference page · '+link(data.entryPath,origin)+'</p>':'')+
    (models.length>1?'<p>Products ('+models.length+')</p>'+models.map((id,i)=>'<div style="margin:6px 0">'+(i+1)+' · '+link('/products/'+id+'/',products[id][0])+'</div>').join(''):'')+'</div>'

  const present=(label,value)=>{
    if(label!=='Requirements and product list'&&label!=='Editable 3D designs')return escape(value)
    return String(value).split(/\r?\n[ \t]*\r?\n/).map(block=>
      '<div style="padding:10px 12px;margin:6px 0;background:#f8f5ef;word-break:break-word">'+escape(block).replace(/\r?\n/g,'<br>')+'</div>').join('')
  }
  const html=`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="background:#f8f5ef;margin:0;padding:12px;font:15px/1.55 Arial,sans-serif;color:#28251f">
  <div style="margin:auto;max-width:600px;background:white;overflow-wrap:anywhere">
  <div style="padding:18px 20px;background:#28251f;color:white;font-weight:bold">YUANEN · ${escape(kind?.startsWith("Product Enquiry – ")&&product?"Product enquiry · "+product[0]:kind||"Website enquiry")}<br><span style="font-weight:normal;color:#f5e7d7">${escape(code)}</span></div>
  <div style="padding:18px 20px">
  ${overview}
  ${data.studio?'<p>'+link('/configure/?mode=3d&bag='+data.bag,'Open matching 3D template')+'</p>':''}
  ${selected?'<p><strong>Selected design reference</strong><br>'+link(selected,'View full photograph')+' · '+link('/cases/'+chosen[1]+'/','View project')+'</p><img width="240" style="max-width:100%;height:auto" src="'+escape(site+selected)+'" alt="Selected design reference">':''}
  ${photo&&photo!==selected?'<div style="margin:20px 0 10px;padding-top:14px;border-top:1px solid #ded6cc"><strong>'+(project?'Project reference':sample?'Colour sample':'Catalogue product')+'</strong></div><img width="240" style="display:block;max-width:100%;height:auto" src="'+escape(site+photo)+'" alt="Catalogue reference">':''}
  <h2 style="font-size:19px;line-height:1.3;margin:12px 0 8px">${escape(name)}</h2>
  ${url?'<a href="'+escape(url)+'">View product</a>':''}
  ${related?'<br><a href="'+escape(related)+'">'+escape(ref)+'</a>':''}
  ${rows.filter(([,v])=>v).map(([label,v])=>'<div style="border-top:1px solid #e5ddd2;margin-top:12px;padding-top:10px"><strong style="font-size:13px;color:#8d391b">'+label+'</strong><br>'+present(label,v)+'</div>').join('')}
  <p style="font-size:13px">Customer agreed to be contacted about this enquiry. Prices and delivery terms require confirmation.</p></div></div></body></html>`
  return {text,html}
}
