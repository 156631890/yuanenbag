import { createHash, randomUUID } from 'node:crypto'
import nodemailer from 'nodemailer'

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
  if (!result.name || !emailPattern.test(result.email) || !/^[a-z0-9-]+$/.test(result.bag) || !result.destination || result.details.length < 10) return null
  if (result.orderMethod && !['0','1','2'].includes(result.orderMethod)) return null
  if (result.orderMethod) result.orderMethod = ['Stock bag + screen printing', 'Stock size + digital colour print', 'Fully custom production'][Number(result.orderMethod)]
  if (body.consent !== true || !['en', 'zh', 'es'].includes(body.lang) || body.website) return null
  // An explicitly blank estimate is valid. Missing or malformed fields are not.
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

// Preserve the editable enquiry as the authoritative record, including on mail retries.
function configuration(details=''){
  const fields={
    catalogueSize:['Catalogue size','目录规格','Medida de catálogo'],
    requestedSize:['Requested dimensions with units','期望尺寸及单位','Medidas con unidades'],
    material:['Material preference','材料偏好','Material preferido'],
    colour:['Colour / Pantone','颜色 / 潘通色号','Color / Pantone'],
    printing:['Branding','印刷需求','Impresión'],
    handles:['Handle','提手','Asas'],
    closure:['Closure','封口','Cierre'],
    sample:['Sample','打样需求','Muestra'],
    targetArrival:['Target arrival','期望到货日期','Fecha de entrega']
  }
  const specs={}
  for(const line of details.split(/\r?\n/)){
    if(/^(Additional requirements|其他要求|Requisitos adicionales) — /.test(line))break
    const [label,...values]=line.split(' — ')
    const key=Object.keys(fields).find(k=>fields[k].includes(label))
    if(key&&values.length&&!specs[key])specs[key]=values.join(' — ')
    if(/^DESIGN \/ (cup|cake|tote|meal) \/ (Original|#[a-f0-9]{6})$/i.test(line)) {
      const [,model,colour]=line.split(' / ')
      specs.template=model
      specs.previewColour=colour
    }
    const view=/^(Front|Back|Side) · (.+)$/.exec(line)
    if(view&&specs.template)specs[view[1].toLowerCase()]=view[2]
  }
  return specs
}

export function notification(config,data,reference,photo) {
  return {
    from:{name:'YUANEN',address:config.auth.user},to:config.to,replyTo:{name:data.name,address:data.email},
    attachments:[{filename:reference+'.json',contentType:'application/json',content:JSON.stringify({schema:'yuanen.enquiry.v1',reference,receivedAt:new Date().toISOString(),hasImage:!!photo,...data,configuration:configuration(data.details)},null,2)}],
    subject:`[YUANEN enquiry] ${data.bag} · ${reference}`,
    text:`New website enquiry\nReference: ${reference}\n\n${Object.entries(data).map(([key,value])=>key+': '+value).join('\n\n')}\n\nReference image: ${photo?'In private inbox':'None'}\nConsent: customer agreed to be contacted about this enquiry.\nPrices and delivery terms require confirmation.`
  }
}

// These bounds protect a warm function instance. They are not a distributed quota.
// No contact data is stored: only salted digests, counts and delivery references.
export function createEnquiryHandler({ env = process.env, createTransport = nodemailer.createTransport, store, now = Date.now } = {}) {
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
        if(raw.length>24000&&!raw.includes('"image"'))return reply(413,{error:'too_large'})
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
    if(typeof image!=='string' || image.length>2796204 || (image&&!store))return reply(422,{error:'invalid_image'})
    if(Buffer.byteLength(JSON.stringify(body??{}))-image.length>24000)return reply(413,{error:'too_large'})
    const data = validate(body)
    if (!data) return reply(400, { error: 'invalid_fields' })
    const config = smtpConfig(env)
    if (!config && !store) return reply(503, { error: 'mail_unavailable' })
    const time = now()
    for (const [key, item] of attempts) if (item.until <= time) attempts.delete(key)
    for (const [key, item] of delivered) if (item.until <= time) delivered.delete(key)
    const fingerprint = digest(JSON.stringify(data)+image)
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
    let transport, saved=false
    const done=async mail=>{
      if(saved){
        try{await store({action:'result',id:reference,attempt:1,mail})}catch{console.error('status_unconfirmed',reference)}
      }
      const result={ok:true,reference,saved,mail}
      delivered.set(fingerprint,{result,until:time+600000})
      return reply(200,result)
    }
    try {
      if(store){
        data.source=['direct','internal','google','bing','baidu','ai','social','other','domestic','campaign'].includes(body.source)?body.source:'unknown'
        try{
          const receipt=await store({action:'save',id:reference,data,image})
          if(receipt.duplicate)return reply(200,{ok:true,reference:receipt.id,saved:true,mail:'duplicate'})
          saved=true
        }catch(e){
          if(e.status===422)return reply(422,{error:'invalid_image'})
          console.error('enquiry_store_unconfirmed',reference)
          if(image)return reply(503,{error:'storage_unavailable'})
        }
      }
      if(!config){if(saved)return await done('failed');return reply(503,{error:'mail_unavailable'})}
      const { to,...options }=config
      transport=createTransport(options)
      const info=await transport.sendMail(notification(config,data,reference,Boolean(image)))
      if (!info.accepted?.some(address => String(address).toLowerCase() === to.toLowerCase()) || info.rejected?.length) throw new Error('recipient_rejected')
      return await done('accepted')
    } catch {
      // Never log the form, SMTP response, credentials or customer address.
      console.error('enquiry_mail_failed', reference)
      if(saved)return await done('failed')
      return reply(502, { error: 'mail_failed', reference })
    } finally { pending.delete(fingerprint); transport?.close() }
  }
}
