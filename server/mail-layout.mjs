import {products,references} from './mail-catalog.mjs'

const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function matchReference(bag,key){
  return typeof key==='string' && Object.hasOwn(references,key) && references[key][0]===bag
}

export function enquiryCard(data,code,attached){
  const site='https://yuanenbag.com'
  const product=Object.hasOwn(products,data.bag)?products[data.bag]:null
  const key=matchReference(data.bag,data.catalogRef)?data.catalogRef:''
  const sample=key?references[key]:null
  const project=sample && !/^\d+$/.test(key)
  const photo=sample?.[2]||product?.[1]
  const name=product?.[0]||data.bag
  const url=product?site+'/products/'+data.bag+'/':''
  const related=project?site+'/cases/'+key+'/':sample?site+'/contact/?bag='+data.bag+'&sample='+key:''
  const ref=sample?(project?'Project':'Sample')+' · '+sample[1]+' · '+key:''
  const text=[name,url,ref,related,photo&&site+photo].filter(Boolean).join('\n')
  const rows=[
    ['Customer',data.name],['Email',data.email],['Company',data.company],
    ['Destination',[data.destination,data.postalCode].filter(Boolean).join(' ')],
    ['Quantity',[data.quantity,data.quantityUnit].filter(Boolean).join(' ')],
    ['Dimensions',data.dimensions],['Colour',data.bagColour],['Style',data.style],['Use',data.usage],
    ['Order type',data.orderMethod],['Stock size',data.stockSize],['Details',data.details],
    ['Customer image',attached?'Attached':'None'],['Language',data.lang],['Source',data.source],['Submitted',data.submittedAt]
  ]
  const html=`<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="background:#eef4fa;margin:0;padding:12px;font:15px/1.55 Arial,sans-serif;color:#12334d">
  <div style="margin:auto;max-width:600px;background:white;overflow-wrap:anywhere">
  <div style="padding:18px 20px;background:#103454;color:white;font-weight:bold">YUANEN · Website enquiry<br><span style="font-weight:normal;color:#d0e5f6">${escape(code)}</span></div>
  <div style="padding:18px 20px">
  ${photo?'<img width="240" style="max-width:100%;height:auto" src="'+escape(site+photo)+'" alt="Catalogue reference">':''}
  <h2 style="font-size:19px;line-height:1.3;margin:12px 0 8px">${escape(name)}</h2>
  ${url?'<a href="'+escape(url)+'">View product</a>':''}
  ${related?'<br><a href="'+escape(related)+'">'+escape(ref)+'</a>':''}
  ${rows.filter(([,v])=>v).map(([label,v])=>'<div style="border-top:1px solid #dbe6ee;margin-top:12px;padding-top:10px"><strong style="font-size:13px;color:#456884">'+label+'</strong><br>'+escape(v).replace(/\r?\n/g,'<br>')+'</div>').join('')}
  <p style="font-size:13px">Customer agreed to be contacted about this enquiry. Prices and delivery terms require confirmation.</p></div></div></body></html>`
  return {text,html}
}
