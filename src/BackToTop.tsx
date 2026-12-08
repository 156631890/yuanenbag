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
    // Prefer the inline contact actions and keep floating buttons off the form.
    const visibleTargets = new Map<Element, boolean>()
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visibleTargets.set(entry.target, entry.isIntersecting)
      setInlineContactVisible([...visibleTargets.values()].some(Boolean))
    })
    const observe = () => {
      const targets = document.querySelectorAll('.product-quick-contact, .enquiry-form')
      for (const target of targets) if (!visibleTargets.has(target)) {
        visibleTargets.set(target, false)
        observer.observe(target)
      }
      return targets.length > 0
    }
    const mutations = new MutationObserver(() => { if (observe()) mutations.disconnect() })
    if (!observe()) mutations.observe(document.body, { childList: true, subtree: true })
    return () => { observer.disconnect(); mutations.disconnect() }
  }, [pageUrl, product?.slug])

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
