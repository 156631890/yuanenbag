import fs from 'node:fs'
import crypto from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const manifest=JSON.parse(fs.readFileSync('integrity.json'))
const packed=fs.readFileSync('pages.bin')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
assert.equal(sha(packed),manifest['pages.bin'])
// The archive contains untagged pages. Check its original hashes before adding
// the public measurement ID. Only the production hostname can start gtag,
// and the client still requires an explicit visitor choice.
const tag='<meta name="ga4-measurement-id" content="G-7V3Z7X6D69">'
const release=!process.env.VERCEL_ENV || process.env.VERCEL_ENV==='production'
// All chunks importing the original immutable module must share the same
// replacement, including lazy-loaded modules. Keep the archived JS intact.
const originalUrl='/assets/CyD6x-KE.js'
const digest='c824854930a3d7b144fd42b381f610d1713e37a6043e1ccab82c270d6037a96c'
const updatedUrl='/assets/measurement-'+digest.slice(0,8)+'.js'
const generated='dist'+updatedUrl
const imports=JSON.stringify({imports:{[originalUrl]:updatedUrl}})
const map='<script type="importmap">'+imports+'</script>'
const pages=[]
let offset=0
for(const n of Object.keys(manifest).sort()){
 if(n==='dist/erp-reports/index.html'||n==='dist/erp-reports/privacy/index.html')continue
 if(!n.startsWith('dist/')||!/[.](html|css|js)$/.test(n))continue
 assert(!n.includes('..')&&!n.includes('\\'))
 const size=packed.readUInt32BE(offset);offset+=4
 const data=gunzipSync(packed.subarray(offset,offset+size),{maxOutputLength:16000000})
 offset+=size
 assert.equal(sha(data),manifest[n],n)
 fs.mkdirSync(n.slice(0,n.lastIndexOf('/')),{recursive:true})
 const eligible=n.endsWith('.html') && data.includes('<meta name="robots" content="index, follow">')
 if(eligible) pages.push(n)
 if(fs.existsSync(n)){
  const existing=fs.readFileSync(n)
  if(sha(existing)!==manifest[n]){
   assert(eligible && existing.equals(tagged(data)),n)
   fs.writeFileSync(n,data)
  }
 }
 else fs.writeFileSync(n,data,{flag:'wx'})
}
assert.equal(offset,packed.length)
if(fs.existsSync(generated)){
 assert.equal(sha(fs.readFileSync(generated)),digest)
 fs.unlinkSync(generated)
}
await import('./integrity.mjs')

function tagged(data){
 const html=data.toString('utf8')
 assert(!html.includes('ga4-measurement-id') && html.split('</head>').length===2)
 assert(html.includes('<head>') && html.includes(originalUrl))
 let headMap=map
 const cleaned=html.replace(/(<script type="importmap"[^>]*>)(.*?)<\/script>/g,(_,open,body)=>{
  assert.equal(headMap,map)
  const existing=JSON.parse(body)
  existing.imports[originalUrl]=updatedUrl
  headMap=open+JSON.stringify(existing)+'</script>'
  return ''
 })
 return Buffer.from(cleaned.replaceAll(originalUrl,updatedUrl).replace('<head>','<head>'+headMap).replace('</head>',tag+'</head>'))
}
if(release){
 assert(pages.includes('dist/index.html') && pages.includes('dist/contact/index.html'))
 // Send a single automatic GA4 view on initial config. Keep consent
 // updates, subsequent config calls and Ads conversion handling unchanged.
 const js=fs.readFileSync('dist'+originalUrl,'utf8')
 const updated=js.replace('n.gtag(`config`,e,{...r,send_page_view:!1,allow_google_signals',
                          'n.gtag(`config`,e,{...r,send_page_view:!0,allow_google_signals')
                 .replace('n.gtag(`event`,`page_view`,{...r,send_to:e})','')
 assert.equal(sha(updated),digest)
 fs.writeFileSync(generated,updated,{flag:'wx'})
 for(const n of pages){
  const original=fs.readFileSync(n)
  const output=tagged(original)
  fs.writeFileSync(n,output)
  assert(fs.readFileSync(n).equals(output),n)
 }
 console.log('Verified production measurement on',pages.length,'pages')
}
