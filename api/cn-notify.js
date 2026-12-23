import { createPublicKey, verify } from 'node:crypto'
import nodemailer from 'nodemailer'

// Only the domestic WordPress server holds the corresponding signing key.
const key = createPublicKey({format:'jwk', key:{kty:'OKP',crv:'Ed25519',x:Buffer.from('NUeP9WooPqhmnQwN30DRdafV7PAo8i3iv3YzJTI5eWI=','base64').toString('base64url')}})
const recent = new Map()
const address = 'info@yuanenbag.com'

export default async function notify(req,res) {
  res.setHeader('Cache-Control','no-store')
  const reply = status => { res.statusCode = status; res.end() }
  if (req.method !== 'POST') return reply(405)
  const { id, time, signature } = req.body ?? {}
  const now = Math.floor(Date.now()/1000)
  if (typeof id !== 'string' || !/^(test|[1-9]\d{0,12})$/.test(id) ||
      !Number.isSafeInteger(time) || Math.abs(now-time)>60 ||
      typeof signature !== 'string' || signature.length!==88 ||
      !verify(null,Buffer.from('yuanen-cn-v1:'+id+':'+time),key,Buffer.from(signature,'base64'))) return reply(403)
  for(const [value,expiry] of recent) if(expiry < now) recent.delete(value)
  if(recent.has(signature)) return reply(409)
  recent.set(signature,now+125)
  const {SMTP_HOST:host, SMTP_USER:user, SMTP_PASS:pass, SMTP_PORT:port='465'} = process.env
  if(!pass || user!==address || !['smtp.qiye.aliyun.com','smtp.mxhichina.com'].includes(host) ||
     !['465','587'].includes(port)) return reply(503)
  const mail = nodemailer.createTransport({ host, port:Number(port), secure:port==='465', requireTLS:true,
    auth:{user,pass}, connectionTimeout:6000,greetingTimeout:6000,socketTimeout:9000,
    disableFileAccess:true,disableUrlAccess:true })
  try {
    const test = id==='test'
    const result = await mail.sendMail({from:{name:'远恩国内官网',address},to:address,
      subject:test?'远恩国内官网咨询通知测试':'远恩国内官网收到新咨询 #'+id,
      text:test?'国内官网邮件通知测试。本邮件不含客户资料，无需回复。':
        '请登录国内官网后台查看并跟进客户需求。\nhttps://www.yuanenbag.cn/wp-admin/post.php?post='+id+'&action=edit'})
    return reply(result.accepted?.includes(address) ? 204 : 502)
  } catch { return reply(502) } finally { mail.close() }
}
