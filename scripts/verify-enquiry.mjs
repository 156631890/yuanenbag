import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { createEnquiryHandler } from '../server/enquiry.mjs'

const env = { SMTP_HOST: 'smtp.example.test', SMTP_PORT: '465', SMTP_USER: 'info@example.test', SMTP_PASS: 'test-only', ENQUIRY_TO: 'info@example.test' }
const valid = { name: 'Enquiry flow test', email: 'buyer@example.test', company: 'TEST ONLY', bag: 'water-fill-ice-packs', quantity: '3000', dimensions: '15 × 20 cm', destination: 'United Kingdom', details: 'TEST ONLY — checking enquiry submission.', consent: true, lang: 'en' }
const headers = { origin: 'https://yuanenbag.com', 'content-type': 'application/json' }
let sent = [], options
const mockTransport = config => {
  options = config
  return { sendMail: async message => { sent.push(message); return { accepted: ['info@example.test'], rejected: [] } }, close() {} }
}
async function request(handler, body = valid, overrides = {}) {
  const req = { method: 'POST', headers: { ...headers }, body, socket: { remoteAddress: '127.0.0.1' }, ...overrides }
  const response = { headers: {}, setHeader(key, value) { this.headers[key] = value }, end(data) { this.data = JSON.parse(data) } }
  await handler(req, response)
  return response
}

const handler = createEnquiryHandler({ env, createTransport: mockTransport })
assert.equal((await request(handler, valid, { method: 'GET' })).statusCode, 405)
assert.equal((await request(handler, valid, { headers: { ...headers, origin: 'https://unrelated.example' } })).statusCode, 403)
assert.equal((await request(handler, valid, { headers: { origin: headers.origin, 'content-type': 'text/plain' } })).statusCode, 415)
assert.equal((await request(handler, '{')).statusCode, 400)
assert.equal((await request(handler, 'x'.repeat(24001))).statusCode, 413)
for (const change of [{ name: '' }, { email: 'buyer@example.test\r\nBcc: stranger@example.test' }, { consent: false }, { quantity: '3.5' }, { quantity: '100000001' }, { quantity: [] }, { details: 'short' }, { details: 'x'.repeat(3001) }, { website: 'bot.test' }, { lang: 'fr' }, { bag: '../file' }]) {
  assert.equal((await request(handler, { ...valid, ...change })).statusCode, 400, JSON.stringify(Object.keys(change)))
}
assert.equal(sent.length, 0)
const unitHandler = createEnquiryHandler({ env, createTransport: mockTransport })
const foil = { ...valid, bag: 'gusseted-self-seal-foil-bags', quantityUnit: 'pieces', dimensions: 'Lid 18 cm, base 16 cm' }
assert.equal((await request(unitHandler, { ...foil, quantityUnit: 'arbitrary' })).statusCode, 400)
assert.equal((await request(unitHandler, foil)).statusCode, 200)
assert(sent[0].text.includes('bag: gusseted-self-seal-foil-bags'))
assert(sent[0].text.includes('quantityUnit: pieces'))
assert(sent[0].text.includes('dimensions: Lid 18 cm, base 16 cm'))
const buyingHandler = createEnquiryHandler({ env, createTransport: mockTransport })
assert.equal((await request(buyingHandler, { ...valid, bag: 'self-seal-non-woven-delivery-bags', orderMethod: '1', stockSize: '30×20×30 cm', bagColour: 'Blue', postalCode: '2000' })).statusCode, 200)
assert(sent.at(-1).text.includes('orderMethod: Stock size + digital colour print'))
assert(sent.at(-1).text.includes('stockSize: 30×20×30 cm'))
assert(sent.at(-1).text.includes('postalCode: 2000'))
assert.equal((await request(buyingHandler, { ...valid, orderMethod: '8' })).statusCode, 400)
assert.equal((await request(buyingHandler, { ...valid, postalCode: 'x'.repeat(21) })).statusCode, 400)
sent = []
assert.equal((await request(createEnquiryHandler({ env: {}, createTransport: mockTransport }))).statusCode, 503)
const success = await request(handler, { ...valid, to: 'attacker@example.test', from: 'fake@example.test' })
assert.equal(success.statusCode, 200)
assert.match(success.data.reference, /^YE-/)
assert.equal(sent.length, 1)
assert.equal(sent[0].to, env.ENQUIRY_TO)
assert.equal(sent[0].from.address, env.SMTP_USER)
assert.equal(sent[0].from.name, 'YUANEN')
assert.equal(sent[0].replyTo.address, valid.email)
assert.equal(options.secure, true)
assert.equal(options.requireTLS, true)
assert.equal(options.disableFileAccess, true)
assert.equal(options.disableUrlAccess, true)
assert.equal((await request(handler)).data.reference, success.data.reference)
assert.equal(sent.length, 1, 'Identical retry must reuse the result in the same instance')
for (const lang of ['zh', 'es']) assert.equal((await request(handler, { ...valid, lang })).statusCode, 200)
const noLogging = console.error
try {
  const logs = []; console.error = (...args) => logs.push(args)
  for (const reject of [false, true]) {
    const failing = createEnquiryHandler({ env, createTransport: () => ({ sendMail: async () => {
      if (reject) return { accepted: [], rejected: ['info@example.test'] }
      throw new Error('PRIVATE SMTP DETAIL')
    }, close() {} }) })
    const response = await request(failing)
    assert.equal(response.statusCode, 502)
    assert(!JSON.stringify(response).includes('PRIVATE'))
  }
  assert(!JSON.stringify(logs).includes('PRIVATE'))
  assert(!JSON.stringify(logs).includes(valid.email))
} finally { console.error = noLogging }
let release
const concurrent = createEnquiryHandler({ env, createTransport: () => ({ sendMail: () => new Promise(resolve => { release = () => resolve({ accepted: [env.ENQUIRY_TO] }) }), close() {} }) })
const first = request(concurrent)
assert.equal((await request(concurrent)).statusCode, 409)
release(); assert.equal((await first).statusCode, 200)
const limited = createEnquiryHandler({ env, createTransport: mockTransport })
for (let n = 0; n < 5; n++) assert.equal((await request(limited, { ...valid, details: valid.details + n })).statusCode, 200)
assert.equal((await request(limited, { ...valid, details: valid.details + 'next' })).statusCode, 429)

const estimateHandler=createEnquiryHandler({ env, createTransport: mockTransport })
assert.equal((await request(estimateHandler,{...valid,quantity:''})).statusCode,200)
assert(sent.at(-1).text.includes('quantity: To confirm'))
assert.equal((await request(estimateHandler,{...valid,quantity:undefined})).statusCode,400)

// Exercise the actual Node stream boundary used without Vercel's body parser.
const http = createServer(createEnquiryHandler({ env, createTransport: mockTransport }))
http.listen(0, '127.0.0.1'); await once(http, 'listening')
try {
  const response = await fetch(`http://127.0.0.1:${http.address().port}`, { method: 'POST', headers, body: JSON.stringify(valid) })
  assert.equal(response.status, 200)
  assert.equal((await response.json()).ok, true)
} finally { http.close(); http.closeAllConnections() }
console.log('Enquiry checks passed: validation, origin, payload size, fixed recipient, TLS, missing config, SMTP acceptance/rejection, privacy, repeat submits, throttling and HTTP body parsing. No real email sent.')

if (process.argv.includes('--serve')) {
  const { createServer: createVite } = await import('vite')
  const vite = await createVite({ server: { middlewareMode: true }, appType: 'spa' })
  const browserHandler = createEnquiryHandler({ env, createTransport: () => ({
    sendMail: async message => {
      if (message.text.includes('TEST SMTP REJECT')) throw new Error('simulated_failure')
      return { accepted: [env.ENQUIRY_TO], rejected: [] }
    }, close() {},
  }) })
  createServer((req, res) => {
    if (req.url === '/api/enquiry') return browserHandler(req, res)
    vite.middlewares(req, res)
  }).listen(4175, '127.0.0.1', () => console.log('MOCK SMTP preview: http://127.0.0.1:4175/contact/ — no real emails. Use TEST SMTP REJECT in project details for failure.'))
}

const {default:sharp}=await import('sharp')
for(const format of ['jpeg','png','webp']){
  const img=await sharp({create:{width:100,height:80,channels:3,background:'white'}}).toFormat(format).toBuffer()
  const direct=createEnquiryHandler({env,createTransport:mockTransport})
  const withPhoto=await request(direct,{...valid,source:'google',image:img.toString('base64')})
  assert.equal(withPhoto.data.mail,'accepted')
  assert.equal(sent.at(-1).attachments.length,1)
  assert.deepEqual(sent.at(-1).attachments[0].content,img)
  assert.equal(sent.at(-1).attachments[0].contentType,'image/'+format)
  assert(sent.at(-1).text.includes('source: google'))
  assert(!sent.at(-1).text.includes('inbox'))
  assert.equal((await request(direct,{...valid,image:'YWJj'})).statusCode,422)
}
console.log('Mail-only delivery and JPG, PNG, WebP attachment checks passed.')

// Exercise the real mail formatter with an isolated mock transport, including untrusted text.
const photoHandler=createEnquiryHandler({env,createTransport:mockTransport})
const exampleBag='self-seal-non-woven-delivery-bags'
for (const [catalogRef,photoPath] of [['00915','colour-room/00915.webp'],['fold-over','projects/p256.webp'],['one-or-two','products/standardized/studio13/delivery.webp'],['https://invalid.test/a','products/standardized/studio13/delivery.webp']]){
  const response=await request(photoHandler,{...valid,bag:exampleBag,catalogRef,details:'<b>Keep this text</b> '+catalogRef})
  assert.equal(response.data.mail,'accepted')
  const message=sent.at(-1)
  assert(message.html.includes('https://yuanenbag.com/images/'+photoPath))
  assert(!message.html.includes('<b>Keep this text'))
  assert(message.html.includes('&lt;b&gt;Keep this text'))
  assert(!message.html.includes('src="https://invalid.test'))
  assert(message.text.includes('https://yuanenbag.com/products/'+exampleBag+'/'))
}
console.log('Catalogue references, project matching and email escaping passed.')
