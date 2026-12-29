import {products as adProducts} from './server/mail-catalog.mjs'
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
const clarityDigest='dd70677b6e88ca40ca025e5aeae49dacfa933c69fc9d3a6c357b368b8ce898c4'
const finalDigest='68b2e72aa57f70935d10487e72323aa10d5ad25f9cbf5c2e98d85b701baf50d0'
const updatedUrl='/assets/measurement-'+finalDigest.slice(0,8)+'.js'
const generated='dist'+updatedUrl
const imports=JSON.stringify({imports:{[originalUrl]:updatedUrl}})
const map='<script type="importmap">'+imports+'</script>'
const pages=[]
let offset=0
for(const n of Object.keys(manifest).sort()){
 if(n==='dist/yandex_b6704d26351a859f.html'){assert.equal(sha(fs.readFileSync(n)),manifest[n]);continue}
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
   assert(eligible && existing.equals(tagged(data,n)),n)
   fs.writeFileSync(n,data)
  }
 }
 else fs.writeFileSync(n,data,{flag:'wx'})
}
assert.equal(offset,packed.length)
if(fs.existsSync(generated)){
 assert.equal(sha(fs.readFileSync(generated)),finalDigest)
 fs.unlinkSync(generated)
}
await import('./integrity.mjs')

function tagged(data,n){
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
 const claim=n==='dist/index.html' ? '<meta name="p:domain_verify" content="e41c0c907ac255fecf81fcc7c12a0d3a">' : ''
 return Buffer.from(cleaned.replaceAll(originalUrl,updatedUrl).replace('<head>','<head>'+headMap).replace('</head>',tag+claim+'</head>'))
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
 const base=withClarity(updated)
 assert.equal(sha(base),clarityDigest)
 const measured=withAds(base)
 console.log('asset',sha(measured))
 assert.equal(sha(measured),finalDigest)
 fs.writeFileSync(generated,measured,{flag:'wx'})
 for(const n of pages){
  const original=fs.readFileSync(n)
  const output=tagged(original,n)
  fs.writeFileSync(n,output)
  assert(fs.readFileSync(n).equals(output),n)
 }
 console.log('Verified production measurement on',pages.length,'pages')
}

// Extend the existing three-language preference dialog. An older GA choice
// never implies consent for session replay. Only public production pages
// with their own explicit opt-in can load the Microsoft script.
function withClarity(source){
 const runtime=`
const yeReplayKey="yuanen-clarity-opt-in-v1";
function yeReplayConsent(){
 try{return localStorage.getItem(yeReplayKey)==="yes"}catch{return false}
}
function yeReplayLoad(){
 if(!pr()||!yeReplayConsent()||!["granted","ads-granted"].includes(mr())||window.clarity)return;
 if(location.search||location.hash||/\\/(?:contact|enquiry|privacy|configure)(?:\\/|$)/i.test(location.pathname))return;
 if(document.referrer.includes("?")||document.referrer.includes("#"))return;
 document.body.setAttribute("data-clarity-mask","true");
 window.clarity=function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};
 window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});
 const script=document.createElement("script");
 script.async=true;
 script.src="https://www.clarity.ms/tag/1007wcrex28";
 script.referrerPolicy="strict-origin";
 document.head.appendChild(script);
}
function yeReplayChoice(allow){
 try{localStorage.setItem(yeReplayKey,allow?"yes":"no")}catch{return}
 if(allow)yeReplayLoad();
 else yeReplayStop();
}
function yeReplayStop(){
 if(window.clarity){
  window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"denied"});
  window.clarity("stop");
 }
 for(const name of ["_clck","_clsk"])for(const domain of ["","; Domain=yuanenbag.com"])
  document.cookie=name+"=; Max-Age=0; Path=/; Secure; SameSite=Lax"+domain;
 if(window.clarity)location.reload();
}
if(typeof window!=="undefined"){
 window.addEventListener("storage",ev=>{
  if((ev.key===yeReplayKey||ev.key===or||ev.key===null)&&(!yeReplayConsent()||!["granted","ads-granted"].includes(mr())))yeReplayStop()
 });
}
`
 const notice=JSON.stringify([
  "Optional Microsoft Clarity uses cookies to create heatmaps and replay masked clicks and scrolling for site improvements. No advertising use. Uncheck this option or decline statistics to withdraw.",
  "可选的 Microsoft Clarity 使用 Cookie 生成热力图，回放经遮罩处理的点击和滚动，用于改善网站体验，不用于广告。取消勾选或拒绝统计即可撤回。",
  "Microsoft Clarity usa cookies opcionales para mapas de calor y reproducciones con datos ocultos de clics y desplazamientos. Solo para mejorar el sitio, sin fines publicitarios. Desmarque la opción o rechace las estadísticas para retirar el permiso."
 ])
 const description='o(...'+notice+')'
 const option='(0,b.jsxs)("label",{style:{display:"block",fontSize:"13px",lineHeight:1.5,marginBottom:"12px"},children:[(0,b.jsx)("input",{type:"checkbox",id:"ye-clarity",defaultChecked:yeReplayConsent(),style:{width:"auto",height:"auto",marginRight:"7px"}}),'+description+']}),'
 const once=(a,z)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,()=>z)}
 once('function Er({lang:e,showSettings:t})',runtime+'function Er({lang:e,showSettings:t})')
 once('a(mr()===null),yr()', 'a(mr()===null),yr(),yeReplayLoad()')
 once('function s(e){_r(e),a(!1)}','function s(e){_r(e),yeReplayChoice(e!=="denied"&&!!document.getElementById("ye-clarity")?.checked),a(!1)}')
 once('t&&(0,b.jsx)(`div`,{className:`container analytics-settings`','t&&(0,b.jsxs)(`div`,{className:`container analytics-settings`')
 once('analytics-settings`,children:(0,b.jsx)', 'analytics-settings`,children:[(0,b.jsx)("p",{children:'+description+'}),(0,b.jsx)')
 once('Cambiar preferencia de estadísticas`)})})','Cambiar preferencia de estadísticas`)})]})')
 once('className:`analytics-consent`,','className:`analytics-consent`,style:{maxHeight:"85vh",overflowY:"auto"},')
 once('Puede cambiar su elección en Privacidad.`)}),','Puede cambiar su elección en Privacidad.`)}),'+option)
 return source
}

function withAds(source){
 const runtime='const yePublicBags=new Set('+JSON.stringify(Object.keys(adProducts))+');\n'+fs.readFileSync('server/consent-client.js','utf8')
 const once=(a,z)=>{assert.equal(source.split(a).length,2,a);source=source.replace(a,()=>z)}
 const notice=JSON.stringify([
 'Optional Meta Pixel and Conversions API. With ad measurement, share page visits, WhatsApp clicks and successful enquiries with Meta, including URL, cookies, IP and browser details. No form contents. Uncheck to withdraw.',
 '可选 Meta Pixel 和转化 API。选择广告衡量后，向 Meta 分享访问、WhatsApp 点击和成功询盘事件，含网址、Cookie、IP 和浏览器信息，不发送表单内容。取消勾选即可撤回。',
 'Meta Pixel y API de conversiones opcionales. Con medición publicitaria se comparten visitas, clics de WhatsApp y consultas enviadas, URL, cookies, IP y navegador con Meta. Sin contenido del formulario. Desmarque para revocar.'
 ])
 const label='(0,b.jsxs)("label",{style:{display:"block",fontSize:"13px",marginBottom:"12px"},children:[(0,b.jsx)("input",{id:"ye-meta",type:"checkbox",defaultChecked:yeMetaAllowed(),style:{width:"auto",height:"auto",marginRight:"7px"}}),o(...'+notice+')]}),'
 const marker='(0,b.jsxs)("label",{style:{display:"block",fontSize:"13px",lineHeight:1.5,marginBottom:"12px"},children:[(0,b.jsx)("input",{type:"checkbox",id:"ye-clarity"'
 once(marker,label+marker)
 once('function Er({lang:e,showSettings:t})',runtime+'function Er({lang:e,showSettings:t})')
 once('yr(),yeReplayLoad()', 'yr(),yeReplayLoad(),yeAdsLoad()')
 once('_r(e),yeReplayChoice(', '_r(e),yeAdChoice(e),yeReplayChoice(')
 once('Sr.add(t),wr(', 'Sr.add(t),yeMetaEvent("Lead",t),wr(')
 // React cancels draft links. Measure only the uncancelled outbound click after React handles it.
 once('document.addEventListener(`click`,Tr,!0)','document.addEventListener(`click`,Tr,!1)')
 once('function Tr(e){let t=e.target?.closest?.(`a[href]`)','function Tr(e){if(e.defaultPrevented)return;let t=e.target?.closest?.(`a[href]`)')
 once('function wr(e,t){if(!dr','function wr(e,t){if(e==="enquiry_whatsapp_open")yeMetaEvent("Contact");if(!dr')
 return source
}
