export type AnalyticsChoice = 'granted' | 'ads-granted' | 'denied'
type AnalyticsWindow = Window & {
  dataLayer?: IArguments[]
  gtag?: (...args: unknown[]) => void
}
// Existing 'granted' choices permit statistics only. Ads cookies require a separate opt-in.
const storageKey = 'yuanen-measurement-choice-v2'
const adsId = 'AW-18619355184'
const enquiryConversion = `${adsId}/OVe3COrf-cYdELCgs65F`
const whatsappConversion = `${adsId}/ViCmCIOAwccdELCgs65F`
let choice: AnalyticsChoice | null = null
let activeId = ''
let initialized = false

export function analyticsId() {
  if (typeof window === 'undefined' || window.location.hostname !== 'yuanenbag.com') return ''
  const id = document.querySelector<HTMLMetaElement>('meta[name="ga4-measurement-id"]')?.content || ''
  return /^G-[A-Z0-9]{6,20}$/.test(id) && !document.querySelector('meta[name="robots"][content*="noindex"]') ? id : ''
}
export function analyticsChoice(): AnalyticsChoice | null {
  try {
    const saved = window.localStorage.getItem(storageKey)
    choice = saved === 'granted' || saved === 'ads-granted' || saved === 'denied' ? saved : null
  } catch { /* A denied storage permission must not interrupt the enquiry form. */ }
  return choice
}
function consentSettings() {
  const ads = choice === 'ads-granted' ? 'granted' : 'denied'
  return { analytics_storage: choice && choice !== 'denied' ? 'granted' : 'denied', ad_storage: ads, ad_user_data: ads, ad_personalization: 'denied' }
}
function clearMeasurementCookies(id: string, analytics: boolean) {
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0].trim()
    if ((analytics && (name === '_ga' || name === `_ga_${id.slice(2)}`)) || /^_gcl_/.test(name)) {
      for (const domain of ['', '; Domain=yuanenbag.com', '; Domain=.yuanenbag.com']) {
        document.cookie = `${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax; Secure`
      }
    }
  }
}
export function setAnalyticsChoice(value: AnalyticsChoice) {
  choice = value
  try { window.localStorage.setItem(storageKey, value) } catch { /* Keep this choice for the current page. */ }
  // Capture consent on the landing page before a buyer navigates to the form.
  try {
    if (value !== 'ads-granted') window.sessionStorage.removeItem('ye-channel')
    ;(window as Window & {yeSource?:()=>string}).yeSource?.()
  } catch { /* Restricted browser storage must not block checkout. */ }
  const id = analyticsId()
  if (!id) return
  const win = window as AnalyticsWindow
  Object.assign(win, { [`ga-disable-${id}`]: value === 'denied' })
  if (value !== 'ads-granted') clearMeasurementCookies(id, value === 'denied')
  if (value === 'denied') {
    activeId = ''
    win.gtag?.('consent', 'update', consentSettings())
    win.gtag?.('set', 'page_location', safePageLocation())
  } else if (activeId) {
    win.gtag?.('consent', 'update', consentSettings())
    win.gtag?.('set', 'page_location', safePageLocation())
    // Update both destinations so an earlier consent choice cannot leave a stale URL.
    for (const target of [id, adsId]) win.gtag?.('config', target, { page_location: safePageLocation(), send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })
  } else startAnalytics()
}
// Never forward enquiry query values, fragments, free-text UTMs or arbitrary URLs.
function safePageLocation() {
  const page = new URL(`${window.location.origin}${window.location.pathname}`)
  const query = new URLSearchParams(window.location.search)
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id']) {
    const value = query.get(key)
    if (value && /^[a-zA-Z0-9_-]{1,100}$/.test(value)) page.searchParams.set(key, value)
  }
  if (choice === 'ads-granted') for (const key of ['gclid', 'gbraid', 'wbraid']) {
    const value = query.get(key)
    if (value && /^[a-zA-Z0-9_-]{1,256}$/.test(value)) page.searchParams.set(key, value)
  }
  return page.href
}
export function startAnalytics() {
  const id = analyticsId()
  const permission = analyticsChoice()
  if (!id || !permission || permission === 'denied' || activeId) return
  const win = window as AnalyticsWindow
  activeId = id
  Object.assign(win, { [`ga-disable-${id}`]: false })
  win.dataLayer ||= []
  win.gtag ||= function (..._args: unknown[]) { win.dataLayer!.push(arguments) }
  const page = {
    page_location: safePageLocation(),
    page_title: document.title,
    page_referrer: safeReferrer(),
  }
  if (!initialized) {
    initialized = true
    document.addEventListener('click', trackContactClick, true)
    win.gtag('consent', 'default', consentSettings())
    win.gtag('set', 'ads_data_redaction', true)
    win.gtag('set', page)
    win.gtag('js', new Date())
    win.gtag('config', id, { ...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, cookie_domain: 'yuanenbag.com' })
    win.gtag('config', adsId, { ...page, send_page_view: false, allow_ad_personalization_signals: false })
    const script = document.createElement('script')
    script.async = true
    script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`
    script.referrerPolicy = 'origin'
    document.head.append(script)
  } else {
    win.gtag('consent', 'update', consentSettings())
    for (const target of [id, adsId]) win.gtag('config', target, { ...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false })
  }
  win.gtag('event', 'page_view', { ...page, send_to: id })
}
function safeReferrer() {
  try { return document.referrer ? new URL(document.referrer).origin : '' } catch { return '' }
}
const enquiryEvents = ['enquiry_sent', 'enquiry_draft_prepared', 'enquiry_brief_download', 'enquiry_email_open',
  'product_quote_click', 'enquiry_form_start', 'enquiry_whatsapp_open'] as const

const received = new Set<string>()
export function trackReceipt(result: {ok?:boolean; reference?:unknown; saved?:boolean; mail?:string}) {
  const ref=result.reference
  if (result.ok !== true || typeof ref !== 'string' || !/^YE-[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(ref)) return
  if (result.saved !== true && result.mail !== 'accepted') return
  if (received.has(ref)) return
  received.add(ref)
  trackEnquiry('enquiry_sent', ref)
}

export function trackEnquiry(event: typeof enquiryEvents[number], receipt?: string) {
  if (!activeId || !choice || choice === 'denied') return
  if (!enquiryEvents.includes(event)) return
  // Only the action is recorded. No form values, mailto link or generated brief.
  const win = window as AnalyticsWindow
  if(event==='enquiry_sent' && (!receipt || !received.has(receipt)))return
  win.gtag?.('event', event, { send_to: activeId })
  if(choice!=='ads-granted') return
  // Use the opaque receipt to deduplicate retries across page loads.
  // No contact details, project text, invented revenue or click-only actions.
  if (event === 'enquiry_sent') win.gtag?.('event', 'conversion', { send_to: enquiryConversion, transaction_id: receipt })
  if (event === 'enquiry_whatsapp_open') win.gtag?.('event', 'conversion', { send_to: whatsappConversion, value: 0, currency: 'CNY' })
}

function trackContactClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.('a[href]')
  if (!link) return
  try {
    const url = new URL(link.getAttribute('href') || '', window.location.origin)
    if(url.origin===window.location.origin && url.pathname.endsWith('/contact/') && url.searchParams.has('bag') && document.querySelector('.product-page'))trackEnquiry('product_quote_click')
    if (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) {
      trackEnquiry('enquiry_whatsapp_open')
    }
  } catch { /* Ignore malformed links without interfering with navigation. */ }
}
