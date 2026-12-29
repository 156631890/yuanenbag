import {studioMail} from './studio-mail.mjs'
import {entryPages,products} from './mail-catalog.mjs'
import {matchReference,enquiryCard} from './mail-layout.mjs'
import sharp from 'sharp'
import { createHash, randomUUID } from 'node:crypto'
import nodemailer from 'nodemailer'

const catalogSize=Object.keys(products).length
const modelLimit=Object.keys(products).join(",").length
const maxBytes = 2_830_000
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/
const fields = { name: 80, email: 160, company: 140, bag: 120, style: 100, usage: 100, dimensions: 100, destination: 100, postalCode: 20, orderMethod: 20, stockSize: 80, bagColour: 80, details: 3000 }

function validate(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null
  const result = {}
  for (const [key, max] of Object.entries(fields)) {
    if (body[key] !== undefined && typeof body[key] !== 'string') return null
    const value = (body[key] || '').trim()
    if (value.length > max || (key !== 'details' && /[\r\n\x00-\x1f]/.test(value))) return null
    result[key] = value
  }
  if (!result.name || !emailPattern.test(result.email) || (result.bag && !/^[a-z0-9-]+$/.test(result.bag)) || !result.destination || result.details.length < 10) return null
  if (result.orderMethod && !['0','1','2'].includes(result.orderMethod)) return null
  if (result.orderMethod) result.orderMethod = ['Stock bag + screen printing', 'Stock size + digital colour print', 'Fully custom production'][Number(result.orderMethod)]
  if (body.consent !== true || !['en', 'zh', 'es'].includes(body.lang) || body.website) return null
  // An explicitly blank estimate is valid. Missing or malformed fields are not.
  if(typeof body.entryPath==='string' && Object.hasOwn(entryPages,body.entryPath))result.entryPath=body.entryPath
  if(typeof body.models==='string' && body.models.length<=modelLimit){
    const ids=body.models.split(',')
    if(ids[0]===result.bag && ids.length<=catalogSize && new Set(ids).size===ids.length && ids.every(id=>Object.hasOwn(products,id))){
      result.models=ids.join(',')
      if(ids.includes(body.imageFor))result.imageFor=body.imageFor
    }
  }
  const count=Number(body.itemCount)
  if(result.bag && Number.isInteger(count) && count>1 && count<=catalogSize)result.itemCount=count
  const entryProject=result.entryPath?.match(/^\/(?:(?:es|zh)\/)?cases\/([a-z0-9-]+)\/$/)?.[1]
  const reference=body.catalogRef||entryProject
  if(result.bag && matchReference(result.bag,reference))result.catalogRef=reference
  if (body.quantity === '') return { ...result, quantity: 'To confirm', lang: body.lang }
  const quantity = String(body.quantity ?? '')
  if (!/^\d{1,9}$/.test(quantity) || Number(quantity) < 1 || Number(quantity) > 100000000) return null
  if (body.quantityUnit !== undefined && !['pieces','rolls','sheets'].includes(body.quantityUnit)) return null
  return { ...result, quantity, ...(body.quantityUnit && { quantityUnit: body.quantityUnit }), lang: body.lang }
}

export function smtpConfig(env) {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass } = env
  const port = Number(env.SMTP_PORT || 465)
  const to = env.ENQUIRY_TO || 'info@yuanenbag.com'
  if (!host || !user || !pass || !emailPattern.test(user) || !emailPattern.test(to) || ![465, 587].includes(port)) return null
  return { host, port, secure: port === 465, requireTLS: true, auth: { user, pass },
    connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
    disableFileAccess: true, disableUrlAccess: true, to }
}

async function attachment(encoded){
  if(typeof encoded!=='string'||encoded.length>2796204)return null
  const content=Buffer.from(encoded,'base64')
  if(content.length>2097152||!content.length||content.toString('base64')!==encoded)return null
  const types={jpeg:'image/jpeg',png:'image/png',webp:'image/webp'}
  try{
    const input=sharp(content,{limitInputPixels:12000000,failOn:'warning'})
    const {format,width,height,pages}=await input.metadata()
    if(!Object.hasOwn(types,format)||width>5000||height>5000||width*height>12000000||pages>1)return null
    await input.resize(8,8,{fit:'inside'}).raw().toBuffer()
    return {content,contentType:types[format],extension:format==='jpeg'?'jpg':format}
  }catch{return null}
}

export function notification(config,data,reference,photo,files=[]) {
  const kind=files.length?'3D Design Enquiry':!data.bag ? (photo?'Custom Packaging Enquiry':'General Enquiry')
    : /\b3D\s+W×D×H/i.test(data.details)?'3D Design Enquiry'
    : data.itemCount>1?'Quotation Request – '+data.itemCount+' Products'
    : data.bag==='custom'?'Custom Packaging Enquiry':'Product Enquiry – '+data.bag
  const card=enquiryCard(data,reference,Boolean(photo),kind)
  return {
    from:{name:'YUANEN',address:config.auth.user},to:config.to,replyTo:{name:data.name,address:data.email},
    attachments:[...files,...(photo?[{filename:reference+'.'+photo.extension,content:photo.content,contentType:photo.contentType}]:[])],
    subject:`[YUANEN] ${kind} · ${reference}`,
    html:card.html,
    text:`New website enquiry\nReference: ${reference}\n\n${card.text}\n\nReference image: ${photo?'Attached to this email':'None'}\nConsent: customer agreed to be contacted about this enquiry.\nPrices and delivery terms require confirmation.`
  }
}

// These bounds protect a warm function instance. They are not a distributed quota.
// No contact data is stored: only salted digests, counts and delivery references.
export function createEnquiryHandler({ env = process.env, createTransport = nodemailer.createTransport, now = Date.now } = {}) {
  const attempts = new Map(), delivered = new Map(), pending = new Set()
  const salt = randomUUID()
  const digest = value => createHash('sha256').update(salt + value).digest('hex')
  return async function enquiry(req, res) {
    res.setHeader('Cache-Control', 'no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    const reply = (status, data) => { res.statusCode = status; res.end(JSON.stringify(data)) }
    if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(405, { error: 'method_not_allowed' }) }
    const origins = new Set(['https://yuanenbag.com', 'https://www.yuanenbag.com', 'https://yuanenbag.vercel.app'])
    if (env.VERCEL_URL) origins.add(`https://${env.VERCEL_URL}`)
    if (env.NODE_ENV !== 'production' && !env.VERCEL) origins.add('http://127.0.0.1:4175')
    if (!origins.has(req.headers.origin)) return reply(403, { error: 'origin_not_allowed' })
    if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) return reply(415, { error: 'json_required' })
    if (Number(req.headers['content-length']) > maxBytes) return reply(413, { error: 'too_large' })
    let body
    try {
      if (req.body !== undefined) {
        const raw = typeof req.body === 'string' || Buffer.isBuffer(req.body) ? req.body.toString() : JSON.stringify(req.body)
        if (Buffer.byteLength(raw) > maxBytes) return reply(413, { error: 'too_large' })
        if(raw.length>24000&&!raw.includes('"image"')&&!raw.includes('"designs"'))return reply(413,{error:'too_large'})
        body = JSON.parse(raw)
      } else {
        const chunks = []; let bytes = 0
        for await (const chunk of req) {
          bytes += Buffer.byteLength(chunk)
          if (bytes > maxBytes) return reply(413, { error: 'too_large' })
          chunks.push(Buffer.from(chunk))
        }
        body = JSON.parse(Buffer.concat(chunks).toString('utf8'))
      }
    } catch { return reply(400, { error: 'invalid_json' }) }
    const image=body?.image??''
    if(typeof image!=='string' || image.length>2796204)return reply(422,{error:'invalid_image'})
    const {designs=[],...rest}=body??{}
    if(!Array.isArray(designs)||designs.length>2||designs.some(x=>!x||typeof x.file!=='string'||typeof x.name!=='string'||(x.preview!==undefined&&typeof x.preview!=='string')||Object.keys(x).some(k=>!['name','file','preview'].includes(k))))return reply(422,{error:'invalid_design'})
    if(Buffer.byteLength(JSON.stringify(rest))-image.length>24000)return reply(413,{error:'too_large'})
    const data = validate(body)
    if (!data) return reply(400, { error: 'invalid_fields' })
    const config = smtpConfig(env)
    if (!config) return reply(503, { error: 'mail_unavailable' })
    const time = now()
    for (const [key, item] of attempts) if (item.until <= time) attempts.delete(key)
    for (const [key, item] of delivered) if (item.until <= time) delivered.delete(key)
    const fingerprint = digest(JSON.stringify(data)+image+JSON.stringify(designs))
    const previous = delivered.get(fingerprint)
    if (previous) return reply(200, previous.result)
    if (pending.has(fingerprint)) { res.setHeader('Retry-After', '15'); return reply(409, { error: 'already_sending' }) }
    const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'unknown'
    const keys = [digest(String(ip)), digest(data.email.toLowerCase())]
    if (keys.some(key => (attempts.get(key)?.count || 0) >= 5) || attempts.size > 10000 || pending.size >= 10) {
      res.setHeader('Retry-After', '600'); return reply(429, { error: 'too_many_requests' })
    }
    for (const key of keys) {
      const entry = attempts.get(key) || { count: 0, until: time + 600000 }
      entry.count++; attempts.set(key, entry)
    }
    pending.add(fingerprint)
    const reference = `YE-${randomUUID()}`
    let transport
    try {
      const photo=image?await attachment(image):null
      if(image&&!photo)return reply(422,{error:'invalid_image'})
      let files=[]
      if(designs.length){
        try{
          const result=await studioMail(designs,data.bag,reference,attachment)
          // Keep request-level values separate from A/B design quantities.
          const brief = [
            'ENQUIRY / '+reference, 'Product: '+data.bag,
            'Request quantity: '+[data.quantity,data.quantityUnit].filter(Boolean).join(' '),
            'Destination: '+data.destination,
            designs.length>1?'Check quantities for A and B separately. Do not duplicate the request quantity.':'',
            'Review customer notes in the original enquiry before quoting.'
          ].filter(Boolean).join('\n')
          files=result.files.map(file=>file.filename.endsWith('-review.txt')
            ? {...file,content:Buffer.concat([Buffer.from(brief+'\n\n'),file.content])}
            : file)
          const restore={schema:'YE-enquiry-1',reference,
            image:photo?'data:'+photo.contentType+';base64,'+photo.content.toString('base64'):'',
            request:{...data,submittedAt:new Date(time).toISOString()},designs:designs.map(x=>JSON.parse(x.file))}
          files.push({filename:reference+'-restore.json',content:Buffer.from(JSON.stringify(restore)),contentType:'application/json'})
          data.studio=result.summary+'\nSales only: Export → Restore enquiry → '+reference+'-restore.json. Keep this file private. / 跟单专用，请勿转发工厂。'
        }catch{return reply(422,{error:'invalid_design'})}
      }
      data.source=['direct','internal','google','bing','baidu','ai','social','other','domestic','campaign'].includes(body.source)?body.source:'unknown'
      data.submittedAt=new Date(time).toISOString()
      const { to,...options }=config
      transport=createTransport(options)
      const info=await transport.sendMail(notification(config,data,reference,photo,files))
      if (!info.accepted?.some(address => String(address).toLowerCase() === to.toLowerCase()) || info.rejected?.length) throw new Error('recipient_rejected')
      const result={ok:true,reference,mail:'accepted'}
      delivered.set(fingerprint,{result,until:time+600000})
      await reportLead(env,req,reference).catch(()=>{})
      return reply(200,result)
    } catch {
      // Never log the form, SMTP response, credentials or customer address.
      console.error('enquiry_mail_failed', reference)
      return reply(502, { error: 'mail_failed', reference })
    } finally { pending.delete(fingerprint); transport?.close() }
  }
}

async function reportLead(env,req,id){
  const token=env.META_CAPI_TOKEN
  const h=req.headers
  if(!token||env.VERCEL_ENV!=='production'||h.host!=='yuanenbag.com'||h.origin!=='https://yuanenbag.com'||!/(?:^|; *)__Host-ye-meta-v1=yes(?:;|$)/.test(h.cookie||''))return
  const ip=h['x-vercel-forwarded-for']?.split(',')[0]?.trim()
  const agent=h['user-agent']
  if(!ip||!agent)return
  let source
  try{const u=new URL(h.referer);if(u.origin!==h.origin)return;source=u.origin+u.pathname}catch{return}
  const event={event_name:'Lead',event_id:id,event_time:Math.floor(Date.now()/1000),action_source:'website',
    event_source_url:source,user_data:{client_ip_address:ip,client_user_agent:agent}}
  try{
    const r=await fetch('https://graph.facebook.com/v25.0/29771663082434488/events',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(2200),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({data:[event]})})
    console.info(r.ok&&(await r.json()).events_received===1?'meta_lead_received':'meta_lead_not_confirmed')
  }catch{console.warn('meta_lead_unavailable')}
}
