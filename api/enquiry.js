import { sign } from 'node:crypto'
import key from '../server/desk-private.mjs'
import { createEnquiryHandler } from '../server/enquiry.mjs'
async function store(message) {
  const body=JSON.stringify(message)
  const time=String(Math.floor(Date.now()/1000))
  const signature=sign(null,Buffer.from(time+'.'+body),key).toString('base64')
  const response=await fetch('https://www.yuanenbag.cn/_ye-intl-intake',{
    method:'POST', headers:{'Content-Type':'application/json','X-Ye-Time':time,'X-Ye-Signature':signature},
    body,redirect:'error',signal:AbortSignal.timeout(11000)
  })
  if(!response.ok)throw Object.assign(new Error('Storage unavailable'),{status:response.status})
  const data=await response.json()
  if(!data.ok)throw new Error('Invalid receipt')
  return data
}
const handler=createEnquiryHandler({store})
export default async function enquiry(req,res){
  if(req.method==='GET' && req.query?.health==='storage'){
    res.setHeader('Cache-Control','no-store')
    try {const result=await store({action:'probe'});return res.status(result.image?200:503).end()}
    catch{return res.status(503).end()}
  }
  return handler(req,res)
}
