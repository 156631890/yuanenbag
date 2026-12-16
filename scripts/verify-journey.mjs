import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const script=(await readFile(new URL('../index.html',import.meta.url),'utf8')).match(/<script>\s*(\/\/ Keep a coarse[\s\S]+?)<\/script>/)[1]
const base='https://yuanenbag.com', actions=[]
for (let choice of ['ads-granted','granted','denied']) for (let param of ['gclid','gbraid','wbraid']) {
 let data=new Map(), eventMap=new Map()
 let store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 const ctx={window:{localStorage:store,sessionStorage:store},document:{cookie:'',referrer:'',querySelector:s=>s.includes('ga4-')?{content:'G-TEST123456'}:null,head:{append:()=>{}},title:'test',createElement:()=>({}),addEventListener:(k,f)=>eventMap.set(k,f)},addEventListener(){},localStorage:store,sessionStorage:store,URLSearchParams,URL}
 ctx.window.location=ctx.location=new URL(base+'/products/self-seal-non-woven-delivery-bags/?'+param+'=Click-Test&email=private@example.invalid')
 globalThis.window=ctx.window;globalThis.document=ctx.document
 vm.runInNewContext(script,ctx)
 assert.equal(ctx.window.yeSource(),'unknown')
 const ads=await import(new URL('../src/analytics.ts',import.meta.url).href+'?'+param+choice)
 ads.setAnalyticsChoice(choice)
 const location=ctx.window.location
 ctx.document.referrer=location.href
 ctx.window.location=ctx.location=new URL(base+'/contact/?bag=self-seal-non-woven-delivery-bags')
 vm.runInNewContext(script,ctx)
 const channel=ctx.window.yeSource()
 assert.equal(channel,choice==='ads-granted'?'campaign':choice==='denied'?'unknown':'direct')
 assert(!JSON.stringify([...data]).includes('Click-Test'))
 const link=href=>eventMap.get('click')?.({target:{closest:()=>({getAttribute:()=>href})}})
 link('https://wa.me/123?text=private')
 link('https://unrelated.example')
 const receipt={ok:true,reference:'YE-01234567-abcd-4567-89ab-0123456789ab',mail:'accepted'}
 ads.trackReceipt({...receipt,mail:'failed'});ads.trackReceipt(receipt);ads.trackReceipt(receipt)
 let cmds=(ctx.window.dataLayer||[]).map(v=>Array.from(v)),conv=cmds.filter(c=>c[1]==='conversion')
 assert.equal(conv.length,choice==='ads-granted'?2:0)
 assert(!JSON.stringify(cmds).includes('private'))
 assert.equal(JSON.stringify(cmds).includes('Click-Test'),choice==='ads-granted')
 ads.setAnalyticsChoice('denied');assert(!data.has('ye-channel'))
 actions.push({choice,param,channel,conversions:conv.length})
}
delete globalThis.window
delete globalThis.document
console.log(actions.length,'journeys passed')
