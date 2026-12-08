import { brand, tx, type Lang } from './data'

export function whatsappLink(lang: Lang, pageUrl: string, productName?: string) {
  const message = productName
    ? `${tx('Hello YUANEN, I would like a quote for', '您好，远恩，我想咨询报价：', 'Hola YUANEN, quisiera una cotización de')[lang]} ${productName}.`
    : tx('Hello YUANEN, I would like a packaging quote for this page:', '您好，远恩，我想咨询此页面产品的包装报价：', 'Hola YUANEN, quisiera una cotización del embalaje de esta página:')[lang]
  return `https://wa.me/${brand.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(`${message} ${pageUrl}`)}`
}
