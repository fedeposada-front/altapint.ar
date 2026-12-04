import assert from 'node:assert/strict'
import { adminIdentity } from '../server/commerce/access.js'

const issuer = 'https://fixture.cloudflareaccess.com'
const env = {
  ACCESS_ISSUER: issuer,
  ACCESS_AUD: 'altapint-preview-fixture',
  ACCESS_ADMIN_EMAILS: 'admin@example.invalid'
}
const algorithm = { name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048,
  publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }
const keys = await crypto.subtle.generateKey(algorithm, true, ['sign', 'verify'])
const publicKey = await crypto.subtle.exportKey('jwk', keys.publicKey)
const kid = 'fixture-public-key'
globalThis.fetch = async url => {
  assert.equal(url, issuer + '/cdn-cgi/access/certs')
  return Response.json({ keys: [{ ...publicKey, kid, alg: 'RS256', use: 'sig' }] })
}
const now = Math.floor(Date.now() / 1000)
const claims = {
  iss: issuer, aud: [env.ACCESS_AUD], type: 'app', email: 'admin@example.invalid',
  iat: now - 30, nbf: now - 30, exp: now + 180, sub: 'fixture-actor'
}
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url')

async function sign(overrides = {}, header = {}) {
  const message = encode({ alg: 'RS256', kid, ...header }) + '.' + encode({ ...claims, ...overrides })
  const signature = await crypto.subtle.sign(algorithm.name, keys.privateKey, Buffer.from(message))
  return message + '.' + Buffer.from(signature).toString('base64url')
}
function request(token) {
  return new Request('https://preview.example.invalid/api/admin/catalog', {
    headers: token ? { 'cf-access-jwt-assertion': token } : {}
  })
}
const signed = await sign()
assert.deepEqual(await adminIdentity(request(signed), env), { subject: 'fixture-actor' })
assert.equal(await adminIdentity(request(), env), null)
assert.equal(await adminIdentity(request(signed), { ...env, ACCESS_AUD: 'production-fixture' }), null)
for (const overrides of [
  { exp: now - 1 }, { nbf: now + 90 }, { iat: now + 90 }, { type: 'org' },
  { email: 'otro@example.invalid' }, { iss: 'https://other.cloudflareaccess.com' }
]) {
  assert.equal(await adminIdentity(request(await sign(overrides)), env), null)
}
assert.equal(await adminIdentity(request(await sign({}, { kid: 'other-key' })), env), null)
const [header, payload, signature] = signed.split('.')
const wrongSignature = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1)
assert.equal(await adminIdentity(request([header, payload, wrongSignature].join('.')), env), null)
console.log('Access local: JWT válido aceptado, token ausente, firma alterada y claims ajenos rechazados.')
