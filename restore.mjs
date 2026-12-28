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
const pages=[]
let offset=0
for(const n of Object.keys(manifest).sort()){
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
await import('./integrity.mjs')

function tagged(data){
 const html=data.toString('utf8')
 assert(!html.includes('ga4-measurement-id') && html.split('</head>').length===2)
 return Buffer.from(html.replace('</head>',tag+'</head>'))
}
if(release){
 assert(pages.includes('dist/index.html') && pages.includes('dist/contact/index.html'))
 for(const n of pages){
  const original=fs.readFileSync(n)
  const output=tagged(original)
  fs.writeFileSync(n,output)
  assert(fs.readFileSync(n).equals(output),n)
 }
 console.log('Verified production measurement on',pages.length,'pages')
}
