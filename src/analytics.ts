export type AnalyticsChoice = 'granted' | 'denied'
type AnalyticsWindow = Window & {
  dataLayer?: IArguments[]
  gtag?: (...args: unknown[]) => void
}
// A new choice is required because measurement now includes Google Ads.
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
    choice = saved === 'granted' || saved === 'denied' ? saved : null
  } catch { /* A denied storage permission must not interrupt the enquiry form. */ }
  return choice
}
export function setAnalyticsChoice(value: AnalyticsChoice) {
  choice = value
  try { window.localStorage.setItem(storageKey, value) } catch { /* Keep this choice for the current page. */ }
  const id = analyticsId()
  if (!id) return
  const win = window as AnalyticsWindow
  Object.assign(win, { [`ga-disable-${id}`]: value !== 'granted' })
  if (value === 'granted') startAnalytics()
  else {
    activeId = ''
    win.gtag?.('consent', 'update', { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
    for (const cookie of document.cookie.split(';')) {
      const name = cookie.split('=')[0].trim()
      if (name === '_ga' || name === `_ga_${id.slice(2)}`) {
        for (const domain of ['', '; Domain=yuanenbag.com', '; Domain=.yuanenbag.com']) {
          document.cookie = `${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax; Secure`
        }
      }
    }
  }
}
export function startAnalytics() {
  const id = analyticsId()
  if (!id || analyticsChoice() !== 'granted' || activeId) return
  const win = window as AnalyticsWindow
  activeId = id
  Object.assign(win, { [`ga-disable-${id}`]: false })
  win.dataLayer ||= []
  win.gtag ||= function (..._args: unknown[]) { win.dataLayer!.push(arguments) }
  const page = {
    page_location: `${window.location.origin}${window.location.pathname}`,
    page_title: document.title,
    page_referrer: safeReferrer(),
  }
  if (!initialized) {
    initialized = true
    document.addEventListener('click', trackWhatsAppClick, true)
    win.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' })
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
  } else win.gtag('consent', 'update', { analytics_storage: 'granted' })
  win.gtag('event', 'page_view', { ...page, send_to: id })
}
function safeReferrer() {
  try { return document.referrer ? new URL(document.referrer).origin : '' } catch { return '' }
}
const enquiryEvents = ['enquiry_sent', 'enquiry_draft_prepared', 'enquiry_brief_download', 'enquiry_email_open',
  'product_quote_click', 'enquiry_form_start', 'enquiry_whatsapp_open'] as const

export function trackEnquiry(event: typeof enquiryEvents[number]) {
  if (!activeId || choice !== 'granted') return
  if (!enquiryEvents.includes(event)) return
  // Only the action is recorded. No form values, mailto link or generated brief.
  const win = window as AnalyticsWindow
  win.gtag?.('event', event, { send_to: activeId })
  // The mail service must accept the enquiry before it counts as an Ads lead.
  // No contact details, project text, invented revenue or click-only actions.
  if (event === 'enquiry_sent') win.gtag?.('event', 'conversion', { send_to: enquiryConversion })
  if (event === 'enquiry_whatsapp_open') win.gtag?.('event', 'conversion', { send_to: whatsappConversion, value: 0, currency: 'CNY' })
}

function trackWhatsAppClick(event: MouseEvent) {
  const link = (event.target as Element | null)?.closest?.('a[href]')
  if (!link) return
  try {
    const url = new URL(link.getAttribute('href') || '', window.location.origin)
    if (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) {
      trackEnquiry('enquiry_whatsapp_open')
    }
  } catch { /* Ignore malformed links without interfering with navigation. */ }
}
