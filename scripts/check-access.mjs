import assert from 'node:assert/strict'
import { onRequest as adminOrders } from '../functions/api/admin/orders.js'
import { onRequest as adminMedia } from '../functions/api/admin/catalog/media.js'
import { onRequest as adminContent } from '../functions/api/admin/catalog/content.js'
import { sandboxOrigin } from '../server/commerce/mercadopago.js'
import { hash } from '../server/commerce/orders.js'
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
const testToken = 'APP_USR-fixture'
let identityCalls = 0
let jwksStatus = 200
let failTransport = false
let jwks = { keys: [{ ...publicKey, kid, alg: 'RS256', use: 'sig' }] }
globalThis.fetch = async (url, options) => {
  if (url === 'https://api.mercadopago.com/users/me') {
    assert.equal(options.method ?? 'GET', 'GET')
    assert.equal(options.headers.Authorization, 'Bearer ' + testToken)
    identityCalls++
    return Response.json({ id: 123, site_id: 'MLA' })
  }
  assert.equal(url, issuer + '/cdn-cgi/access/certs')
  assert.equal(options.redirect, 'manual')
  assert.ok(options.signal instanceof AbortSignal)
  if (failTransport) throw new TypeError('fixture transport failure')
  return jwksStatus === 200 ? Response.json(jwks) : Response.redirect('https://redirect.invalid', jwksStatus)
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
const validJwks = jwks
jwks = { keys: null }
assert.equal(await adminIdentity(request(signed), env), null)
jwks = validJwks
jwksStatus = 302
assert.equal(await adminIdentity(request(signed), env), null)
jwksStatus = 200
failTransport = true
assert.equal(await adminIdentity(request(signed), env), null)
failTransport = false
const diagnosticsEnv = { ...env, COMMERCE_ORIGIN: sandboxOrigin, COMMERCE_DB: {},
  COMMERCE_CATALOG_ENABLED: '1', COMMERCE_OPERATIONS_ENABLED: '1', COMMERCE_CHECKOUT_ENABLED: '0',
  MP_ACCESS_TOKEN: testToken, MP_TEST_ACCESS_TOKEN_SHA256: await hash(testToken), MP_SELLER_ID: '123'
}
const diagnostic = (token, configuration = diagnosticsEnv, query = '') => adminOrders({
  env: configuration,
  request: new Request(sandboxOrigin + '/api/admin/orders?verify_payment=1' + query, {
    headers: token ? { 'cf-access-jwt-assertion': token } : {}
  })
})
assert.deepEqual(await (await diagnostic()).json(), { error:'forbidden' })
assert.deepEqual(await (await diagnostic(undefined, diagnosticsEnv, '&access_diag=1')).json(), { error:'forbidden' })
assert.equal((await diagnostic(signed, { ...diagnosticsEnv, MP_ACCESS_TOKEN: 'APP_USR-other' })).status, 503)
assert.equal(identityCalls, 0)
assert.deepEqual(await (await diagnostic(signed, {
  ...diagnosticsEnv, COMMERCE_CATALOG_ENABLED: '0', COMMERCE_DB: undefined
})).json(), {
  catalog_enabled: false, origin_matches: true, database_bound: false,
  operations_enabled: true, webhook_enabled: false, checkout_enabled: false,
  reconcile_enabled: false, schema: null, credentials_verified: true
})
assert.equal(identityCalls, 1)
// Content endpoint: same gate as the catalog panel (identity, origin for writes, strict body).
const contentCall = (method, token, headers = {}, body) => adminContent({ env: { ...diagnosticsEnv, COMMERCE_DB: {} }, request: new Request(sandboxOrigin + '/api/admin/catalog/content', {
  method, headers: { ...(token ? { 'cf-access-jwt-assertion': token } : {}), 'content-type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined }) })
assert.equal((await contentCall('GET')).status, 403)
assert.equal((await contentCall('PUT', signed, { origin: sandboxOrigin }, {})).status, 400)
assert.equal((await contentCall('PUT', signed, { origin: 'https://other.invalid' }, {})).status, 403)
assert.equal((await contentCall('PUT', undefined, { origin: sandboxOrigin }, {})).status, 403)
assert.equal((await contentCall('POST', signed, { origin: sandboxOrigin }, {})).status, 400)
assert.equal((await contentCall('POST', signed, { origin: 'https://other.invalid' }, {})).status, 403)
assert.equal((await contentCall('POST', undefined, { origin: sandboxOrigin }, {})).status, 403)
assert.equal((await contentCall('DELETE', signed, { origin: sandboxOrigin })).status, 405)
const mediaCall = (method, token, headers = {}, query = '', configuration = { MEDIA: {} }) => adminMedia({ env: { ...diagnosticsEnv, COMMERCE_DB: {}, ...configuration }, request: new Request(sandboxOrigin + '/api/admin/catalog/media' + query, {
  method, headers: { ...(token ? { 'cf-access-jwt-assertion': token } : {}), ...headers } }) })
assert.equal((await mediaCall('GET')).status, 403)
assert.equal((await mediaCall('POST', undefined, { origin: sandboxOrigin }, '?sku=x&kind=image')).status, 403)
assert.equal((await mediaCall('POST', signed, { origin: 'https://other.invalid' }, '?sku=x&kind=image')).status, 403)
assert.equal((await mediaCall('POST', signed, { origin: sandboxOrigin }, '?sku=x&kind=audio')).status, 400)
assert.equal((await mediaCall('DELETE', signed, { origin: sandboxOrigin }, '?id=nope')).status, 400)
assert.equal((await mediaCall('PUT', signed, { origin: sandboxOrigin })).status, 405)
assert.equal((await mediaCall('GET', signed, {}, '', { MEDIA: undefined })).status, 503)
console.log('Access local: JWT válido aceptado, token ausente, firma alterada y claims ajenos rechazados.')
