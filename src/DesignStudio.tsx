import {useEffect,useMemo,useRef,useState} from 'react'
import {tx,type Lang} from './data'
import {basePanel,surface,draw,picture,artwork,fresh,type Model,type Mark} from './mockup'
import './designer.css'
type Props={lang:Lang;model:Model;change:(description:string,image:string,color:string)=>void}
const url=(id:string)=>import.meta.env.BASE_URL+'images/customizer/'+id+'.webp'
export default function DesignStudio({lang,model,change}:Props){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const sides=[t('Front','正面','Frente'),t('Back','背面','Dorso'),t('Side','侧面','Lateral')]
 const [photo,P]=useState<HTMLImageElement>(),[face,F]=useState(0),[marks,M]=useState([fresh(),fresh(),fresh()]),[color,C]=useState(''),[images,I]=useState<Record<string,HTMLImageElement>>({}),[error,E]=useState(false),[preview,V]=useState('')
 const stage=useRef<HTMLCanvasElement>(null),timer=useRef(0),file=useRef<HTMLInputElement>(null)
 const mark=marks[face]
 const patch=(v:Partial<Mark>)=>M(prev=>prev.map((m,i)=>i===face?{...m,...v}:m))
 useEffect(()=>{let live=true;picture(url(model)).then(i=>{if(live)P(i)}).catch(()=>E(true))
 return ()=>{live=false}},[model])
 const panels=useMemo(()=>photo?[0,1,2].map(i=>basePanel(model,photo,color,i)):[],[model,photo,color])
 const art=useMemo(()=>marks.map(m=>images[m.art]?artwork(images[m.art],m.art,m.mode,m.ink):undefined),[images,...marks.map(m=>m.art+m.ink+m.mode)])
 const changed=!!color||marks.some(m=>m.art||m.word)
 useEffect(()=>{
 if(!panels.length||!stage.current)return
 draw(stage.current,panels[face],mark,art[face])
 },[panels,face,mark,art])
 useEffect(()=>{
 if(!panels.length)return
 if(!changed){change('','','');V('');return}
 const sheet=surface(1800,790),g=sheet.getContext('2d')!
 g.fillStyle='#102f45';g.fillRect(0,0,1800,790)
 g.fillStyle='#fff';g.font='bold 28px Arial'
 g.fillText('YUANEN    /    '+model.toUpperCase()+'    /    '+(color||'Original')+'     ·     '+t('Concept only · confirm with sample','效果示意 · 以打样为准','Boceto · confirmar con muestra'),36,51)
 panels.forEach((p,i)=>{const c=surface();draw(c,p,marks[i],art[i]);g.drawImage(c,12+596*i,86,584,584);g.fillText(sides[i]+(i?'  /  '+t('Layout','示意','Esquema'):''),30+i*596,737)})
 const meta=['DESIGN / '+model+' / '+(color||'Original'),...marks.map((m,i)=>m.art||m.word?['Front','Back','Side'][i]+' · '+(m.art||m.word)+' · '+(m.art&&m.mode==='original'&&!['smile','tea'].includes(m.art)?'original':m.ink)+' · XY '+m.x+'%, '+m.y+'% · '+m.scale+'%':'').filter(Boolean)].join('\n')
 const data=sheet.toDataURL('image/jpeg',.91)
 V(data);change(meta,data,color)
 },[marks,panels,art,lang])
 async function load(id:string,src:string){
 const seq=++timer.current
 try{
 const img=await picture(src)
 if(img.width*img.height>12000000||Math.max(img.width,img.height)>5000)throw Error()
 if(seq!==timer.current)return
 I(old=>({...old,[id]:img}));patch({art:id,word:'',mode:'original'});E(false)
 }catch{E(true)}
 }
 const defaultInk=(v:string)=>v&&[1,3,5].reduce((s,i)=>s+parseInt(v.slice(i,i+2),16),0)<410?'#ffffff':'#102c45'
 function dye(v:string){
  C(v)
  M(ms=>ms.map(m=>m.ink===defaultInk(color)?{...m,ink:defaultInk(v)}:m))
 }
 const palette=['','#103757','#477f6b','#83c1ce','#f4cb58','#ba3943','#e5b5be','#21232b','#fafafa']
 const names=[t('Milk tea','奶茶','Té'),t('Cake','蛋糕','Pastel'),t('Dots','圆点','Puntos')]
 return <section className="designer" aria-label={t('Design studio','可视化定制','Diseñador')}>
 <div className="ds-stage">
 <div className="ds-top"><b>YUANEN　/　{model.toUpperCase()}</b><button onClick={()=>{timer.current++;C('');M([fresh(),fresh(),fresh()]);F(0);I({});E(false)}}>{t('Reset','重置','Restablecer')} ↺</button></div>
 <canvas width={900} height={900} ref={stage} aria-label={sides[face]} style={{touchAction:mark.art||mark.word?'none':'pan-y'}} onPointerDown={e=>{
 if(!panels.length||(!mark.art&&!mark.word))return
 const el=e.currentTarget,rect=el.getBoundingClientRect(),[,,w,h]=panels[face].box
 const startX=e.clientX,startY=e.clientY
 let frame=0
 el.setPointerCapture(e.pointerId)
 const bound=(a:number)=>Math.min(100,Math.max(0,Math.round(a)))
 el.onpointermove=ev=>{if(el.hasPointerCapture(ev.pointerId)){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>patch({x:bound(mark.x+(ev.clientX-startX)*30000/rect.width/w),y:bound(mark.y+(ev.clientY-startY)*30000/rect.height/h)}))}}
 el.onlostpointercapture=()=>{el.onpointermove=null}
 }}/>
 <div className="ds-faces">{sides.map((s,i)=><button key={s} aria-pressed={face===i} onClick={()=>{timer.current++;F(i)}}>{s}</button>)}</div>
 <small>{face?t('Flat artwork layout · illustrative only','平面排版示意，非实拍','Esquema plano orientativo'):t('Drag your artwork on the bag. Sample colours may vary.','可直接拖动图案，实际色彩以样品为准。','Arrastre el diseño. El color de la muestra puede variar.')}</small>
 </div>
 <div className="ds-tools">
 <h2>{t('Design your bag','可视化定制','Diseñe su bolsa')}</h2>
 <div className="ds-top"><b>01　{t('Bag colour','袋身颜色','Color')}</b><output>{color||t('Original','原色','Original')}</output></div>
 <div className="ds-chips">{palette.map(c=><button aria-label={c||'Original'} key={c} aria-pressed={color===c} onClick={()=>dye(c)}><span style={{background:c||'linear-gradient(135deg,#eee 46%,#c83131 47% 53%,#fff 54%)'}}/></button>)}
 <label className="ds-color">＋<input aria-label={t('Custom colour','自选颜色','Color personalizado')} type="color" value={color||'#103757'} onChange={e=>dye(e.target.value)}/></label></div>
 <b>02　{sides[face]} · {t('Artwork','印花设计','Diseño')}</b>
 <input hidden ref={file} type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value=''
 if(!f)return
 if(f.size>5242880||!['image/png','image/jpeg','image/webp'].includes(f.type)){E(true);return}
 const src=URL.createObjectURL(f)
 try{await load('logo-'+face,src)}finally{URL.revokeObjectURL(src)}
 }}/>
 <button className="ds-upload" onClick={()=>file.current?.click()}>＋ {t('Upload your logo','上传自己的 Logo','Subir logotipo')}　·　PNG / JPG / WebP</button>
 {error&&<small role="alert">{t('Check the file or connection. Maximum 5 MB, 12 MP, 5000 px.','请检查文件或网络，最大 5 MB、1200 万像素、5000 px。','Revise el archivo o la red. Máx. 5 MB, 12 MP, 5000 px.')}</small>}
 <input aria-label={t('Text','文字','Texto')} maxLength={32} value={mark.word} placeholder={t('Or type a name','或直接输入品牌文字','O escriba su marca')} onChange={e=>{timer.current++;patch({word:e.target.value,art:''})}}/>
 <div className="ds-faces">{['tea','smile','dots'].map((v,i)=><button key={v} aria-pressed={mark.art===v} onClick={()=>load(v,url(v))}>{names[i]}</button>)}
 <button onClick={()=>{timer.current++;patch({...fresh(),ink:defaultInk(color)})}}>{t('Clear','清除','Borrar')}</button></div>
 {(mark.art||mark.word)&&<>
 <div className="ds-top">
 {mark.art&&!['tea','smile'].includes(mark.art)?<select aria-label={t('Print','印刷','Impresión')} value={mark.mode} onChange={e=>patch({mode:e.target.value})}><option value="original">{t('Original colours','原图色彩','Colores originales')}</option><option value="mono">{t('One ink · transparent logo','单色 · 透明底标志','Una tinta · logo transparente')}</option></select>:<b>{t('Ink colour','印刷颜色','Tinta')}</b>}
 {(!mark.art||mark.mode==='mono'||['tea','smile'].includes(mark.art))&&<input type="color" aria-label={t('Ink','油墨','Tinta')} value={mark.ink} onChange={e=>patch({ink:e.target.value})}/>}</div>
 {(['scale','x','y'] as const).map((k,i)=><label className="ds-range" key={k}>{[t('Size','大小','Tamaño'),t('Across','水平','Horizontal'),t('Down','垂直','Vertical')][i]}<input type="range" min={i?0:10} max={100} value={mark[k]} onChange={e=>patch({[k]:+e.target.value})}/>{mark[k]}%</label>)}</>}
 <small>{t('Local preview. Upload artwork you may use. Only the preview sheet can be attached to your enquiry.','请使用有权使用的图案。预览在本机生成，询价可附三面效果图。','Vista local. Use imágenes autorizadas. Puede adjuntar el boceto a la consulta.')}</small>
 {preview&&<a className="ds-save" href={preview} download={'YUANEN-'+model+'.jpg'}>{t('Save three views','下载三面效果图','Descargar tres vistas')} ↓</a>}
 <a className="pl-link" href="#specs">{t('Size & order details','填写规格与订单需求','Medidas y pedido')} ↓</a>
 </div></section>
}
