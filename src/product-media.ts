import { containerLiner, containerLinerImages } from './container-liner-product'
import { trolleyBag, trolleyImages } from './trolley-product'
import { wineBag, wineImages } from './wine-product'
import { drumCover, drumCoverImages } from './drum-cover-product'
import { ibcCover, ibcCoverImages } from './ibc-cover-product'
import { cageCover, cageCoverImages } from './cage-cover-product'
import { bubbleRoll, bubbleRollImages } from './bubble-roll-product'
import { insulationRoll, insulationRollImages } from './insulation-roll-product'
import { palletCover, palletCoverImages, palletCoverSectionImages } from './pallet-cover-product'
import { iceCreamBag, iceCreamImages, iceCreamSectionImages } from './ice-cream-product'
import { paperDeliveryBag, paperDeliveryImages, paperDeliverySectionImages } from './paper-delivery-product'
import { beverageBag, beverageImages, beverageSectionImages } from './beverage-product'
import { mealPrepBag, mealPrepImages, mealPrepSectionImages } from './meal-prep-product'
import { pizzaDeliveryBag, pizzaDeliveryImages, pizzaDeliverySectionImages } from './pizza-delivery-product'
import { cateringBag, cateringImages, cateringSectionImages } from './catering-product'
import {sizes,standardized} from './image-lookup'
import { tx, type Bag, type Lang, type Text } from './data'
import { samplePhotoGalleries, sampleSectionPhotos } from './photographed-products'
import { foilMeasurementImages } from './foil-photo-products'

export type ProductImage = { file: string; label?: Text; kind: 'measurement' | 'photograph' | 'scene' | 'detail' | 'reference' | 'visualization' | 'application' | 'material' | 'structure' }
export const isMeasurementPhoto=(file:string)=>foilMeasurementImages.includes(file)
const sampleImage=(file:string):ProductImage=>({file,kind:isMeasurementPhoto(file)?'measurement':'photograph'})
// Accepted product visualizations go here after comparison with the catalog source.
export const productPresentations: Record<string, string> = {
 [containerLiner.slug]:containerLinerImages[0].file,
 [trolleyBag.slug]:trolleyImages[0].file,
 [wineBag.slug]:wineImages[0].file,
 [insulationRoll.slug]:insulationRollImages[0].file,
 [drumCover.slug]:drumCoverImages[0].file,
 [ibcCover.slug]:ibcCoverImages[0].file,
 [cageCover.slug]:cageCoverImages[0].file,
 [bubbleRoll.slug]:bubbleRollImages[0].file,
  [palletCover.slug]: palletCoverImages[0].file,
  [paperDeliveryBag.slug]: paperDeliveryImages[0].file,
  [iceCreamBag.slug]: iceCreamImages[0].file,
  [beverageBag.slug]: beverageImages[0].file,
  [mealPrepBag.slug]: mealPrepImages[0].file,
  [cateringBag.slug]: cateringImages[0].file,
  [pizzaDeliveryBag.slug]: pizzaDeliveryImages[0].file,
  "gusseted-foil-cake-bags": "packy/gusseted-foil-cake-bags-new/01.webp",
  "hand-finished-gusseted-foil-bags": "packy/hand-finished-gusseted-foil-bags-new/01.webp",
  "machine-formed-gusseted-foil-bags": "packy/machine-formed-gusseted-foil-bags-new/01.webp",
  "open-top-foil-bags": "packy/open-top-foil-bags-new/01.webp",
  "segmented-ice-sheets": "packy/segmented-ice-sheets-main.webp",
  "double-film-self-absorbing-ice-packs": "packy/double-film-self-absorbing-ice-packs-main.webp",
  "self-absorbing-ice-packs": "packy/self-absorbing-ice-packs-main.webp",
  "self-adhesive-foil-bags": "packy/self-adhesive-foil-bags-new/01.webp",
  "self-seal-non-woven-delivery-bags": "packy/self-seal-non-woven-delivery-bags-new/delivery-main.webp",
  "self-seal-non-woven-food-service-bags": "packy/self-seal-non-woven-delivery-bags-new/main.webp",
  "self-seal-non-woven-bakery-bags": "packy/self-seal-non-woven-delivery-bags-new/bakery-from-jpg.webp",
  "self-seal-non-woven-milk-tea-bags": "packy/self-seal-non-woven-delivery-bags-new/milk-tea.webp",
  "self-seal-non-woven-cake-bags": "packy/self-seal-non-woven-delivery-bags-new/cake.webp",
  "square-zipper-cake-cooler": "packy/square-zipper-cake-cooler-main.webp",
  "upright-dessert-cooler": "packy/upright-dessert-cooler-main.webp",
  "upright-grocery-cooler": "packy/upright-grocery-cooler-main.webp",
  "water-fill-ice-packs": "packy/water-fill-ice-packs-main.webp",
  "wide-base-meal-cooler": "packy/wide-base-meal-cooler-main.webp"
}
const detailImages = new Set(['404','405','407','446','449','450','451','495','496','497','498','534','538','539','540','541'])
export function productImages(bag: Bag): ProductImage[] {
 if(bag.slug===containerLiner.slug)return containerLinerImages
 if(bag.slug===trolleyBag.slug)return trolleyImages
 if(bag.slug===wineBag.slug)return wineImages
 if(bag.slug===drumCover.slug)return drumCoverImages
 if(bag.slug===ibcCover.slug)return ibcCoverImages
 if(bag.slug===cageCover.slug)return cageCoverImages
 if(bag.slug===bubbleRoll.slug)return bubbleRollImages
 if(bag.slug===insulationRoll.slug)return insulationRollImages
  if (bag.slug === palletCover.slug) return palletCoverImages
  if (bag.slug === paperDeliveryBag.slug) return paperDeliveryImages
  if (bag.slug === iceCreamBag.slug) return iceCreamImages
  if (bag.slug === beverageBag.slug) return beverageImages
  if (bag.slug === mealPrepBag.slug) return mealPrepImages
  if (bag.slug === cateringBag.slug) return cateringImages
  if (bag.slug === pizzaDeliveryBag.slug) return pizzaDeliveryImages
  if (bag.slug==='double-film-self-absorbing-ice-packs') return [
    sampleImage('photos-2026-09/double-film-ice-pack-front.webp'),
    sampleImage('photos-2026-09/double-film-ice-pack-back.webp'),
    {file: 'packy/double-film-self-absorbing-ice-packs-product-display.webp', kind: 'photograph'},
    {file: 'packy/double-film-self-absorbing-ice-packs-cooler-application.webp', kind: 'photograph'},
  ]
  if (bag.slug==='side-absorbing-ice-packs') return [
    sampleImage('photos-2026-09/side-absorbing-ice-pack-front.webp'),
    sampleImage('photos-2026-09/side-absorbing-ice-pack-back.webp'),
    ...(bag.gallery||[]).slice(1).map(sampleImage),
  ]
  if (bag.collection==='yuanen-photos-2026') return [bag.image!,...(bag.gallery||[])].map(sampleImage)
  if (bag.slug==='water-fill-ice-packs') return [
    ...(samplePhotoGalleries[bag.slug]||[]).map(sampleImage),
    {file: 'packy/water-fill-ice-packs-cooler-application.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-absorbing-ice-packs') return [
    ...(samplePhotoGalleries[bag.slug]||[]).map(sampleImage),
    {file: 'packy/self-absorbing-ice-packs-cooler-application.webp', kind: 'photograph'},
  ]
  if (bag.slug==='segmented-ice-sheets') return [
    {file: productPresentations[bag.slug], kind: 'visualization'},
    {file: `packy/details-v2/${bag.slug}-application-v2.webp`, kind: 'application'},
    {file: `packy/details-v2/${bag.slug}-detail-v2.webp`, kind: 'material'},
    {file: 'packy/segmented-ice-sheets-cooler-application.webp', kind: 'application'},
  ]
  if (bag.slug==='self-seal-non-woven-delivery-bags') return [
    sampleImage('standardized/studio13/delivery.webp'),
    sampleImage('standardized/studio13/delivery-colours.webp'),
    {file: 'packy/self-seal-non-woven-delivery-bags-new/colors.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/food-service.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/meal-delivery.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/bakery-from-png.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/meal-scenes.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-seal-non-woven-food-service-bags') return [
    sampleImage('standardized/studio13/meal.webp'),
    sampleImage('standardized/studio13/meal-sizes.webp'),
    {file: 'packy/self-seal-non-woven-delivery-bags-new/dining-meals.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/dining-group.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/dining-food.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/dining-catering.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-seal-non-woven-cake-bags') return [
    sampleImage('standardized/studio13/cake.webp'),
    sampleImage('standardized/studio13/cake-sizes.webp'),
    {file: 'packy/self-seal-non-woven-delivery-bags-new/cake-colors.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/cake-desserts.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/cake-display.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/cake-celebration.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-seal-non-woven-bakery-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/bakery-colors.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/bakery-display.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/bakery-products.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/bakery-scene.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-seal-non-woven-milk-tea-bags') return [
    sampleImage('standardized/studio13/tea.webp'),
    sampleImage('standardized/studio13/tea-sizes.webp'),
    {file: 'packy/self-seal-non-woven-delivery-bags-new/milk-tea-colors.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/milk-tea-drinks.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/milk-tea-scene.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/milk-tea-display.webp', kind: 'photograph'},
    {file: 'packy/self-seal-non-woven-delivery-bags-new/milk-tea-catering.webp', kind: 'photograph'},
  ]
  if (bag.slug==='self-adhesive-foil-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/02.webp', kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/03.webp', kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/04.webp', kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/05.webp', kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/06.webp', kind: 'photograph'},
    {file: 'packy/self-adhesive-foil-bags-new/07.webp', kind: 'photograph'},
  ]
  if (bag.slug==='open-top-foil-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/02.webp', kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/03.webp', kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/04.webp', kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/05.webp', kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/06.webp', kind: 'photograph'},
    {file: 'packy/open-top-foil-bags-new/07.webp', kind: 'photograph'},
    {file: 'photos-2026-09/foil-material-measurement-b.webp', kind: 'measurement'},
  ]
  if (bag.slug==='machine-formed-gusseted-foil-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/02.webp', kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/03.webp', kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/04.webp', kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/05.webp', kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/06.webp', kind: 'photograph'},
    {file: 'packy/machine-formed-gusseted-foil-bags-new/07.webp', kind: 'photograph'},
  ]
  if (bag.slug==='hand-finished-gusseted-foil-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/hand-finished-gusseted-foil-bags-new/02.webp', kind: 'photograph'},
    {file: 'packy/hand-finished-gusseted-foil-bags-new/03.webp', kind: 'photograph'},
    {file: 'packy/hand-finished-gusseted-foil-bags-new/04.webp', kind: 'photograph'},
    {file: 'photos-2026-09/foil-material-measurement-a.webp', kind: 'photograph'},
  ]
  if (bag.slug==='gusseted-foil-cake-bags') return [
    {file: productPresentations[bag.slug], kind: 'photograph'},
    {file: 'packy/gusseted-foil-cake-bags-new/02.webp', kind: 'photograph'},
    {file: 'packy/gusseted-foil-cake-bags-new/03.webp', kind: 'photograph'},
    {file: 'packy/gusseted-foil-cake-bags-new/04.webp', kind: 'photograph'},
    {file: 'packy/gusseted-foil-cake-bags-new/05.webp', kind: 'photograph'},
  ]
  if (bag.slug==='square-zipper-cake-cooler') return samplePhotoGalleries[bag.slug].map(sampleImage)
  if (productPresentations[bag.slug]) return [
    {file: productPresentations[bag.slug], kind: 'visualization'},
    {file: `packy/details-v2/${bag.slug}-application-v2.webp`, kind: 'application'},
    {file: `packy/details-v2/${bag.slug}-detail-v2.webp`, kind: 'material'},
    {file: `packy/details-v2/${bag.slug}-structure-v2.webp`, kind: 'structure'},
    ...(samplePhotoGalleries[bag.slug]||[]).map(sampleImage),
  ]
  const original = bag.image ? [bag.image, ...(bag.gallery || [])] : []
  const images: ProductImage[] = original.map(file => ({ file, kind: !bag.collection ? 'reference' : detailImages.has(file.split('/').pop()!.split('.')[0]) ? 'detail' : 'scene' }))
  if (productPresentations[bag.slug]) images.unshift({ file: productPresentations[bag.slug], kind: 'visualization' })
  return images
}
export function productDetailImage(slug: string, kind: 'application' | 'detail' | 'structure') {
  if (slug === palletCover.slug) return palletCoverSectionImages[kind]
  if (slug === paperDeliveryBag.slug) return paperDeliverySectionImages[kind]
  if (slug === iceCreamBag.slug) return iceCreamSectionImages[kind]
  if (slug === beverageBag.slug) return beverageSectionImages[kind]
  if (slug === mealPrepBag.slug) return mealPrepSectionImages[kind]
  if (slug === cateringBag.slug) return cateringSectionImages[kind]
  if (slug === pizzaDeliveryBag.slug) return pizzaDeliverySectionImages[kind]
  if (sampleSectionPhotos[slug]) return sampleSectionPhotos[slug][kind]
  return `packy/details-v2/${slug}-${kind}-v2.webp`
}
export function imageSize(file: string) {
  if (file in standardized) return {width:1200,height:1200}
  return (sizes as Record<string, {width:number;height:number}>)[file] || {width:1200,height:1200}
}
export const productImageFile = (file: string) => (standardized as Record<string,string>)[file] || file
export const imageUrl = (file: string) => `${import.meta.env.BASE_URL}images/products/${productImageFile(file)}`
export function imageLabel(kind: ProductImage['kind'], lang: Lang) {
  return ({
    measurement: tx('Material measurement reference', '材料测厚参考', 'Referencia de medición del material'),
    photograph: tx('Sample photograph', '产品实拍', 'Fotografía de muestra'),
    scene: tx('Catalog scene', '目录场景', 'Escena de catálogo'),
    detail: tx('Construction reference', '结构参考', 'Referencia de construcción'),
    reference: tx('Design reference', '参考款', 'Diseño de referencia'),
    visualization: tx('Product visualization', '产品效果图', 'Visualización del producto'),
    application: tx('Packing application', '装载应用', 'Aplicación de embalaje'),
    material: tx('Material & seam detail', '材质与封边细节', 'Detalle de material y uniones'),
    structure: tx('Product construction', '袋型与结构', 'Forma y construcción'),
  })[kind][lang]
}

export function fitPhoto(bag:Bag, gallery:ProductImage[]){
 // Prefer an unused view of this SKU for the fit check. Keep the matching view
 // when only a measurement photograph or another product would be available.
 // Dedicated specification pages already show the second gallery view.
 if(bag.slug===containerLiner.slug) return gallery[4]
 if([bubbleRoll.slug,insulationRoll.slug,drumCover.slug].includes(bag.slug)) return gallery[2]
 const reserved=new Set((['application','detail','structure'] as const).map(k=>imageUrl(productDetailImage(bag.slug,k))))
 const spare=gallery.slice(1).filter(g=>!reserved.has(imageUrl(g.file))&&!isMeasurementPhoto(g.file))
 return spare.find(g=>/carrying|loading|cooler-application/.test(g.file))||
  spare.find(g=>g.kind==='scene'||g.kind==='application')||spare[0]||gallery[1]||gallery[0]
}
