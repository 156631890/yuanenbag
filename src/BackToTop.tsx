import { useEffect, useState } from 'react'
import { brand, tx, type Bag, type Lang } from './data'
import './back-to-top.css'
import { href } from './routes'
import { whatsappLink } from './whatsapp'

export default function BackToTop({ lang, pageUrl, product }: { lang: Lang; pageUrl: string; product?: Bag }) {
  const [visible, setVisible] = useState(false)
  const [inlineContactVisible, setInlineContactVisible] = useState(false)
  const label = tx('Back to top', '返回顶部', 'Volver arriba')[lang]

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 400)
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [])

  useEffect(() => {
    const observers = new Map<Element, boolean>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) observers.set(entry.target, entry.isIntersecting)
      setInlineContactVisible([...observers.values()].some(Boolean))
    })
    const observe = () => {
      for (const el of observers.keys()) if (!el.isConnected) {
        observers.delete(el)
        observer.unobserve(el)
      }
      document.querySelectorAll('.product-quick-contact,.enquiry-form,.cta-section,.footer').forEach(el=>{
        if(!observers.has(el)){observers.set(el,false);observer.observe(el)}
      })
      setInlineContactVisible([...observers.values()].some(Boolean))
    }
    const mutations = new MutationObserver(observe)
    observe()
    mutations.observe(document.querySelector('main')!, { childList: true, subtree: true })
    return () => { observer.disconnect(); mutations.disconnect() }
  }, [pageUrl, product?.slug])

  // On compact screens make way for controls underneath each floating action.
  useEffect(()=>{
    let frame=0
    const update=()=>{
      frame=0
      const small=window.matchMedia('(max-width:650px)').matches
      document.querySelectorAll<HTMLElement>('.floating-whatsapp,.back-to-top').forEach(el=>{
        const box=el.getBoundingClientRect()
        const covered=small && box.width>0 && [10,32].some(x=>[7,23,39].some(y=>
          document.elementsFromPoint(box.left+x,box.top+y).some(node=>
            !el.contains(node) && node.closest('a,button,input,select,textarea,video,summary,label,.gallery-caption,.gallery-thumbnails,.campaign-media,.enquiry-form,.footer,.cta-section')
          )
        ))
        el.dataset.covered=String(covered)
      })
    }
    const schedule=()=>{if(!frame) frame=requestAnimationFrame(update)}
    schedule()
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    document.addEventListener('click',schedule)
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);document.removeEventListener('click',schedule)}
  },[visible,inlineContactVisible,pageUrl])

  function backToTop() {
    // Keep keyboard navigation at the destination when this button hides.
    document.querySelector<HTMLAnchorElement>('.header .logo')?.focus({ preventScroll: true })
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }

  const whatsappLabel = tx('Chat on WhatsApp (opens in a new tab)', '通过 WhatsApp 咨询（新标签页打开）', 'Consultar por WhatsApp (abre otra pestaña)')[lang]
  const whatsappUrl = whatsappLink(lang, product ? `${brand.site}${href(`/products/${product.slug}/`, lang)}` : pageUrl, product?.name[lang])

  return <>
    {brand.whatsapp && !inlineContactVisible && <a className="floating-whatsapp" href={whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label={whatsappLabel} title={whatsappLabel}>
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 11.5a9 9 0 0 1-13.1 8L3 21l1.5-4.9A9 9 0 1 1 21 11.5Z" />
        <path d="M8.1 6.9c-.5 0-1.2.7-1.2 1.8 0 2.7 4 6.7 6.8 6.7 1.1 0 1.8-.7 1.8-1.2 0-.3-1.7-1.3-2-1.3-.4 0-.7.8-1.1.8-.8 0-3.1-2.3-3.1-3.1 0-.4.8-.7.8-1.1 0-.3-1.1-2.6-2-2.6Z" />
      </svg>
    </a>}
    <button type="button" className="back-to-top" hidden={!visible}
    aria-label={label} title={label} onClick={backToTop}>
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21V3M5.5 9.5 12 3l6.5 6.5" />
    </svg>
  </button>
  </>
}
