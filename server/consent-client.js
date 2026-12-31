const yeMetaCookie="__Host-ye-meta-v1"
function yeMetaAllowed(){
 return !!pr()&&mr()==="ads-granted"&&document.cookie.split("; ").includes(yeMetaCookie+"=yes")
}
function yeSafeUrl(){
 // Only known campaign identifiers and catalog slugs may reach the browser pixel.
 for(const raw of [location.href,document.referrer]){
  if(!raw)continue
  let u
  try{u=new URL(raw)}catch{return false}
  if(u.hash||u.username||u.password)return false
  const seen=new Set()
  for(const [key,value] of u.searchParams){
   if(seen.has(key))return false
   seen.add(key)
   if(key==="bag"&&u.hostname==="yuanenbag.com"&&yePublicBags.has(value))continue
   if(["utm_source","utm_medium","utm_campaign","utm_id"].includes(key)&&/^[a-zA-Z0-9_-]{1,100}$/.test(value))continue
   if(["fbclid","gclid","gbraid","wbraid"].includes(key)&&/^[a-zA-Z0-9_-]{1,256}$/.test(value))continue
   return false
  }
 }
 return true
}
function yeAdScript(src){
 const el=document.createElement("script")
 el.async=true;el.src=src;el.referrerPolicy="strict-origin";document.head.appendChild(el)
}
let yeGtm=false,yePixel=false
function yeAdsLoad(){
 if(!pr()||mr()!=="ads-granted")return
 if(!yeGtm){
  yeGtm=true
  window.dataLayer=window.dataLayer||[]
  window.dataLayer.push({"gtm.start":Date.now(),event:"gtm.js"})
  yeAdScript("https://www.googletagmanager.com/gtm.js?id=GTM-KNBJ5SW6")
 }
 if(!yeMetaAllowed()||!yeSafeUrl()||yePixel||window.fbq)return
 const f=window.fbq=window._fbq=function(){f.callMethod?f.callMethod.apply(f,arguments):f.queue.push(arguments)}
 f.push=f;f.loaded=true;f.version="2.0";f.queue=[]
 yePixel=true
 f("consent","grant")
 f("set","autoConfig",false,"29771663082434488")
 f("init","29771663082434488")
 f("trackSingle","29771663082434488","PageView")
 yeAdScript("https://connect.facebook.net/en_US/fbevents.js")
}
function yeAdChoice(value){
 const allow=value==="ads-granted"&&document.getElementById("ye-meta")?.checked
 document.cookie=yeMetaCookie+(allow?"=yes; Max-Age=15552000":"=; Max-Age=0")+"; Path=/; Secure; SameSite=Lax"
 if(!allow){
  if(yePixel)window.fbq("consent","revoke")
  for(const key of ["_fbp","_fbc"])for(const domain of ["","; Domain=yuanenbag.com"])
    document.cookie=key+"=; Max-Age=0; Path=/; Secure; SameSite=Lax"+domain
  if(yePixel||yeGtm&&value!=="ads-granted"){location.reload();return}
 }
 yeAdsLoad()
}
function yeMetaEvent(event,id){
 if(!yeMetaAllowed())return
 if(!yeSafeUrl()){yeMark("meta_url_skip");return}
 if(!yePixel){yeMark("meta_inactive");return}
 yeDispatch("meta",()=>window.fbq("trackSingle","29771663082434488",event,{},id?{eventID:id}:{}))
}
window.addEventListener("storage",ev=>{
 if((ev.key===or||ev.key===null)&&(yePixel&&!yeMetaAllowed()||yeGtm&&mr()!=="ads-granted"))location.reload()
})

const yeTraceCounts=Object.create(null)
function yeMark(key){yeTraceCounts[key]=Math.min(999,(yeTraceCounts[key]||0)+1)}
function yeDispatch(key,fn){
 try{fn();yeMark(key+"_called")}catch{yeMark(key+"_error")}
}
function yeGoogle(key,...args){
 if(typeof window.gtag!=="function"){yeMark(key+"_missing");return}
 yeDispatch(key,()=>window.gtag(...args))
}
window.addEventListener("hashchange",()=>{
 if(!yePixel&&yeMetaAllowed()&&yeSafeUrl())yeDispatch("init",yeAdsLoad)
})
