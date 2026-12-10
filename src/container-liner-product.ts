import type { Bag } from './data'
import type { ProductImage } from './product-media'
const folder='insulated-shipping-container-liners'
export const containerLiner:Bag={
  "slug": "insulated-shipping-container-liners",
  "collection": "custom-designs-2026",
  "name": {
    "zh": "悬挂式集装箱保温内衬",
    "en": "Suspended Insulated Shipping Container Liners",
    "es": "Revestimiento térmico suspendido para contenedores"
  },
  "short": {
    "en": "Suspended container liners",
    "zh": "悬挂式集装箱保温内衬",
    "es": "Revestimientos suspendidos"
  },
  "seoTitle": {
    "en": "Insulated Shipping Container Liners | YUANEN",
    "zh": "悬挂式集装箱保温内衬定制 | 远恩",
    "es": "Revestimiento térmico para contenedores | YUANEN"
  },
  "intro": {
    "en": "Suspended reflective liners for the roof and walls of dry freight containers, with a roll-up entrance curtain and open bottom. Passive insulation only; required refrigerated transport must remain in place.",
    "zh": "用于干货集装箱顶面与内壁的悬挂式反射内衬，配上卷门帘，底部开放。采用被动隔热，不能替代货物所需的冷藏运输。",
    "es": "Revestimiento reflectante suspendido para techo y paredes de contenedores secos, con cortina enrollable y base abierta. Es aislamiento pasivo; mantenga el transporte refrigerado necesario."
  },
  "material": {
    "en": "Reflective composite; layer composition and seam reinforcement confirmed by sample",
    "zh": "反射面复合材料；层组成与拼缝加强按样品确认",
    "es": "Compuesto reflectante; capas y refuerzos según muestra"
  },
  "use": {
    "en": "Dry freight containers · whole-load thermal packaging",
    "zh": "干货集装箱 · 整箱保温包装",
    "es": "Contenedores secos · embalaje térmico de carga"
  },
  "group": "cold-chain",
  "color": "#b9bbba",
  "type": "cooler",
  "category": "cooler",
  "styles": [
    "zipper",
    "foldable"
  ],
  "uses": [
    "thermal"
  ],
  "image": `${folder}/01.webp`,
  "gallery": [2,3,4,5,6,7].map(i=>`${folder}/0${i}.webp`),
  "considerations": [
    {
      "en": "Approve fixing points, seams and door clearance on the actual container.",
      "zh": "在实际箱体上确认固定点、拼缝与门帘净空。",
      "es": "Apruebe fijaciones, uniones y holgura de puerta en el contenedor real."
    },
    {
      "en": "Open bottom: the container floor supports cargo. Agree floor insulation separately.",
      "zh": "底部开放，货物由集装箱地板承托；底部保温另行确认。",
      "es": "Base abierta: el suelo soporta la carga. Acuerde aislamiento inferior aparte."
    },
    {
      "en": "Only quoted accessories are included. No verified thermal duration or condensation claim.",
      "zh": "仅含报价列明的配件；保温时长与防凝露效果须另行验证。",
      "es": "Solo accesorios cotizados. Duración térmica y condensación requieren verificación."
    }
  ],
  "question": {
    "en": "Does a liner replace a refrigerated container?",
    "zh": "能替代冷藏集装箱吗？",
    "es": "¿Sustituye a un contenedor refrigerado?"
  },
  "answer": {
    "en": "No. It provides passive insulation, without cooling. Keep required refrigeration and validate the complete load for the route and exposure time.",
    "zh": "不能。内衬只有被动隔热作用，不提供制冷。应保留所需冷藏措施，并按路线与暴露时间验证完整装载系统。",
    "es": "No. Es aislamiento pasivo sin refrigeración. Mantenga el frío necesario y valide la carga completa según ruta y exposición."
  }
}
export const containerLinerImages:ProductImage[]=[
  {
      "en": "Suspended liner with raised entrance curtain",
      "zh": "悬挂内衬与卷起门帘",
      "es": "Revestimiento suspendido con cortina recogida"
    },
  {
      "en": "Entrance curtain closed inside the steel doors",
      "zh": "钢制箱门内侧的闭合门帘",
      "es": "Cortina cerrada dentro de las puertas"
    },
  {
      "en": "Reinforced top edge and suspension connection",
      "zh": "加强顶边与悬挂连接",
      "es": "Borde reforzado y fijación superior"
    },
  {
      "en": "Interior panels and open bottom",
      "zh": "内部拼接面与开放底部",
      "es": "Paneles interiores y base abierta"
    },
  {
      "en": "Lower edge above the container floor",
      "zh": "集装箱地板上方的内衬下缘",
      "es": "Borde inferior sobre el suelo"
    },
  {
      "en": "Packaged cargo with wall clearance",
      "zh": "包装货物与侧壁间隙",
      "es": "Mercancía embalada con separación lateral"
    },
  {
      "en": "Folded liner and detached straps",
      "zh": "折叠内衬与连接带",
      "es": "Revestimiento plegado y cintas"
    }
].map((label,i)=>({file:`${folder}/0${i+1}.webp`,kind:"visualization",label}))
