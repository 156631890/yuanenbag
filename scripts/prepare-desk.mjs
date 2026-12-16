import { generateKeyPairSync } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const { privateKey, publicKey } = generateKeyPairSync('ed25519')
writeFileSync('server/desk-private.mjs','export default '+JSON.stringify(privateKey.export({format:'pem',type:'pkcs8'}))+'\n',{mode:0o600})
writeFileSync('public/ye-inbox-verification.txt',publicKey.export({format:'der',type:'spki'}).subarray(-32).toString('base64'))
