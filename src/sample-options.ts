import {tx,type Text} from './data'
const cake='self-seal-non-woven-cake-bags', tea='self-seal-non-woven-milk-tea-bags'
export const sampleLabels:Record<string,{bag:string;name:Text}>={
 '00921':{bag:cake,name:tx('Blush pink','浅粉色','Rosa claro')},
 '00922':{bag:cake,name:tx('Pistachio green','浅绿色','Verde pistacho')},
 '00916':{bag:tea,name:tx('Sky blue','天蓝色','Azul cielo')},
 '00882':{bag:tea,name:tx('Forest green','墨绿色','Verde bosque')},
}
