import { verify,createPublicKey } from 'node:crypto'
import nodemailer from 'nodemailer'
import { smtpConfig, notification } from '../server/enquiry.mjs'
const key=createPublicKey({key:Buffer.concat([Buffer.from('302a300506032b6570032100','hex'),Buffer.from('Ho3R4o0SgcIOVo5VcvfFKjfX06E1kfJ3DH8i/Cc8hRk=','base64')]),format:'der',type:'spki'})
const recent=new Map()
export default async function retry(req,res){
 res.setHeader('Cache-Control','no-store')
 if(req.method!=='POST')return res.status(405).end()
 const {payload,signature}=req.body||{}
 if(typeof payload!=='string'||payload.length>34000||typeof signature!=='string'||signature.length!==88||!verify(null,Buffer.from(payload),key,Buffer.from(signature,'base64')))return res.status(403).end()
 const {time,data,id,photo}=JSON.parse(payload)
 const now=Math.floor(Date.now()/1000)
 if(!Number.isSafeInteger(time)||Math.abs(now-time)>60)return res.status(403).end()
 for(const [k,v] of recent)if(v<now)recent.delete(k)
 if(recent.has(signature))return res.status(409).end()
 recent.set(signature,now+125)
 const config=smtpConfig(process.env)
 if(!config)return res.status(503).end()
 const {to,...options}=config
 const transport=nodemailer.createTransport(options)
 try{
   const info=await transport.sendMail(notification(config,data,id,photo))
   return res.status(info.accepted?.includes(to)&&!info.rejected?.length?204:502).end()
 }catch{return res.status(502).end()}finally{transport.close()}
}
