import {createEnquiryHandler,smtpConfig} from '../server/enquiry.mjs'

const handler=createEnquiryHandler()
export default function enquiry(req,res){
  if(req.method==='GET' && req.query?.health==='mail'){
    res.setHeader('Cache-Control','no-store')
    const cfg=smtpConfig(process.env)
    return res.status(cfg?.to==='info@yuanenbag.com'?204:503).end()
  }
  return handler(req,res)
}
