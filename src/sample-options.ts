import {tx,type Text} from './data'
const cake='self-seal-non-woven-cake-bags', tea='self-seal-non-woven-milk-tea-bags'
export const sampleLabels:Record<string,{bag:string;name:Text}>={
 '00921':{bag:cake,name:tx('Blush pink','浅粉色','Rosa claro')},
 '00922':{bag:cake,name:tx('Pistachio green','浅绿色','Verde pistacho')},
 '00916':{bag:tea,name:tx('Sky blue','天蓝色','Azul cielo')},
 '00882':{bag:tea,name:tx('Forest green','墨绿色','Verde bosque')},
}
export const groupedSamples = {
 'self-seal-non-woven-delivery-bags': ['00915','00923','00927','00888','00907','00894'],
 'self-seal-non-woven-food-service-bags': ['00672','00678','00684','00690'],
 'self-seal-non-woven-milk-tea-bags': ['00226','00237','00248','00259']
} as Record<string,string[]>
const references:Record<string,Text>={
 '00915':tx('Sky blue','天蓝','Azul cielo'),
 '00923':tx('Mint','薄荷绿','Menta'),
 '00927':tx('Sunflower','向日葵黄','Amarillo'),
 '00888':tx('Tangerine','橙色','Naranja'),
 '00907':tx('Cherry red','樱桃红','Rojo cereza'),
 '00894':tx('White','白色','Blanco'),
 '00672':tx('Red & white','红白','Rojo y blanco'),
 '00678':tx('White & black','白黑','Blanco y negro'),
 '00684':tx('Black · multicolour print','黑底彩印','Negro · multicolor'),
 '00690':tx('Kraft & pink','牛皮色配粉','Kraft y rosa'),
 '00226':tx('Green & black','绿黑','Verde y negro'),
 '00237':tx('Cream & black','奶白配黑','Crema y negro'),
 '00248':tx('Pink & brown','粉棕','Rosa y marrón'),
 '00259':tx('White & black','白黑','Blanco y negro'),
}
for(const [bag,ids] of Object.entries(groupedSamples)){
 for(const id of ids)sampleLabels[id]={bag,name:references[id]}
}
