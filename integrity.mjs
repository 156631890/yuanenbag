import fs from 'node:fs'
import crypto from 'node:crypto'
import assert from 'node:assert/strict'
const h=JSON.parse(fs.readFileSync('integrity.json'))
const files=new Set([...Object.keys(h),'integrity.json','integrity.mjs'])
function walk(p=''){
 for(const item of fs.readdirSync(p||'.',{withFileTypes:true})){
 const name=p+item.name
 if(!p&&['node_modules','.vercel','.git'].includes(name)&&item.isDirectory())continue
 if(item.isDirectory()){walk(name+'/');continue}
 assert(item.isFile()&&files.delete(name),name)
 if(h[name])assert.equal(crypto.createHash('sha256').update(fs.readFileSync(name)).digest('hex'),h[name],name)
 }}
walk();assert.equal(files.size,0)
await import('./api/enquiry.js');await import('./api/cn-notify.js')
console.log('verified',Object.keys(h).length)
