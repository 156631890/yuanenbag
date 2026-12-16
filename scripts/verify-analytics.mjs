import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { analyticsMeasurementId } from './analytics-config.mjs'

const id = 'G-TEST123456'
let caseNumber = 0
async function fixture({ hostname = 'yuanenbag.com', measurementId = id, noindex = false, saved = null, blockedStorage = false } = {}) {
  const listeners = new Map()
  const scripts = [], cookies = [], storage = new Map(saved ? [['yuanen-measurement-choice-v2', saved]] : [])
  globalThis.window = {
    location: { hostname, origin: `https://${hostname}`, pathname: '/contact/', search: '?email=private@example.test#brief' },
    localStorage: {
      getItem: key => { if (blockedStorage) throw new Error('Storage blocked'); return storage.get(key) || null },
      setItem: (key, value) => { if (blockedStorage) throw new Error('Storage blocked'); storage.set(key, value) },
    },
  }
  globalThis.document = {
    addEventListener: (event, handler) => listeners.set(event, handler),
    title: 'Request an Insulated Packaging Quote | YUANEN',
    referrer: 'https://example.test/from?email=private@example.test#private',
    querySelector: selector => selector.includes('ga4-measurement-id') ? { content: measurementId } : noindex ? {} : null,
    createElement: () => ({}),
    head: { append: script => scripts.push(script) },
    get cookie() { return `_ga=123; _ga_TEST123456=456; _gcl_aw=789; unrelated=kept` },
    set cookie(value) { cookies.push(value) },
  }
  const analytics = await import(`../src/analytics.ts?case=${caseNumber++}`)
  return { analytics, scripts, cookies, storage, listeners, commands: () => (window.dataLayer || []).map(args => Array.from(args)) }
}
try {
  assert.equal(analyticsMeasurementId({ VERCEL_ENV: 'production', SITE_GA4_MEASUREMENT_ID: id }), id)
  assert.equal(analyticsMeasurementId({ VERCEL_ENV: 'production' }), 'G-7V3Z7X6D69')
  assert.equal(analyticsMeasurementId({ VERCEL_ENV: 'production', SITE_GA4_MEASUREMENT_ID: '' }), '')
  for (const env of [{}, { VERCEL_ENV: 'preview' }, { VERCEL_ENV: 'development' }, { VERCEL_ENV: 'production', SITE_BASE_PATH: '/yuanenbag/' }]) {
    assert.equal(analyticsMeasurementId({ SITE_GA4_MEASUREMENT_ID: id, ...env }), '')
  }
  assert.throws(() => analyticsMeasurementId({ SITE_GA4_MEASUREMENT_ID: '<script>' }))
  for (const options of [{}, { saved: 'denied' }, { measurementId: '' }, { measurementId: '<script>' }, { hostname: 'localhost', saved: 'granted' }, { hostname: 'preview.vercel.app', saved: 'granted' }, { noindex: true, saved: 'granted' }]) {
    const f = await fixture(options)
    f.analytics.startAnalytics()
    f.analytics.trackEnquiry('enquiry_draft_prepared')
    assert.equal(f.scripts.length, 0, `Analytics loaded before consent or outside production: ${JSON.stringify(options)}`)
    assert.equal(f.commands().length, 0)
  }
  const legacy = await fixture()
  legacy.storage.set('yuanen-analytics-choice', 'granted')
  legacy.analytics.startAnalytics()
  assert.equal(legacy.scripts.length, 0, 'Previous Analytics-only consent must not opt in to Ads.')
  const f = await fixture()
  f.analytics.setAnalyticsChoice('granted')
  assert.equal(f.scripts.length, 1)
  assert.equal(f.scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${id}`)
  assert.equal(f.scripts[0].referrerPolicy, 'origin')
  const config = f.commands().find(command => command[0] === 'config')[2]
  assert.equal(config.page_location, 'https://yuanenbag.com/contact/')
  assert.equal(config.page_referrer, 'https://example.test')
  assert.equal(config.send_page_view, false)
  assert.equal(config.allow_google_signals, false)
  f.analytics.startAnalytics()
  assert.equal(f.commands().filter(command => command[1] === 'page_view').length, 1)
  for (const action of ['enquiry_sent', 'enquiry_draft_prepared', 'enquiry_brief_download', 'enquiry_email_open']) {
    f.analytics.trackEnquiry(action, { name: 'Private Test', email: 'private@example.test', details: 'private project text' })
  }
  f.analytics.trackEnquiry('generate_lead')
  assert.equal(f.commands().filter(command => command[0] === 'event').length, 4)
  const conversions = f.commands().filter(command => command[1] === 'conversion')
  assert.deepEqual(conversions, [])
  assert(f.commands().some(command => command[0] === 'config' && command[1] === 'AW-18619355184'))
  assert(f.commands().some(command => command[0] === 'set' && command[1] === 'ads_data_redaction' && command[2] === true))
  const consent = f.commands().find(command => command[0] === 'consent')[2]
  for (const key of ['ad_storage', 'ad_user_data', 'ad_personalization']) assert.equal(consent[key], 'denied')
  const beforeClick = f.commands().length
  const click = href => f.listeners.get('click')({ target: { closest: () => ({ getAttribute: () => href }) } })
  click('https://example.test/?text=private')
  assert.equal(f.commands().length, beforeClick)
  click('https://wa.me/8618969717999?text=private')
  assert.deepEqual(f.commands().slice(-1), [
    ['event', 'enquiry_whatsapp_open', { send_to: id }],

  ])
  assert(!JSON.stringify(f.commands()).includes('private'))
  const eventCount = f.commands().filter(command => command[0] === 'event').length
  f.analytics.setAnalyticsChoice('denied')
  f.analytics.trackEnquiry('enquiry_draft_prepared')
  f.analytics.trackEnquiry('enquiry_sent')
  click('https://wa.me/8618969717999?text=private')
  assert.equal(f.commands().filter(command => command[0] === 'event').length, eventCount)
  assert.equal(window[`ga-disable-${id}`], true)
  assert.equal(f.cookies.length, 12)
  assert(f.cookies.every(cookie => !cookie.startsWith('unrelated=')))
  f.analytics.setAnalyticsChoice('granted')
  assert.equal(f.scripts.length, 1)
  assert.equal(window[`ga-disable-${id}`], false)
  const remembered = await fixture({ saved: 'granted' })
  remembered.analytics.startAnalytics()
  assert.equal(remembered.scripts.length, 1)
  // Old statistics consent must not silently enable ad storage or expose click IDs.
  window.location.search = '?utm_source=google&utm_medium=cpc&utm_campaign=au_nonwoven&gclid=Test_Click-123&email=private@example.test&utm_content=private@example.test#private'
  remembered.analytics.setAnalyticsChoice('granted')
  assert.equal(remembered.commands().filter(c => c[0] === 'consent').at(-1)[2].ad_storage, 'denied')
  assert(!JSON.stringify(remembered.commands()).includes('Test_Click-123'))
  const beforeUpgradeViews = remembered.commands().filter(c => c[1] === 'page_view').length
  remembered.analytics.setAnalyticsChoice('ads-granted')
  const adConsent = remembered.commands().filter(c => c[0] === 'consent').at(-1)[2]
  assert.equal(adConsent.ad_storage, 'granted')
  assert.equal(adConsent.ad_user_data, 'granted')
  assert.equal(adConsent.ad_personalization, 'denied')
  const adsLocation = remembered.commands().filter(c => c[0] === 'config' && c[1] === 'AW-18619355184').at(-1)[2].page_location
  assert.equal(adsLocation, 'https://yuanenbag.com/contact/?utm_source=google&utm_medium=cpc&utm_campaign=au_nonwoven&gclid=Test_Click-123')
  assert(!JSON.stringify(remembered.commands()).includes('private'))
  assert.equal(remembered.commands().filter(c => c[1] === 'page_view').length, beforeUpgradeViews)
  assert.equal(remembered.scripts.length, 1, 'Consent changes must not load another Google tag')
  remembered.analytics.setAnalyticsChoice('granted')
  const downgraded = remembered.commands().filter(c => c[0] === 'config').slice(-2)
  assert(downgraded.every(c => !c[2].page_location.includes('gclid')))
  assert.equal(remembered.commands().filter(c => c[0] === 'consent').at(-1)[2].ad_storage, 'denied')
  const savedAds = await fixture({ saved: 'ads-granted' })
  savedAds.analytics.startAnalytics()
  assert.equal(savedAds.commands().find(c => c[0] === 'consent')[2].ad_storage, 'granted')
  const ref='YE-01234567-abcd-4567-89ab-0123456789ab'
  const record=(mail,saved,reference=ref,ok=true)=>savedAds.analytics.trackReceipt({reference,mail,saved,ok})
  record('failed',false)
  record('accepted',true,'not-a-receipt')
  record('accepted',true,ref,false)
  assert.equal(savedAds.commands().filter(c=>c[1]==='conversion').length,0)
  record('failed',true)
  record('duplicate',true)
  record('accepted',true)
  assert.deepEqual(savedAds.commands().filter(c=>c[1]==='conversion'),[['event','conversion',{send_to:'AW-18619355184/OVe3COrf-cYdELCgs65F',transaction_id:ref}]])
  record('accepted',false,ref.slice(0,-1)+'c')
  savedAds.analytics.trackEnquiry('enquiry_whatsapp_open')
  assert.equal(savedAds.commands().filter(c=>c[1]==='conversion').length,3)
  assert.deepEqual(savedAds.commands().at(-1),['event','conversion',{send_to:'AW-18619355184/ViCmCIOAwccdELCgs65F',value:0,currency:'CNY'}])
  savedAds.analytics.setAnalyticsChoice('denied')
  const afterWithdrawal = savedAds.commands().filter(c => c[0] === 'event').length
  savedAds.analytics.trackEnquiry('enquiry_sent')
  assert.equal(savedAds.commands().filter(c => c[0] === 'event').length, afterWithdrawal)
  const blocked = await fixture({ blockedStorage: true })
  blocked.analytics.startAnalytics()
  assert.equal(blocked.scripts.length, 0)
  blocked.analytics.setAnalyticsChoice('granted')
  assert.equal(blocked.scripts.length, 1)
  assert(!(await readFile('src/App.tsx', 'utf8')).includes("trackEnquiry('enquiry_whatsapp_open')"), 'Document-level WhatsApp tracking must not be duplicated by React.')
  const enquiry = await readFile('src/Enquiry.tsx', 'utf8')
  assert(!enquiry.includes("trackEnquiry('generate_lead')"), 'A prepared draft must not be counted as a sent lead.')
  console.log('Analytics checks passed: production/consent gates, query redaction, action-only events, opt-out, cookie cleanup and unavailable storage.')
} finally {
  delete globalThis.window
  delete globalThis.document
}
await import('./verify-journey.mjs')
