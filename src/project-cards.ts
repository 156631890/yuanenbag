import type {Text} from './data'
// This module is loaded while the route table initializes. Keep it independent of the app bundle.
const tx=(en:string,zh:string,es:string):Text=>({en,zh,es})
export const sectors={
  drinks:tx('Tea & coffee','茶饮咖啡','Té y café'),
  bakery:tx('Bakery','烘焙甜品','Pastelería'),
  meals:tx('Takeaway','餐饮外卖','Comida para llevar'),
  print:tx('Print & colour','图案与配色','Diseño y color')
}
const tote='self-seal-non-woven-'
const tea=tote+'milk-tea-bags', food=tote+'food-service-bags', cake=tote+'cake-bags', bread=tote+'bakery-bags', delivery=tote+'delivery-bags'
export type Project={slug:string;group:keyof typeof sectors;product:string;images:string[];film?:string;title:Text;note:Text}
export const projectCards:Omit<Project,'note'>[]=[
 {slug:'coffee-counter',group:'drinks',product:tea,images:['p10','p8'],film:'02242',title:tx('Coffee in two colours','咖啡杯袋的双色搭配','Café en dos colores')},
 {slug:'bakery-counter',group:'bakery',product:bread,images:['02258'],film:'02258',title:tx('From the pastry counter','甜品柜旁的烘焙袋','Desde el mostrador')},
 {slug:'takeaway-sizes',group:'meals',product:food,images:['02249','p328','p329'],film:'02249',title:tx('Bold print for takeaway','外卖袋的大面积印刷','Diseños para llevar')},
 {slug:'tea-service',group:'drinks',product:tea,images:['p20','p24'],film:'02206',title:tx('Tea in a landscape','山林插画茶饮袋','Té entre montañas')},
 {slug:'cake-box-trim',group:'bakery',product:cake,images:['p228','p229'],title:tx('A frame around the cake box','蛋糕盒的红色包边','Un marco para la tarta')},
 {slug:'fold-over',group:'meals',product:delivery,images:['p256','p257'],title:tx('A contrasting top flap','拼色翻盖餐袋','Una solapa en contraste')},
 {slug:'one-or-two',group:'drinks',product:tea,images:['p259','p262'],title:tx('One cup or two','单杯与双杯的比例','Uno o dos vasos')},
 {slug:'cafe-checks',group:'print',product:tea,images:['p52','p48'],title:tx('Checks around a fold','格纹与侧折','Cuadros en el pliegue')},
 {slug:'ink-landscapes',group:'print',product:delivery,images:['p32','p36','p252','p250'],title:tx('Landscapes across wide panels','宽袋上的山水画','Paisajes en formato ancho')},
 {slug:'monochrome',group:'print',product:delivery,images:['p56','p54'],title:tx('Black ink, white space','黑白留白设计','Tinta negra y espacio blanco')},
 {slug:'tea-lettering',group:'drinks',product:tea,images:['p87','p88'],title:tx('Lettering beside the cup','杯旁的文字排版','Tipografía junto al vaso')},
 {slug:'mixed-colours',group:'print',product:tea,images:['p400','p380'],title:tx('Two designs at one table','同桌双色样袋','Dos diseños en la mesa')},
]
export const projectFile=(id:string)=>'images/projects/'+id+'.webp'
export const casePath=(p:Pick<Project,'slug'>)=>'/cases/'+p.slug+'/'
