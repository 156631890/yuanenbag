import {Ink,methods} from './Ink'
import {Surround,Film,SectionView} from './Scenes'
import {proof} from './proof'
import Press,{legend} from './Press'
import {mm} from './placement'
import Pattern,{sheet as patternSheet,zone} from './Pattern'
import Packing,{fits} from './Packing'
import {matched} from './Fit'
import FitControls,{describe,initial,validFit} from './Fit'
import Orbit,{materials,textures,render,tone} from './Orbit'
import {samples,tea,views} from './views'
import {useEffect,useMemo,useRef,useState} from 'react'
import {tx,type Lang} from './data'
import {blank,draft,share,restore,fromLink,save,pdf,type Layout} from './designFiles'
import {extra,basePanel,surface,draw,picture,artwork,fresh,type Model,type Mark} from './mockup'
import './designer.css'
import './press-ui.css'
type Props={catalogue:string;slug:string;title:string;lang:Lang;model:Model;change:(description:string,image:string,color:string)=>void}
const url=(id:string)=>import.meta.env.BASE_URL+'images/customizer/'+id+'.webp'
export default function DesignStudio({catalogue,lang,model,change,slug,title}:Props){
 const t=(...a:Parameters<typeof tx>)=>tx(...a)[lang]
 const sides=[t('Front','正面','Frente'),t('Back','背面','Dorso'),t('Side','侧面','Lateral')]
 const [photo,P]=useState<HTMLImageElement>(),[face,F]=useState(0),[images,I]=useState<Record<string,HTMLImageElement>>({}),[error,E]=useState(false),[preview,V]=useState('')
 const [viewMode,mode]=useState(()=>new URLSearchParams(location.search).get('mode')==='3d'?1:new URLSearchParams(location.search).get('mode')==='2d'?3:1),[angles,anglesSet]=useState<Record<number,HTMLImageElement>>({}),[other,example]=useState(false)
 const [tool,tab]=useState(viewMode===3?1:0)
 const studio=useRef<HTMLElement>(null)
 function switchTool(n:number){
  tab(n)
  if(model==='foil'&&face===2)select(0)
  if(n===0)mode(1)
  if(n===1&&viewMode!==3)layout()
  if(n===2){if(!state.fit)edit({...state,fit});mode(1)}
  const el=studio.current
  if(el&&el.getBoundingClientRect().top<50)window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-(innerWidth<=800?72:110),behavior:'instant'})
 }
 const refs=model==='tote'&&other?tea:samples[model]
 const stage=useRef<HTMLCanvasElement>(null),timer=useRef(0),file=useRef<HTMLInputElement>(null)
 const starting=()=>{const layout=blank();if(['cart','coffee','wide','red'].includes(model))layout.faces.forEach(group=>group[0].ink='#ffffff');return layout}
 const [state,update]=useState<Layout>(()=>viewMode===3?{...starting(),fit:initial(model)}:starting()),[index,setIndex]=useState(0),[guides,guide]=useState(true),[msg,note]=useState(''),[link,setLink]=useState('')
 const past=useRef<Layout[]>([]),future=useRef<Layout[]>([]),last=useRef({id:'',time:0}),importer=useRef<HTMLInputElement>(null)
 const {color,faces}=state,layers=faces[face],active=Math.min(index,layers.length-1),mark=layers[active]
 function edit(next:Layout,key=''){
  if((viewMode===1||viewMode===3)&&!next.fit&&(next.color||next.faces.some(g=>g.some(v=>v.word||v.art))))next={...next,fit:state.fit||initial(model)}
  const now=Date.now()
  if(!key||key!==last.current.id||now-last.current.time>500)past.current=[...past.current.slice(-39),state]
  last.current={id:key,time:now};future.current=[];update(next);note('');setLink('')
 }
 function undo(redo=false){
  const [a,b]=redo?[future,past]:[past,future],target=a.current.pop()
  if(target){timer.current++;b.current.push(state);update(target);last.current.id='';setLink('');note('')}
 }
 function replace(group:Mark[],key=''){edit({...state,faces:faces.map((v,i)=>i===face?group:state.sync&&i<2&&face<2?group.map(m=>({...m})):v)},key)}
 function patch(v:Partial<Mark>){replace(layers.map((m,i)=>i===active?{...m,...v}:m),face+'-'+active+'-'+Object.keys(v).join())}
 const fail=t('Check the file and product template.','请核对文件和袋型是否匹配。','Compruebe el archivo y el modelo.')
 async function openDraft(json:string){
  const seq=++timer.current
  try{
   const result=await restore(json,model,slug)
   if(seq!==timer.current)return
   if(result.data.fit){mode(1);tab(0);setLoad(result.data.fit.pack?3:0);show(!!result.data.fit.pack)}
   I(old=>({...old,...result.images}));edit(result.data);F(0);setIndex(0)
   note(t('Design loaded','已恢复设计','Diseño cargado'))
  }catch{note(fail)}
 }
 useEffect(()=>{try{const json=fromLink();if(json)void openDraft(json)}catch{note(fail)}},[])
 useEffect(()=>{let live=true;picture(extra[model]?import.meta.env.BASE_URL+extra[model].file:url(model)).then(i=>{if(live)P(i)}).catch(()=>E(true))
 return ()=>{live=false}},[model])
 useEffect(()=>{
  let live=true
  anglesSet({});example(false)
  for(const id of Object.keys(views[model]||{})){
   const src=samples[model]?.[Number(id)]
   if(src)picture(import.meta.env.BASE_URL+src).then(img=>{if(live)anglesSet(old=>({...old,[id]:img}))}).catch(()=>{})
  }
  return ()=>{live=false}
 },[model])
 const panels=useMemo(()=>photo?[0,1,2].map(i=>basePanel(model,photo,color,i,angles[i])):[],[model,photo,color,angles])
 const art=useMemo(()=>faces.map(group=>group.map(m=>images[m.art]?artwork(images[m.art],m.art,m.mode,m.ink):undefined)),[images,JSON.stringify(faces.map(group=>group.map(m=>[m.art,m.ink,m.mode])))])
 const [focus,zoomPanel]=useState(false)
 const [setting,locationSet]=useState(0),[loadLevel,setLoad]=useState(0)
 const [command,send]=useState({to:0,animate:false})
 const open=command.to>=.5
 function show(value:boolean){send({to:value?1:0,animate:true})}
 function chooseLocation(i:number){locationSet(i);mode(1)}
 function demo(i:number){setLoad(i);mode(1);show(true)}
 const fit=useMemo(()=>state.fit||initial(model),[state.fit,model])
 useEffect(()=>{
  const match=catalogue.match(/(\d+)×(\d+)×(\d+)/)
  const flat=catalogue.match(/(\d+)×(\d+) \+ 4/)
  if(model==='foil'&&flat){
   const next={...fit,w:+flat[1]*10,h:+flat[2]*10}
   if(validFit(next,model))edit({...state,fit:next})
  }
  if(!match)return
  const next={...fit,w:+match[1]*10,d:+match[2]*10,h:+match[3]*10}
  if(validFit(next,model))edit({...state,fit:next})
 },[catalogue])
 const scene={model,lang,face,method:state.method,sync:state.sync,color:color||tone(model),faces,art,photo,fit,open}
 const linked=viewMode===1||viewMode===3
 const active3D=linked||!!state.fit
 const select=(i:number,j=0)=>{timer.current++;setIndex(j);F(i)}
 const layout=()=>{tab(1);show(false);if(model==='foil'&&face===2)select(0);if(!state.fit)edit({...state,fit});mode(3)}
 const box=zone(model,fit,face)
 const move=(v:Partial<Mark>)=>{if(mark.art||mark.word)patch(v)}
 const crowded=fit.pack&&!fits(model,fit,fit.pack)
 const skinKey=[fit.w,fit.d,fit.h,fit.edge,fit.finish,fit.seal].join()
 const bases=useMemo(()=>active3D?materials(scene):[],[model,color,skinKey,photo,active3D])
 const skins=useMemo(()=>textures(scene,bases),[bases,faces,art])
 const changed=tool===2||!!state.fit||viewMode===3||!!color||faces.flat().some(m=>m.art||m.word)
 const meta=['DESIGN / '+model+' / '+(color||'Original')+(state.method?' · '+methods[state.method]:'')+(state.sync?' · linked front/back':''),active3D?describe(fit)+(crowded?' · verify load clearance':''):'',...faces.map((group,i)=>{
  const parts=group.map((m,j)=>!m.art&&!m.word?'':[m.art.startsWith('logo-')?'Logo':m.art||m.word,m.art&&m.mode==='original'&&!['smile','tea'].includes(m.art)?'original':m.ink,active3D?legend(scene,i,j):'XY '+mm(m.x)+'%, '+mm(m.y)+'%',mm(m.scale)+'%',m.angle+'°',m.tile?'repeat':'',m.word?m.font:'',m.spot?.trim(),m.mirror?'mirrored':''].filter(Boolean).join(' · ')).filter(Boolean)
  return parts.length?['Front','Back','Side'][i]+' · '+parts.join(' / '):''
 })].filter(Boolean).join('\n')
 useEffect(()=>{
 if(!panels.length||!stage.current)return
 draw(stage.current,panels[face],layers,art[face],guides)
 },[panels,face,layers,art,guides,viewMode])
 useEffect(()=>{
 if(!panels.length)return
 if(!changed){change('','','');V('');return}
 const sheet=surface(1800,790),g=sheet.getContext('2d')!
 g.fillStyle='#102f45';g.fillRect(0,0,1800,790)
 g.fillStyle='#fff';g.font='bold 28px Arial'
 g.fillText('YUANEN    /    '+model.toUpperCase()+'    /    '+(color||'Original')+'     ·     '+t('Concept only · confirm with sample','效果示意 · 以打样为准','Boceto · confirmar con muestra'),36,51)
 panels.forEach((p,i)=>{const c=surface();if(active3D){
   render(c,model,color,skins,[24,204,78][i],14,1,fit)
   g.fillStyle='#f4f7fa';g.fillRect(12+596*i,86,584,584);g.fillStyle='#fff'
  }else draw(c,p,faces[i],art[i]);g.drawImage(c,12+596*i,86,584,584);g.fillText(sides[i]+(i&&!active3D&&!angles[i]?'  /  '+t('Layout','示意','Esquema'):''),30+i*596,737)})
 const data=sheet.toDataURL('image/jpeg',.91)
 V(data);change(meta,data,color)
 },[faces,panels,art,lang,state.fit,skins,viewMode,tool,state.method,state.sync])
 async function load(id:string,src:string){
 const seq=++timer.current
 try{
 const img=await picture(src)
 if(img.width*img.height>12000000||Math.max(img.width,img.height)>5000)throw Error()
 if(seq!==timer.current)return
 I(old=>({...old,[id]:img}));patch({art:id,word:'',mode:'original'});E(false)
 }catch{E(true)}
 }
 const defaultInk=(v:string)=>!v&&['cart','coffee','wide','red'].includes(model)?'#ffffff':v&&[1,3,5].reduce((s,i)=>s+parseInt(v.slice(i,i+2),16),0)<410?'#ffffff':'#102c45'
 function dye(v:string){
  edit({...state,color:v,faces:faces.map(ms=>ms.map(m=>m.ink===defaultInk(color)?{...m,ink:defaultInk(v)}:m))},'dye')
 }
 const palette=['','#103757','#477f6b','#83c1ce','#f4cb58','#ba3943','#e5b5be','#21232b','#fafafa']
 const names=[t('Milk tea','奶茶','Té'),t('Cake','蛋糕','Pastel'),t('Dots','圆点','Puntos')]
 const tools=<nav className="studio-nav" aria-label={t('Tools','设计工具','Herramientas')}>
 {[t('Bag','袋型工艺','Bolsa'),t('Artwork','印刷排版','Diseño'),t('Export','导出方案','Exportar')].map((v,j)=><button key={j} aria-pressed={tool===j} onClick={()=>switchTool(j)}><span>0{j+1}</span>{v}</button>)}
 </nav>
 return <section ref={studio} className="designer" data-tool={tool} aria-label={t('Design studio','可视化定制','Diseñador')}>
 <div className="ds-stage">
 <div className="ds-top"><b>YUANEN　/　{model.toUpperCase()}</b><button onClick={()=>{timer.current++;edit(starting());locationSet(0);show(false);setLoad(0);F(0);setIndex(0);E(false)}}>{t('Reset','重置','Restablecer')} ↺</button></div>
 <div className="ds-faces orbit-tabs">
 <button aria-pressed={viewMode===0} onClick={()=>{if(model==='foil'&&face===2)select(0);tab(1);mode(0)}}>{t('Design','设计','Diseño')}</button>
 <button aria-pressed={viewMode===1} onClick={()=>{if(model==='foil'&&face===2)select(0);mode(1)}}>3D · 360°</button>
 <button aria-pressed={viewMode===3} onClick={layout}>{t('2D layout','二维排版','Plano 2D')}</button>
 {refs&&<button aria-pressed={viewMode===2} onClick={()=>{mode(2);tab(0)}}>{t('Samples','实拍参考','Muestras')}</button>}
 </div>
 {viewMode===4?<Film model={model} lang={lang}/>:viewMode===3?<><Pattern index={active} focus={focus} scene={scene} select={select} move={move}/>
 <div className="net-info">{sides[face]} · {t('Guide','参考区','Guía')} {Math.round(box.w)} × {Math.round(box.h)} mm <button aria-pressed={focus} onClick={()=>zoomPanel(!focus)}>{focus?t('All panels','全图','Todo'):t('Enlarge','放大','Ampliar')}</button></div></>:viewMode===1?<Orbit {...scene} skins={skins} command={command} seek={(to,animate)=>send({to,animate})} load={loadLevel===3&&!fit.pack?0:loadLevel} setting={setting}/>:viewMode===2&&refs?<div className="orbit-sample">
 <img src={import.meta.env.BASE_URL+refs[face]} alt={t('Reference sample','样品参考','Muestra de referencia')}/>
 {model==='tote'&&<button onClick={()=>example(!other)}>{other?t('Coffee bag','咖啡袋','Café'):t('Tea bag','茶饮袋','Té')} ↔</button>}
 <small>{t('Original sample · design changes are shown in Design and 3D','原始样品，设计改动请切换至设计或三维查看','Muestra original · vea los cambios en Diseño y 3D')}</small>
 </div>:<canvas width={900} height={900} ref={stage} aria-label={sides[face]} style={{touchAction:mark.art||mark.word?'none':'pan-y'}} onPointerDown={e=>{
 if(!panels.length||(!mark.art&&!mark.word))return
 const el=e.currentTarget,rect=el.getBoundingClientRect(),[,,w,h]=panels[face].box
 const startX=e.clientX,startY=e.clientY
 let frame=0
 el.setPointerCapture(e.pointerId)
 const bound=(a:number)=>Math.min(100,Math.max(0,Math.round(a)))
 el.onpointermove=ev=>{if(el.hasPointerCapture(ev.pointerId)){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>patch({x:bound(mark.x+(ev.clientX-startX)*30000/rect.width/w),y:bound(mark.y+(ev.clientY-startY)*30000/rect.height/h)}))}}
 el.onlostpointercapture=()=>{el.onpointermove=null}
 }}/>}
 <div hidden={viewMode===4} className="ds-faces">{sides.map((s,i)=>viewMode!==2&&model==='foil'&&i===2?null:<button key={s} aria-pressed={face===i} onClick={()=>{timer.current++;setIndex(0);F(i)}}>{viewMode===2&&!['cup','tote','meal'].includes(model)?t('View','视图','Vista')+' '+(i+1):s}</button>)}</div>
 {viewMode===0&&<> <button className="ds-boundary" aria-pressed={guides} onClick={()=>guide(!guides)}>{guides?'☑':'☐'} {t('Layout guide · not a dieline','排版参考线 · 非生产刀版','Guía orientativa · no es un troquel')}</button>
 <small className={face?'ds-flat':''}>{angles[face]?t('Sample-based simulation · print position is approximate','样袋底图模拟，印刷位置以打样为准','Simulación sobre muestra · posición aproximada'):face?t('Flat artwork layout · illustrative only','平面排版示意，非实拍','Esquema plano orientativo'):t('Drag your artwork on the bag. Sample colours may vary.','可直接拖动图案，实际色彩以样品为准。','Arrastre el diseño. El color de la muestra puede variar.')}</small></>}
 {tools}
 </div>
 <div className="ds-tools">
 <div className="studio-title"><span>YUANEN　/　{model.toUpperCase()}</span><h2>{t('Design your bag','可视化定制','Diseñe su bolsa')}</h2></div>
 {tools}
 <>
 {tool===0&&(viewMode===1||viewMode===4)&&<Surround lang={lang} scene={setting} choose={chooseLocation} media={viewMode===4} watch={()=>mode(viewMode===4?1:4)} model={model} load={loadLevel===3&&!fit.pack?0:loadLevel} pack={!!fit.pack} fill={demo}/>}
 {linked&&<>
 <div className="net-card"  hidden={tool===2||tool===0&&viewMode===1}>
 <div className="ds-top"><b>{matched(model,fit)?t('Dieline reference','刀版参考','Troquel de referencia'):t('Panel layout','分面示意','Esquema de caras')}</b>
 <button onClick={()=>viewMode===1?layout():mode(1)}>{viewMode===1?t('Edit in 2D','编辑展开图','Editar en 2D'):'3D · 360°'} ↗</button></div>
 {viewMode===1?<Pattern mini scene={scene} select={i=>{select(i);layout()}} move={move}/>:<canvas className="net-proof" width="900" height="900" ref={el=>{if(el)render(el,model,color,skins,[28,208,77][face],15,1,fit)}}/>}
 <small>{t('Select a panel. Drag the active design in 2D. Orange guides are estimates, not cutting lines.','点选分面，在二维图中拖动当前图层。橙框是排版参考区，不能直接裁切。','Elija una cara y arrastre el diseño en 2D. La guía naranja es orientativa.')}</small>
 {face===2&&!extra[model]&&mark.tile&&<strong>{t('Side fold crosses this panel. Check logo placement.','侧褶穿过此面，请核对标志位置。','El pliegue cruza esta cara. Revise el logotipo.')}</strong>}
 {(mark.art||mark.word)&&(mark.tile||mark.scale>92||[mark.x,mark.y].some(n=>n<5||n>95))&&<strong role="status">{t('Near guide edge · check bleed and folds','图案接近参考区边缘，请核对出血和折线','Revise sangrado y pliegues en los bordes')}</strong>}
 </div>
 {tool===0&&model!=='foil'&&<Packing key={JSON.stringify(fit.pack)||model} m={model} f={fit} lang={lang} apply={v=>{edit({...state,fit:v});setLoad(v.pack?3:0);show(!!v.pack);mode(1)}}/>}
 {fit.pack&&<strong className="load-note" role="status">{fit.pack[4]} × {fit.pack.slice(1,4).join(' × ')} mm · {crowded?t('Insufficient clearance','预留不足，需调整尺寸','Espacio insuficiente'):t('Trial fit · verify sample','模拟试装，需实物确认','Verificar con muestra')}</strong>}
 </>}
 <div hidden={tool!==0} className="studio-section">
 {linked?<><FitControls model={model} lang={lang} f={fit} open={open} toggle={()=>{if(viewMode===3)mode(1);show(viewMode===3||!open)}} set={(v,key)=>edit({...state,fit:v},key)}/>
 <SectionView lang={lang} finish={fit.finish} color={scene.color}/>
 {!state.fit&&<button className="fit-link"  onClick={()=>edit({...state,fit})}>{t('Use these dimensions','采用当前尺寸和工艺','Usar estas medidas')}</button>}</>:<button className="fit-link"  onClick={()=>{if(model==='foil'&&face===2)select(0);mode(1)}}>{t('3D · Size & finish','3D · 调整尺寸和工艺','3D · Medidas y acabado')} ↗</button>}
 <div className="ds-top"><b>{t('Bag colour','袋身颜色','Color')}</b><output>{color||t('Original','原色','Original')}</output></div>
 <div className="ds-chips">{palette.map(c=><button aria-label={c||'Original'} key={c} aria-pressed={color===c} onClick={()=>dye(c)}><span style={{background:c||'linear-gradient(135deg,#eee 46%,#c83131 47% 53%,#fff 54%)'}}/></button>)}
 <label className="ds-color">＋<input aria-label={t('Custom colour','自选颜色','Color personalizado')} type="color" value={color||'#103757'} onChange={e=>dye(e.target.value)}/></label></div>
 </div>
 </>
 <div className="studio-section" hidden={tool!==1}>
 <div className="ds-top"><b>{sides[face]} · {t('Layers','图层','Capas')}</b><div className="ds-faces">
 <button disabled={!past.current.length} onClick={()=>undo()}>↶ {t('Undo','撤销','Deshacer')}</button>
 <button disabled={!future.current.length} onClick={()=>undo(true)}>↷ {t('Redo','重做','Rehacer')}</button></div></div>
 <div className="ds-faces ds-layers">
 {layers.map((m,i)=><button key={i} aria-pressed={i===active} onClick={()=>{timer.current++;setIndex(i)}}>{i+1} · {(m.word||m.art.split('-')[0]||t('Empty','空白','Vacía')).slice(0,10)}</button>)}
 <button disabled={layers.length===3} onClick={()=>{timer.current++;replace([...layers,{...fresh(),ink:defaultInk(color),y:layers.length===1?99:1,scale:35}]);setIndex(layers.length)}}>＋ {t('Layer','图层','Capa')}</button>
 {layers.length>1&&<><button disabled={active===layers.length-1} onClick={()=>{timer.current++;replace([...layers.filter((_,i)=>i!==active),mark]);setIndex(layers.length-1)}}>{t('To front','置顶','Al frente')}</button>
 <button onClick={()=>{timer.current++;replace(layers.filter((_,i)=>i!==active));setIndex(0)}}>{t('Delete','删除','Borrar')}</button></>}
 </div>
 {model==='foil'&&<small>{t('Colour is a print simulation on foil. Confirm feasibility with the factory.','铝箔换色为印刷模拟，需向工厂确认可行性。','Color simulado en aluminio. Consulte la viabilidad.')}</small>}
 <b>{sides[face]} · {t('Artwork','印花设计','Diseño')}</b>
 <input hidden ref={file} type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{
 const f=e.target.files?.[0];e.target.value=''
 if(!f)return
 if(f.size>5242880||!['image/png','image/jpeg','image/webp'].includes(f.type)){E(true);return}
 const src=URL.createObjectURL(f)
 try{await load('logo-'+Date.now(),src)}finally{URL.revokeObjectURL(src)}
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
 <div className="ds-faces"><button aria-pressed={mark.tile} onClick={()=>patch({tile:!mark.tile})}>{t('Repeat','平铺','Repetir')}</button>
 <button onClick={()=>patch({x:50,y:50})}>{t('Centre','居中','Centrar')}</button>
 {!mark.art&&<select aria-label={t('Font','字体','Fuente')} value={mark.font} onChange={e=>patch({font:e.target.value})}>{['Arial','Georgia','monospace'].map(v=><option key={v}>{v}</option>)}</select>}</div>
 {linked&&<Ink lang={lang} state={state} active={active} face={face} edit={edit} patch={patch} select={select}/>}
 {linked&&!mark.tile&&<Press key={face+'-'+active} s={scene} index={active} patch={patch} replace={replace} image={images[mark.art]}/>}
 <label className="ds-range">{t('Rotate','旋转','Girar')}<input type="range" min="-180" max="180" value={mark.angle} onChange={e=>patch({angle:+e.target.value})}/>{mark.angle}°</label>
 {(['scale','x','y'] as const).map((k,i)=><label className="ds-range" key={k}>{[t('Size','大小','Tamaño'),t('Across','水平','Horizontal'),t('Down','垂直','Vertical')][i]}<input type="range" min={i?0:10} max={100} value={mark[k]} onChange={e=>patch({[k]:+e.target.value})}/>{mm(mark[k])}%</label>)}</>}
 </div>
 <div className="studio-section" hidden={tool!==2}>
 {preview&&<img className="proof-thumb" src={preview} alt={t('Three views','三面预览','Tres vistas')}/>}
 <small>{t('Local preview. Upload artwork you may use. Only the preview sheet can be attached to your enquiry.','请使用有权使用的图案。预览在本机生成，询价可附三面效果图。','Vista local. Use imágenes autorizadas. Puede adjuntar el boceto a la consulta.')}</small>
 {linked&&<button className="glb-save" onClick={async()=>{try{const {exportModel}=await import('./glb');exportModel(model,fit,scene.color,skins)}catch{note(t('Export failed. Please retry.','模型导出失败，请重试。','Error al exportar. Vuelva a intentar.'))}}}>{t('Closed 3D model','闭合三维模型','Modelo 3D cerrado')} · GLB ↓</button>}
 {linked&&<button className="fit-link" onClick={()=>patternSheet(scene).toBlob(blob=>{if(blob)save(blob,'YUANEN-'+model+'-layout.png')})}>{t('Save 2D layout','下载二维展开图','Guardar plano 2D')} · PNG ↓</button>}
 {preview&&<a className="ds-save"  href={preview} download={'YUANEN-'+model+'.jpg'}>{t('Save three views','下载三面效果图','Descargar tres vistas')} ↓</a>}
 <div className="ds-faces ds-files">
 {preview&&<button onClick={()=>pdf(preview,title,meta,t('Artwork preview only. Confirm dimensions, colour and print area with the factory.','仅供排版参考。成品尺寸、颜色和印刷范围以工厂确认的样品为准。','Confirme medidas, color y zona de impresión con la fábrica.'),model,active3D?patternSheet(scene):undefined,active3D?proof(scene,images):undefined)}>PDF ↓</button>}
 <button onClick={()=>save(new Blob([draft(model,slug,state,images)],{type:'application/json'}),'YUANEN-'+model+'.json')}>{t('Save draft','保存草稿','Guardar')}</button>
 <button onClick={()=>importer.current?.click()}>{t('Open draft','打开草稿','Abrir')}</button>
 <input type="file" ref={importer} hidden accept=".json" onChange={async e=>{const f=e.target.files?.[0];e.target.value='';if(f&&f.size<55000000)await openDraft(await f.text());else note(fail)}}/>
 <button onClick={async()=>{const value=share(model,slug,state);setLink(value)
 if(!value){note(t('Save and share the draft file for uploaded logos.','含上传标志的方案请保存并分享草稿文件。','Para logos propios, comparta el archivo guardado.'));return}
 try{await navigator.clipboard.writeText(value);note(t('Link copied','已复制链接','Enlace copiado'))}catch{note(t('Copy this link','请复制链接','Copie el enlace'))}
 }}>{t('Share link','分享链接','Compartir')}</button></div>
 {link&&<input readOnly value={link} aria-label="URL" onFocus={e=>e.currentTarget.select()}/>}
 </div>
 {msg&&<small role="status">{msg}</small>}
 {tool!==2&&<button className="studio-next" onClick={()=>switchTool(tool+1)}>{tool===0?t('Add your artwork','下一步 · 印刷排版','Añadir diseño'):t('Review & export','预览与导出','Revisar y exportar')} →</button>}
 <a className="pl-link" href="#specs">{t('Size & order details','填写规格与订单需求','Medidas y pedido')} ↓</a>
 </div></section>
}
