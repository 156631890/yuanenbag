import { familyRank, compareProductDemand, productFamily, type ProductFamily } from './product-classification'
import { bags, type Bag, type Text } from './data'
export type Collection = { slug:string; type:Bag['type']; family:ProductFamily; title:Text; name:Text; description:Text; guide:string }
export const collections:Collection[] = [
 {slug:'insulation-rolls-sheets',family:'rolls',type:'foil',name:{en:'Insulation rolls & sheets',zh:'保温卷材与片材',es:'Rollos y láminas aislantes'},title:{en:'Insulation Rolls & Cut Sheets for Packaging | YUANEN',zh:'保温包装卷材与裁片 | 远恩',es:'Rollos y láminas aislantes para embalaje | YUANEN'},description:{en:'Choose foil bubble insulation or EPE foam for packaging. Compare roll width, cut sheet sizes and the space a folded corner takes up inside a carton.',zh:'按包装加工需求比较整卷与裁片供货，分别确认基材、反射面层、可用幅宽、长度和厚度。',es:'Compare rollos y láminas para transformar embalajes. Especifique base, cara reflectante, ancho útil, longitud y espesor.'},guide:'insulated-bag-materials'},
  {
    "slug": "foil-insulated-packaging",
    "family": "foil",
    "type": "foil",
    "name": {
      "en": "Foil insulated bags",
      "zh": "铝箔保温袋",
      "es": "Bolsas térmicas de aluminio"
    },
    "title": {
      "en": "Foil Insulated Bags: Self-Seal, Open-Top & Gusseted | YUANEN",
      "zh": "铝箔保温袋与冷链箱内衬定制厂家 | 远恩",
      "es": "Bolsas de aluminio y revestimientos térmicos | YUANEN"
    },
    "description": {
      "en": "Compare foil insulated bags for sealed meal trays and bakery boxes. Check the opening, base depth and space for the flap before ordering in bulk.",
      "zh": "比较自粘、平口、立体铝箔保温袋与箱内衬，为食品配送选择封口、可用尺寸与 EPE 复合结构。",
      "es": "Compare bolsas térmicas de aluminio autoadhesivas, abiertas, con base y revestimientos de caja. Elija cierre, medidas útiles y estructura EPE."
    },
    "guide": "bag-material-comparison"
  },
  {
    "slug": "insulated-takeaway-totes",
    "family": "takeaway",
    "type": "cooler",
    "name": {
      "en": "Insulated takeaway bags",
      "zh": "外卖保温手提袋",
      "es": "Bolsas térmicas para llevar"
    },
    "title": {
      "en": "Insulated Takeaway Bags for Bulk Orders | YUANEN",
      "zh": "外卖保温手提袋：纸基与无纺布袋选型 | 远恩",
      "es": "Bolsas térmicas para llevar: papel y no tejido | YUANEN"
    },
    "description": {
      "en": "Ordering printed takeout bags for a restaurant or bakery? Compare open paper totes and self-seal non-woven bags for meal boxes, drinks and cakes.",
      "zh": "比较纸外层与自粘封口无纺布外卖保温手提袋，按封盖餐盒、饮品和烘焙盒选择开口、提手及底型。",
      "es": "Compare bolsas térmicas de exterior de papel y bolsas autoadhesivas no tejidas para envases cerrados, bebidas y cajas de pastelería. Elija abertura, asas y base según la carga."
    },
    "guide": "custom-bag-order-checklist"
  },
  {
    "slug": "custom-cooler-bags",
    "family": "coolers",
    "type": "cooler",
    "name": {
      "en": "Custom cooler bags for food delivery and retail",
      "zh": "配送与购物保温包",
      "es": "Bolsas térmicas de reparto y compra"
    },
    "title": {
      "en": "Insulated Food Delivery Bags & Custom Cooler Bags | YUANEN",
      "zh": "午餐、蛋糕与商超保温包定制 | 远恩",
      "es": "Bolsas térmicas personalizadas para comida y tartas | YUANEN"
    },
    "description": {
      "en": "Choose an insulated food delivery bag for repeat trips or a branded cooler bag for customers to keep. Start with the box, tray or bottle you carry.",
      "zh": "按午餐盒、蛋糕、餐饮和商超用途选择保温包，比较拉链开口、底型、提手及实拍样品，准备批量定制采购。",
      "es": "Elija bolsas térmicas para almuerzo, tartas, comidas y compras. Compare cierres, bases, asas y fotos de muestras para pedidos al por mayor."
    },
    "guide": "insulated-bag-materials"
  },
  {
    "slug": "insulated-box-liners-pallet-covers",
    "family": "liners-covers",
    "type": "foil",
    "name": {
      "en": "Insulated box liners & thermal covers",
      "zh": "箱内衬与保温罩",
      "es": "Revestimientos y fundas térmicas"
    },
    "title": {
      "en": "Insulated Box Liners & Pallet Covers | YUANEN",
      "zh": "保温箱内衬与托盘保温罩选型 | 远恩",
      "es": "Revestimientos térmicos y fundas para palés | YUANEN"
    },
    "description": {
      "en": "Start with the load you ship. Compare insulated box liners, thermal pallet covers and fitted covers for roll cages, drums and IBC tanks.",
      "zh": "比较保温箱内衬、整托保温罩、前帘开合笼车罩、IBC 吨桶罩与工业圆桶罩。按实际装运单元核对开口、测量边界与运动部件间隙。",
      "es": "Compare revestimientos, fundas para palés, carros, IBC y bidones. Defina unidad de manejo, acceso, límites de medida y espacio para piezas móviles."
    },
    "guide": "bag-material-comparison"
  },
  {
    "slug": "ice-packs-for-shipping",
    "family": "ice",
    "type": "ice",
    "name": {
      "en": "Ice packs for food shipping",
      "zh": "食品运输冰袋与冰格",
      "es": "Acumuladores de frío para envío de alimentos"
    },
    "title": {
      "en": "Ice Packs for Food Shipping: Water-Fill & Absorbing | YUANEN",
      "zh": "食品冷链运输冰袋・注水、自吸与冰格选型 | 远恩",
      "es": "Acumuladores de frío para envío de alimentos | YUANEN"
    },
    "description": {
      "en": "Ordering ice packs for shipping food in bulk? Compare filling, soaking and freezer space for water-fill packs, absorbent packs and segmented ice sheets.",
      "zh": "比较注水、自吸水和分格冰袋在食品保温运输中的用途，核对操作准备、填充后尺寸与装箱要求。",
      "es": "Compare acumuladores rellenables, autoabsorbentes y láminas para envíos alimentarios. Revise preparación, tamaño lleno y colocación."
    },
    "guide": "ice-pack-selection"
  }
]
collections.sort((a,b)=>familyRank(a.family)-familyRank(b.family))
export const collectionProducts=(collection:Collection)=>bags.filter(b=>productFamily(b)===collection.family).sort(compareProductDemand)
export const collectionFor=(bag:Bag)=>collections.find(c=>c.family===productFamily(bag))
