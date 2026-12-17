import {methods} from './Ink'
import {tx} from './data'
import {extra,surface} from './mockup'
import {dims} from './Fit'
import {zone,type Scene} from './Pattern'
import {bounds,mm} from './placement'
export function proof(s:Scene,images:Record<string,HTMLImageElement>){
 const c=surface(1754,1240),g=c.getContext('2d')!,t=(...a:Parameters<typeof tx>)=>tx(...a)[s.lang]
 const ink='#103d4e'
 function label(value:string,x:number,y:number,size=24,max=1600,color=ink){
  g.fillStyle=color;g.font='600 '+size+'px Arial';g.fillText(value,x,y,max)
 }
 g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
 label('YUANEN    /    '+s.model.toUpperCase()+'     /     '+methods[s.method||0]+(s.sync?'     /     '+t('Linked front and back','正背面同步','Caras vinculadas'):''),68,74,24,1570,'#007368')
 label(t('Print placement','印刷位置确认单','Posición de impresión'),68,147,51)
 label(dims(s.fit),1070,147,41,600)
 const start=[82,303,660,950,1220,1400]
 g.fillStyle=ink;g.fillRect(66,192,1622,68)
 ;[t('Panel','印刷面','Cara'),t('Layer','图层','Capa'),t('Size (mm)','宽 × 高 (mm)','Medidas (mm)'),t('Left / top (mm)','距左 / 距顶 (mm)','Izq. / arriba (mm)'),t('Rotation','角度','Giro'),t('Check','检查项','Control')].forEach((v,i)=>label(v,start[i],235,23,260,'white'))
 let line=0
 s.faces.forEach((group,i)=>group.forEach((m,j)=>{
  if(!m.art&&!m.word)return
  const b=zone(s.model,s.fit,i),r=bounds(m,s.art[i][j],b),y=260+line*81
  const logo=images[m.art],ppi=logo&&m.art.startsWith('logo-')?Math.floor(25.4*Math.min(logo.naturalWidth/r.width,logo.naturalHeight/r.height)):0
  const fold=i===2&&!extra[s.model]&&(m.tile||r.x<s.fit.d/2&&r.x+r.w>s.fit.d/2)
  const check=[fold?t('Fold','跨折线','Pliegue'):'',ppi&&!m.tile?ppi+' PPI':'',m.tile?t('Repeat','平铺','Patrón'):'',m.mirror?t('Mirror','镜像','Espejo'):''].filter(Boolean).join(' · ')
  g.fillStyle=line%2?'#fff':'#eef5f6';g.fillRect(66,y,1622,81)
  const name=[t('Front','正面','Frente'),t('Back','背面','Dorso'),t('Side','侧面','Lateral')][i]
  ;[name+'  '+(j+1),m.word||(m.art.startsWith('logo-')?'Logo':m.art),m.tile?'—':mm(r.width)+' × '+mm(r.height),m.tile?'—':mm(r.x)+' / '+mm(r.y),m.angle+'°',check||'—'].forEach((v,k)=>label(v,start[k],y+(k===1&&m.spot?32:49),24,(start[k+1]||1670)-start[k]-16,k===5&&(fold||ppi&&ppi<150)?'#ac4217':ink))
  if(m.spot)label(m.spot,303,y+63,21,322,'#007368')
  line++
 }))
 if(!line)label(t('No artwork','尚未添加印刷图案','Sin diseño'),82,320)
 label(t('Frame size before rotation. Offsets from panel edges to rotated frame. PPI refers to the loaded image.','尺寸为旋转前图框宽高。边距按旋转后外框计算。PPI 按当前载入的图片估算。','Medidas antes del giro. Márgenes del marco girado. PPI de la imagen cargada.'),68,1060,24)
 label(t('Confirm ink, seams, bleed and tolerances with the factory before printing.','印刷前请与工厂核对油墨、缝边、出血及公差。','Confirmar tinta, costuras, sangrado y tolerancias con fábrica.'),68,1112,24)
 label(t('Approved by','确认人','Aprobación')+'   ______________________________             '+t('Date','日期','Fecha')+'   ____________________',68,1190,26)
 return c
}
