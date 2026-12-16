import type {Model} from './mockup'
const p='images/products/standardized/'
const catalog=(list:string[])=>list.map(f=>p+f+'.webp')
const sample=(name:string)=>[0,1,2].map(i=>'images/orbit/'+name+i+'.webp')
export const samples:Partial<Record<Model,string[]>>={
 cup:sample('cup'),tote:sample('tote'),meal:sample('meal'),
 lunch:catalog(['photos-2026-09/compact-lunch-bag-main','photos-2026-09/compact-lunch-bag-side','photos-2026-09/compact-lunch-bag-front']),
 cart:catalog(['01','02','04'].map(n=>'insulated-shopping-trolley-bags/'+n)),
 foil:catalog(['01','07','05'].map(n=>'packy/self-adhesive-foil-bags-new/'+n)),
 mint:catalog(['front','open','handles'].map(n=>'photos-2026-09/mint-cake-bag-'+n)),
 gold:catalog(['main','interior','stitching'].map(n=>'photos-2026-09/gold-trim-cake-bag-'+n)),
 wide:catalog(['wide-base-meal-cooler-main','wide-base-meal-cooler-structure-v2','wide-base-meal-cooler-detail-v2'].map(n=>'packy/'+n))
}
export const tea=sample('tea')
type View={box:number[];level:number;path?:string;crop?:boolean}
export const views:Partial<Record<Model,Record<number,View>>>={
 cup:{2:{box:[125,161,53,65],level:226,path:'M119 152L146 110 153 112 182 153 182 263 120 263Z',crop:true}},
 tote:{2:{box:[116,177,57,48],level:223,path:'M110 168L144 118 179 165 179 272 110 272Z',crop:true}},
 meal:{2:{box:[111,175,58,61],level:173,path:'M105 173L139 114 175 171 175 278 105 278Z',crop:true}},
 cart:{1:{box:[144,125,50,77],level:96,path:'M34 108L87 124 86 262 34 232Z M94 125L118 120 118 257 94 262Z M141 120L195 115 198 207 142 212Z M142 230L198 225 198 246 142 256Z M217 112L261 106 263 234 218 245Z'}},
 lunch:{1:{box:[130,177,101,55],level:246},2:{box:[84,199,132,58],level:246}}
}
export function viewTone(model:Model,face:number){
 return views[model]?.[face]
}
