import fs from 'node:fs'
import crypto from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const manifest=JSON.parse(fs.readFileSync('integrity.json'))
const packed=fs.readFileSync('pages.bin')
const sha=b=>crypto.createHash('sha256').update(b).digest('hex')
assert.equal(sha(packed),manifest['pages.bin'])
let offset=0
for(const n of Object.keys(manifest).sort()){
 if(!n.startsWith('dist/')||!/[.](html|css|js)$/.test(n))continue
 assert(!n.includes('..')&&!n.includes('\\'))
 const size=packed.readUInt32BE(offset);offset+=4
 const data=gunzipSync(packed.subarray(offset,offset+size),{maxOutputLength:16000000})
 offset+=size
 assert.equal(sha(data),manifest[n],n)
 fs.mkdirSync(n.slice(0,n.lastIndexOf('/')),{recursive:true})
 if(fs.existsSync(n))assert.equal(sha(fs.readFileSync(n)),manifest[n],n)
 else fs.writeFileSync(n,data,{flag:'wx'})
}
assert.equal(offset,packed.length)
await import('./integrity.mjs')
