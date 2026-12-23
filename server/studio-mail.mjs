// Only accept self-contained Studio files. Never resolve local files or remote artwork.
const studioModels={
 "coffee-insulated-cooler-bags": [
  "coffee"
 ],
 "red-insulated-cooler-bags": [
  "red"
 ],
 "pink-insulated-cooler-bags": [
  "pink"
 ],
 "yellow-insulated-cooler-bags": [
  "yellow"
 ],
 "lake-blue-insulated-cooler-bags": [
  "aqua"
 ],
 "self-adhesive-foil-bags": [
  "foil"
 ],
 "insulated-shopping-trolley-bags": [
  "cart"
 ],
 "compact-insulated-lunch-bags": [
  "lunch"
 ],
 "gold-trim-insulated-cake-bags": [
  "gold"
 ],
 "square-zipper-cake-cooler": [
  "mint"
 ],
 "wide-base-meal-cooler": [
  "wide"
 ],
 "self-seal-non-woven-bakery-bags": [
  "cake"
 ],
 "self-seal-non-woven-milk-tea-bags": [
  "cup",
  "tote"
 ],
 "self-seal-non-woven-cake-bags": [
  "cake"
 ],
 "self-seal-non-woven-food-service-bags": [
  "meal"
 ],
 "self-seal-non-woven-delivery-bags": [
  "cup",
  "tote"
 ]
}
const concepts={
 "double-film-self-absorbing-ice-packs": "film",
 "epe-foam-foil-insulation-rolls": "foam",
 "foil-bubble-insulation-rolls": "bubble",
 "gusseted-foil-cake-bags": "cake",
 "gusseted-self-seal-foil-bags": "adhesive",
 "hand-finished-gusseted-foil-bags": "hand",
 "insulated-beverage-delivery-bags": "drink",
 "insulated-catering-bags": "front",
 "insulated-ice-cream-delivery-bags": "round",
 "insulated-meal-prep-bags": "lunch",
 "insulated-pizza-delivery-bags": "pizza",
 "insulated-wine-bags": "wine",
 "iridescent-blue-insulated-cooler-bags": "prism",
 "iridescent-orange-insulated-cooler-bags": "prism",
 "iridescent-pink-insulated-cooler-bags": "prism",
 "machine-formed-gusseted-foil-bags": "machine",
 "open-top-foil-bags": "open",
 "paper-insulated-delivery-bags": "paper",
 "segmented-ice-sheets": "sheet",
 "self-absorbing-ice-packs": "absorb",
 "side-absorbing-ice-packs": "side",
 "upright-grocery-cooler": "grocery",
 "water-fill-ice-packs": "water"
}
export async function studioMail(items,bag,reference,attachment){
 const files=[],lines=[]
 const integer=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max
 const hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
 const validateEditor=m=>{
  for(const k of ['linked','mutedArt','fixedArt','fitLogo'])if(k in m)check(typeof m[k]==='boolean')
  if('tracking' in m)check([0,4,9].includes(m.tracking))
  for(const k of ['wrapArt','justifyArt'])if(k in m)check([0,1,2].includes(m[k]))
 }
 const check=ok=>{if(!ok)throw Error('invalid design')}
 check(Object.hasOwn(studioModels,bag)||Object.hasOwn(concepts,bag))
 for(const [i,item] of items.entries()){
  const code=i?'B':'A',prefix=reference+'-'+code
  check(typeof item.name==='string'&&item.name.trim()&&item.name.length<=52&&!/[\x00-\x1f]/.test(item.name))
  const doc=JSON.parse(item.file),s=doc.state,f=s.fit
  if(Object.hasOwn(concepts,bag)){
   const kind=concepts[bag],roll=['foam','bubble'].includes(kind)
   check(doc.version===1&&doc.id===bag&&s.kind===kind&&Object.keys(doc).every(k=>['version','id','state','quantity','order'].includes(k)))
   const limits={material:100,sample:120,destination:100,arrival:10,notes:320}
   check(doc.quantity===undefined||typeof doc.quantity==='string'&&/^(?:[1-9]\d{0,7})?$/.test(doc.quantity))
   const order=doc.order??{}
   check(typeof order==='object'&&!Array.isArray(order)&&Object.entries(order).every(([k,v])=>Object.hasOwn(limits,k)&&typeof v==='string'&&v.length<=limits[k]&&!/[\x00-\x09\x0b-\x1f]/.test(v)))
   check(!order.arrival||/^\d{4}-\d{2}-\d{2}$/.test(order.arrival))
   validateEditor(s);check(Object.keys(s).every(k=>'kind w d h color text ink size offset logo pos angle reverse line2 method font strap trim pattern mirror spot layers tracking wrapArt justifyArt linked mutedArt fixedArt fitLogo'.split(' ').includes(k)))
   check([s.w,s.d,s.h].every(v=>integer(v,1,5000))&&(!roll||s.d>s.h)&&(kind!=='round'||s.w===s.d))
   check((s.pattern===undefined||['single','grid'].includes(s.pattern))&&(s.mirror===undefined||['on','off'].includes(s.mirror))&&(s.spot===undefined||typeof s.spot==='string'&&/^[A-Za-z0-9 .-]{0,28}$/.test(s.spot)))
   check((s.strap===undefined||integer(s.strap,55,145))&&(s.trim===undefined||s.trim===''||hex(s.trim)))
   check(hex(s.color)&&hex(s.ink)&&integer(s.size,10,90)&&integer(s.offset,24,76)&&integer(s.pos,5,95)&&integer(s.angle,-180,180))
   check(['review','CMYK','spot','mixed'].includes(s.method)&&['Arial','Georgia','monospace'].includes(s.font))
   check([s.text,s.line2,s.reverse].every(v=>typeof v==='string'&&v.length<=50&&!/[\x00-\x1f]/.test(v)))
   check((!roll&&kind!=='round')||!s.reverse)
   check(typeof s.logo==='string'&&s.logo.length<=2300000)
   if(s.logo){
    check(s.logo.startsWith('data:image/png;base64,'))
    const img=await attachment(s.logo.slice(22))
    check(img&&img.extension==='png')
    files.push({filename:prefix+'-logo.png',content:img.content,contentType:img.contentType})
   }
   const extra=s.layers===undefined?[]:s.layers
   check(Array.isArray(extra)&&extra.length<=8)
   const count=[1,0,0],notes=[]
   let bytes=s.logo.length
   for(const m of extra){validateEditor(m)
    check(m&&Object.keys(m).every(k=>'face text line2 ink font size pos offset angle logo pattern mirror spot tracking wrapArt justifyArt linked mutedArt fixedArt fitLogo'.split(' ').includes(k)))
    check(integer(m.face,0,2)&&++count[m.face]<=3&&(!(roll||kind==='round')||m.face===0))
    check(m.face!==2||['drink','wine','lunch','pizza','prism','grocery','paper','front','cake','machine','hand','adhesive'].includes(kind))
    check([m.text,m.line2].every(v=>typeof v==='string'&&v.length<=50&&!/[\x00-\x1f]/.test(v)))
    check(hex(m.ink)&&integer(m.size,10,90)&&integer(m.offset,24,76)&&integer(m.pos,5,95)&&integer(m.angle,-180,180))
    check(['single','grid'].includes(m.pattern)&&['on','off'].includes(m.mirror)&&['Arial','Georgia','monospace'].includes(m.font)&&typeof m.spot==='string'&&/^[A-Za-z0-9 .-]{0,28}$/.test(m.spot))
    const layer=['Front','Back','Side'][m.face]+'-'+count[m.face]
    check(typeof m.logo==='string'&&(bytes+=m.logo.length)<=2300000)
    if(m.logo){
     check(m.logo.startsWith('data:image/png;base64,'))
     const art=await attachment(m.logo.slice(22))
     check(art&&art.extension==='png')
     files.push({filename:prefix+'-'+layer+'-logo.png',content:art.content,contentType:art.contentType})
    }
    notes.push([layer,m.mutedArt&&"HIDDEN / DO NOT PRINT",m.text,m.line2,m.logo&&'Logo attached',m.font,m.ink,m.spot,'XY '+m.pos+'% / '+m.offset+'%',m.size+'%',m.angle+'°',m.pattern,'Mirror '+m.mirror].filter(Boolean).join(' · '))
   }
   const dims=roll?'Width / OD / core':kind==='round'?'Diameter / height':'W / D / H'
   const note=[code+' · '+item.name,bag+' · '+kind,dims+' (mm) '+(kind==='round'?[s.w,s.h]:[s.w,s.d,s.h]).join(' × '),
     'Quantity '+(doc.quantity||'TBC')+' '+(roll?'rolls':kind==='sheet'?'sheets':'pcs'),
     ...Object.entries(order).filter(([,v])=>v).map(([k,v])=>k+' · '+v.replace(/\n/g,' ')),
     'Body '+s.color+' · Ink '+s.ink+' · '+s.method+' · '+s.font,
     ['drink','wine','pizza','lunch','prism','paper','grocery'].includes(kind)?'Handle scale '+(s.strap||100)+'% / '+(s.trim||'original'):'',
     'Repeat '+(s.pattern==='grid'?'3 x 3':'single')+' / Mirror '+(s.mirror||'off')+' / Spot '+(s.spot||'TBC'),
     s.mutedArt?'Front hidden / DO NOT PRINT':'Front '+[s.text,s.line2].filter(Boolean).join(' / '),s.reverse?'Back '+s.reverse:'',
     'Artwork XY '+s.pos+'% / '+s.offset+'% · Size '+s.size+'% · '+s.angle+'°',
     s.logo?'Logo attached · request production original':'',
     ...notes,
     'Concept only. Confirm size, substrate, seams, cut file, artwork and signed sample before production.',prefix+'.json'].filter(Boolean).join('\n')
   lines.push(note)
   files.push({filename:prefix+'.json',content:Buffer.from(item.file),contentType:'application/json'})
   files.push({filename:prefix+'-review.txt',content:Buffer.from(note+factoryCheck),contentType:'text/plain'})
   continue
  }
  check(doc.version===2&&doc.slug===bag&&studioModels[bag].includes(doc.model)&&doc.logos&&typeof doc.logos==='object'&&!Array.isArray(doc.logos))
  const flat=doc.model==='foil',soft=['cup','tote','meal','cake'].includes(doc.model)
  check(integer(f.w,80,800)&&integer(f.h,80,800)&&integer(f.edge,0,2)&&(f.strap===undefined||hex(f.strap)))
  check(flat?f.d===12&&f.loop===0&&f.finish===2&&f.edge===0&&f.seal===2:
   integer(f.d,40,600)&&integer(f.loop,30,350)&&integer(f.finish,0,1)&&integer(f.seal,soft?1:0,soft?2:1))
  if(f.pack!==undefined){
   const p=f.pack
   check(Array.isArray(p)&&p.length===5&&integer(p[0],0,2)&&p.slice(1,4).every(x=>integer(x,10,790))&&integer(p[4],1,p[0]===1?2:3)&&(p[0]!==1||p[1]===p[2]))
  }
  check((s.color===''||hex(s.color))&&(s.method===undefined||integer(s.method,0,3))&&(s.sync===undefined||typeof s.sync==='boolean')&&Array.isArray(s.faces)&&s.faces.length===3)
  if(s.sync)check(JSON.stringify(s.faces[0])===JSON.stringify(s.faces[1]))
  const seen=new Set(),layers=[]
  for(const [face,group] of s.faces.entries()){
   check(Array.isArray(group)&&integer(group.length,1,3))
   for(const m of group){validateEditor(m)
    check([m.x,m.y,m.angle,m.scale].every(Number.isFinite)&&m.x>=0&&m.x<=100&&m.y>=0&&m.y<=100&&Math.abs(m.angle)<=180&&m.scale>=10&&m.scale<=100)
    check(typeof m.tile==='boolean'&&(m.mirror===undefined||typeof m.mirror==='boolean')&&(m.spot===undefined||typeof m.spot==='string'&&/^[A-Za-z0-9 .-]{0,28}$/.test(m.spot)))
    check(hex(m.ink)&&['Arial','Georgia','monospace'].includes(m.font)&&['mono','original'].includes(m.mode)&&typeof m.word==='string'&&m.word.length<=32&&!/[\x00-\x1f]/.test(m.word)&&typeof m.art==='string'&&/^(tea|smile|dots|logo-[\d-]{1,24})?$/.test(m.art))
    if(!m.art&&!m.word)continue
    check(!(flat&&face===2))
    if(m.art.startsWith('logo-')&&!seen.has(m.art)){
     const uri=doc.logos[m.art]
     check(typeof uri==='string')
     const parts=uri.split(',')
     check(parts.length===2)
     const image=await attachment(parts[1])
     check(image&&parts[0]==='data:'+image.contentType+';base64')
     seen.add(m.art)
     files.push({filename:prefix+'-'+m.art+'.'+image.extension,content:image.content,contentType:image.contentType})
    }
    if(m.mutedArt)continue
    layers.push(['Front','Back','Side'][face]+' · '+(m.art||m.word)+' · '+m.angle+'°'+(m.spot?' · '+m.spot:'')+(m.tile?' · repeat':'')+(m.mirror?' · mirrored':''))
   }
  }
  check(Object.keys(doc.logos).length===seen.size)
  if(item.preview){
   const p=await attachment(item.preview.replace(/^data:image\/jpeg;base64,/,''))
   check(p&&p.extension==='jpg')
   files.push({filename:prefix+'-preview.jpg',content:p.content,contentType:p.contentType})
  }
  files.push({filename:prefix+'.json',content:Buffer.from(item.file),contentType:'application/json'})
  lines.push([code+' · '+item.name,bag+' · '+doc.model,(flat?[f.w,f.h]:[f.w,f.d,f.h]).join(' × ')+' mm'+(flat?' + 40 mm flap':' · handle '+f.loop+' mm'),s.color||'Original',['Nonwoven','Laminated','Foil'][f.finish],['Zip','Hook and loop','Adhesive'][f.seal],['Factory review','Spot colour','CMYK','CMYK + spot'][s.method||0],...layers,prefix+'.json'].join('\n'))
  files.push({filename:prefix+'-review.txt',content:Buffer.from(lines.at(-1)+'\nConfirm substrate, colour, artwork, tolerances, die and approved sample before production.'+factoryCheck),contentType:'text/plain'})
 }
 return {files,summary:lines.join('\n\n')+'\n\nOpen the matching template → Export / Files → restore the attached JSON. Confirm specifications before production.\nhttps://yuanenbag.com/configure/?mode=3d&bag='+bag}
}


const factoryCheck='\n\nFACTORY REVIEW / NOT A PRODUCTION RELEASE\n[ ] Match product ID, design revision and physical sample\n[ ] Verify internal vs external dimensions and tolerances (mm)\n[ ] Check substrate, lining, seam and closure against sample\n[ ] Confirm dieline ID / revision, fold, bleed, front and back orientation\n[ ] Obtain vector artwork, font outlines and physical colour approval\n[ ] Confirm quantity and packing unit\nSample ID ______   Dieline rev ______   Reviewed by ______   Date ______'
