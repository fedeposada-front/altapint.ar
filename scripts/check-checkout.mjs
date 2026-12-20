import assert from 'node:assert/strict'
import { createHmac } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { readFile, readdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const load = name => import(pathToFileURL(resolve(name)))
const { onRequest: checkout } = await load('functions/api/checkout/index.js')
const { onRequest: quote } = await load('functions/api/cart/quote.js')
const { onRequest: webhook } = await load('functions/api/payments/webhook.js')
const { signedOrderId } = await load('server/commerce/webhook.js')
const { sandboxOrigin, liveOrigin, hasProviderCredentials } = await load('server/commerce/mercadopago.js')
const { hash, quoteCart } = await load('server/commerce/orders.js')
const { onRequest: adminOrders } = await load('functions/api/admin/orders.js')
const { recoverCheckout, reconcileOrder, schemaStatus } = await load('server/commerce/operations.js')
const { validateCatalogEdit, editCatalog, listCatalog } = await load('server/commerce/catalog.js')
const { onRequest: mediaFile } = await load('functions/media/[[path]].js')
const { serveMedia, mediaMatches, uploadMedia, moveMedia, removeMedia, listMedia, mediaBySku } = await load('server/commerce/media.js')
const { validateContentEdit, validateContentCreate, saveContent, listContent, createContent } = await load('server/commerce/content.js')
const sql = new DatabaseSync(':memory:')
for (const migration of (await readdir('migrations')).sort()) sql.exec(await readFile('migrations/' + migration,'utf8'))
const db = {
  prepare(query) {
    const statement = sql.prepare(query)
    const bind = (...args) => ({
      first: async () => statement.get(...args) ?? null,
      all: async () => ({ success: true, results: statement.all(...args) }),
      run: async () => ({ success: true, meta: statement.run(...args) })
    })
    return { ...bind(), bind }
  },
  async batch(statements) {
    sql.exec('BEGIN')
    try {
      const results = []
      for (const statement of statements) results.push(await statement.run())
      sql.exec('COMMIT')
      return results
    } catch (error) {
      sql.exec('ROLLBACK')
      throw error
    }
  }
}
assert.deepEqual(await schemaStatus(db), { checkout_0005: true, confirmation_email_0006: true, catalog_content_0007: true, catalog_media_0008: true })
assert.equal(await schemaStatus({}), null)
const origin = sandboxOrigin
const testToken = 'APP_USR-fixture'
const sku = 'acuario-cian-lima'
const getLocal = id => sql.prepare('SELECT * FROM commerce_orders WHERE id=?').get(id)
const stock = () => sql.prepare('SELECT stock_on_hand,stock_reserved FROM catalog_skus WHERE sku=?').get(sku)
const orderCount = () => sql.prepare('SELECT COUNT(*) AS n FROM commerce_orders').get().n
const env = {
  COMMERCE_ORIGIN: origin, COMMERCE_DB: db, COMMERCE_CATALOG_ENABLED: '1',
  COMMERCE_CHECKOUT_ENABLED: '1', COMMERCE_OPERATIONS_ENABLED: '1', COMMERCE_WEBHOOK_ENABLED: '1',
  COMMERCE_RECONCILE_ENABLED: '1', COMMERCE_CHECKOUT_RATE_SECRET: 'fixture-rate-secret'.repeat(3),
  MP_ACCESS_TOKEN: testToken, MP_TEST_ACCESS_TOKEN_SHA256: await hash(testToken), MP_SELLER_ID: '123', MP_WEBHOOK_SECRET: 'fixture-webhook',
  COMMERCE_FULFILLMENT_OPTIONS: JSON.stringify([
    { id: 'fixture-pickup', method: 'pickup', label: 'Retiro de prueba', fee_minor: 0, instructions: 'Fixture aislado' },
    { id: 'fixture-delivery', method: 'delivery', label: 'Envío de prueba', fee_minor: 100, instructions: 'Fixture aislado', areas: ['Zona de prueba'] }
  ])
}
function req(route, method = 'GET', { body, token, headers = {} } = {}) {
  return new Request(origin + route, {
    method, headers: { Origin: origin, 'CF-Connecting-IP': '192.0.2.1',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: 'Bearer ' + token } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined
  })
}
const doCheckout = (method, fields, current = env) => checkout({ request: req('/api/checkout', method, fields), env: current })
const items = [{ sku, quantity: 1 }]
const payload = (a, b, options = {}) => ({ items, option: 'fixture-pickup', email: 'fixture@example.invalid',
  expected_shipping_minor: 0, expected_subtotal_minor: 4269000, idempotency_key: a.repeat(64),
  tracking_token: b.repeat(64), ...options })
const quoteRequest = current => quote({ request: req('/api/cart/quote', 'POST', { body: { items } }), env:current })
const provider = new Map()
let postCount = 0
let identityCount = 0
let redirectIdentity = false
let seller = { id: 123, site_id: 'MLA' }
let loseResponse = false
let badMatch = false
const emails = []
let emailFails = false
globalThis.fetch = async (url, options) => {
  if (new URL(url).origin === 'https://api.resend.com') {
    if (emailFails) return new Response(null,{status:500})
    emails.push({ headers:options.headers, body:JSON.parse(options.body) })
    return Response.json({ id:'email-fixture' })
  }
  assert.equal(new URL(url).origin,'https://api.mercadopago.com')
  if (url.endsWith('/users/me')) {
    identityCount++
    assert.equal(options.method ?? 'GET','GET')
    assert.equal(options.redirect,'manual')
    if (redirectIdentity) return Response.redirect('https://redirect.invalid', 302)
    return seller ? Response.json(seller) : new Response(null,{status:401})
  }
  if (options.method === 'POST') {
    assert.ok(identityCount > postCount)
    assert.equal(options.headers.Authorization,'Bearer ' + testToken)
    postCount++
    const data = JSON.parse(options.body)
    assert.equal(data.currency,'ARS')
    assert.equal(data.expiration_time,undefined)
    assert.equal(data.config.default_payment_due_date,'P3D')
    assert.equal(data.payer.email,'fixture@example.invalid')
    assert.equal(data.config.online.success_url, origin + '/pedido')
    assert.equal(options.headers['X-Idempotency-Key'],data.external_reference)
    const id = 'ORDFIXTURE' + postCount
    const remote = {
      id, user_id:'123', currency:'ARS', country_code:'ARG', type:'online', processing_mode:'manual',
      external_reference:data.external_reference, total_amount:data.total_amount, total_paid_amount:'0.00',
      checkout_url:'https://www.mercadopago.com.ar/checkout/' + id, status:'created'
    }
    provider.set(id,remote)
    if (loseResponse) throw new Error('fixture timeout')
    return Response.json(remote)
  }
  const order = provider.get(url.split('/').at(-1))
  return order ? Response.json(badMatch ? { ...order, user_id:'999' } : order) : new Response(null,{status:404})
}
function signedNotification(ids, {
  signedId = ids[0],
  secret = env.MP_WEBHOOK_SECRET,
  ts = String(Math.floor(Date.now()/1000)),
  signedTimestamp = ts,
  requestId = 'fixture',
  signedRequestId = requestId
} = {}) {
  const url = new URL('/api/payments/webhook', origin)
  for (const id of ids) url.searchParams.append('data.id', id)
  const manifest = 'id:' + signedId + ';request-id:' + signedRequestId + ';ts:' + signedTimestamp + ';'
  const signature = createHmac('sha256', secret).update(manifest).digest('hex')
  return new Request(url, {
    method:'POST', headers:{'x-request-id':requestId,'x-signature':'ts='+ts+',v1='+signature}
  })
}
function notify(providerId, configuration = env, signedId = providerId.toLowerCase()) {
  return webhook({ env:configuration, request:signedNotification([providerId], { signedId }) })
}
assert.equal((await doCheckout('GET',{},{})).status,503)
assert.equal((await doCheckout('GET',{}, {...env,COMMERCE_CHECKOUT_ENABLED:'0'})).status,503)
assert.equal((await adminOrders({env,request:req('/api/admin/orders?verify_payment=1')})).status,403)
assert.equal(identityCount,0)
assert.equal((await doCheckout('POST',{body:payload('1','2')}, {...env,MP_TEST_ACCESS_TOKEN_SHA256:undefined})).status,503)
assert.equal((await doCheckout('POST',{body:payload('1','2')}, {...env,MP_ACCESS_TOKEN:'APP_USR-live-fixture'})).status,503)
const otherOrigin = 'https://altapint-ar.pages.dev'
assert.equal((await checkout({
  request: new Request(otherOrigin + '/api/checkout'),
  env: {...env,COMMERCE_ORIGIN:otherOrigin}
})).status,503)
assert.equal(identityCount,0)
for (const unverifiedSeller of [{id:999,site_id:'MLA'}, {id:123,site_id:'MLB'}, null]) {
  seller = unverifiedSeller
  assert.equal((await doCheckout('POST',{
    body:payload('1','2'), headers:{'CF-Connecting-IP':'192.0.2.9'}
  })).status,503)
}
seller = {id:123,site_id:'MLA'}
redirectIdentity = true
assert.equal((await doCheckout('POST',{
  body:payload('1','2'), headers:{'CF-Connecting-IP':'192.0.2.9'}
})).status,503)
redirectIdentity = false
assert.equal(postCount,0)
assert.equal(orderCount(),0)
assert.equal((await webhook({env, request:req('/api/payments/webhook','GET')})).status,405)
assert.equal((await webhook({env:{}, request:req('/api/payments/webhook/','POST')})).status,404)
assert.equal((await webhook({env:{}, request:req('/api/payments/webhook','POST')})).status,401)
assert.equal((await webhook({env, request:new Request(otherOrigin + '/api/payments/webhook',{
  method:'POST'
})})).status,404)
const now = 1796774400000
const verifyNotification = (ids, fields) =>
  signedOrderId(signedNotification(ids, { ts:String(now), ...fields }), env.MP_WEBHOOK_SECRET, now)
const mixedId = 'OrdFixture1'
const canonicalId = 'ORDFIXTURE1'
assert.equal(await verifyNotification([canonicalId]), canonicalId)
assert.equal(await verifyNotification([canonicalId], { signedId:canonicalId.toLowerCase() }), canonicalId)
assert.equal(await verifyNotification([canonicalId.toLowerCase()]), canonicalId)
assert.equal(await verifyNotification([mixedId]), canonicalId)
assert.equal(await verifyNotification([mixedId], { signedId:canonicalId }), null)
assert.equal(await verifyNotification([canonicalId], { secret:'incorrect-secret' }), null)
assert.equal(await verifyNotification([canonicalId], { ts:String(now-301000) }), null)
assert.equal(await verifyNotification([canonicalId], { ts:String(now+301000) }), null)
assert.equal(await verifyNotification([canonicalId], { signedTimestamp:String(now-1000) }), null)
assert.equal(await verifyNotification([canonicalId], { signedRequestId:'different-request' }), null)
assert.equal(await verifyNotification([canonicalId], { signedId:'ORDFIXTURE2' }), null)
for (const ids of [[], [canonicalId, canonicalId], ['PAYFIXTURE1'], ['ORD1'], ['ORD' + 'A'.repeat(81)], ['ORDTEST;1']]) {
  assert.equal(await verifyNotification(ids), null)
}
const invalidNotification = signedNotification([canonicalId], { secret:'incorrect-secret' })
assert.equal((await webhook({ env, request:invalidNotification })).status,401)
const unlinkedNotification = signedNotification(['ORDUNLINKED1'])
const unlinkedResponse = await webhook({ env, request:unlinkedNotification })
assert.equal(unlinkedResponse.status,503)
assert.deepEqual(await unlinkedResponse.json(),{ error:'order_not_linked' })
assert.equal((await doCheckout('POST',{body:payload('1','2'),headers:{Origin:'https://other.invalid'}})).status,403)
assert.equal((await quoteRequest(env)).status,200)
assert.equal((await (await quoteRequest(env)).json()).checkout_available,false)
assert.equal((await doCheckout('POST',{body:payload('1','2')})).status,409)
assert.equal(orderCount(),0)
sql.prepare('UPDATE catalog_skus SET stock_on_hand=4,sales_enabled=1 WHERE sku=?').run(sku)
assert.equal((await (await quoteRequest(env)).json()).checkout_available,true)
assert.equal((await doCheckout('POST',{body:payload('1','2',{option:'fixture-delivery',expected_shipping_minor:100,area:'Otra zona',address:'Fixture'})})).status,400)
const first = payload('1','2')
const responses = await Promise.all([doCheckout('POST',{body:first}),doCheckout('POST',{body:first})])
assert.ok(responses.every(response => [200,202].includes(response.status)))
assert.equal(postCount,1)
assert.equal(orderCount(),1)
const buyer = await (await doCheckout('GET',{token:first.tracking_token})).json()
assert.equal(buyer.reference, buyer.id.slice(0,8))
assert.equal(buyer.payment_state,'pending')
assert.ok(buyer.checkout_url)
assert.equal(buyer.email,undefined)
assert.equal(buyer.tracking_hash,undefined)
assert.equal(buyer.fulfillment_snapshot,undefined)
assert.equal((await doCheckout('GET',{token:first.idempotency_key})).status,404)
assert.equal((await doCheckout('GET',{token:buyer.id})).status,404)
assert.equal((await doCheckout('POST',{body:{ ...first, email:'otro@example.invalid' }})).status,409)
assert.equal(stock().stock_reserved,1)
// Units held by a pending order: a buyer asking for more than what is free sees "reserved", not "out of stock".
const heldQuote = await quote({ request: req('/api/cart/quote', 'POST', { body: { items: [{ sku, quantity: 4 }] } }), env })
assert.equal((await heldQuote.json()).lines[0].status,'reserved')
const providerId = getLocal(buyer.id).provider_order_id
Object.assign(provider.get(providerId),{status:'processed',status_detail:'accredited',total_paid_amount:'42690.00'})
assert.equal((await notify(providerId, { ...env, COMMERCE_CATALOG_ENABLED:'0' })).status,503)
assert.equal(getLocal(buyer.id).payment_state,'pending')
assert.equal((await notify(providerId, env, providerId)).status,200)
assert.equal(getLocal(buyer.id).payment_state,'paid')
assert.equal(emails.length,0)
// Confirmation email: disabled by default, one send per paid order, and a provider failure never breaks the payment signal.
const emailEnv = { ...env, COMMERCE_EMAIL_ENABLED:'1', EMAIL_API_KEY:'re_fixture', EMAIL_FROM:'ALTAPINT.AR <pedidos@example.invalid>', EMAIL_BCC:'copia@example.invalid' }
emailFails = true
assert.equal((await notify(providerId, emailEnv)).status,200)
assert.equal(getLocal(buyer.id).payment_state,'paid')
assert.equal(getLocal(buyer.id).confirmation_email_at,null)
emailFails = false
assert.equal((await notify(providerId, emailEnv)).status,200)
assert.equal((await notify(providerId, emailEnv)).status,200)
assert.equal(emails.length,1)
assert.deepEqual(emails[0].body.to,['fixture@example.invalid'])
assert.ok(emails[0].body.subject.includes(buyer.id.slice(0,8)))
assert.ok(emails[0].body.text.includes('Total pagado:'))
assert.deepEqual(emails[0].body.bcc,['copia@example.invalid'])
assert.ok(!JSON.stringify(emails[0].body).includes(first.tracking_token))
assert.equal(emails[0].headers.Authorization,'Bearer re_fixture')
assert.ok(getLocal(buyer.id).confirmation_email_at)
assert.equal((await notify(providerId.toLowerCase())).status,200)
assert.equal(stock().stock_on_hand,3)
assert.equal(stock().stock_reserved,0)
assert.equal((await doCheckout('POST',{token:first.tracking_token,headers:{Origin:'https://other.invalid'}})).status,403)
const returned = await (await doCheckout('POST',{token:first.tracking_token})).json()
assert.equal(returned.return_state,'open')
assert.equal(returned.checkout_url,null)
assert.ok(returned.events.find(event => event.kind==='payment'))
assert.ok(returned.events.every(event => !Object.hasOwn(event,'actor')))
await doCheckout('POST',{token:first.tracking_token})
assert.equal(getLocal(buyer.id).ops_revision,1)
loseResponse = true
const second = payload('3','4',{ option:'fixture-delivery', expected_shipping_minor:100, area:'Zona de prueba',address:'Fixture aislado' })
const ambiguous = await doCheckout('POST',{body:second,headers:{'CF-Connecting-IP':'192.0.2.2'}})
assert.equal(ambiguous.status,202)
const held = await ambiguous.json()
assert.equal(held.payment_state,'reserved')
assert.equal((await doCheckout('POST',{body:second})).status,202)
assert.equal(postCount,2)
assert.equal(stock().stock_reserved,1)
const recovery = { id: held.id, provider_order_id: 'ORDFIXTURE2' }
badMatch=true
assert.equal(await recoverCheckout(db,env,recovery),null)
assert.equal(getLocal(held.id).provider_order_id,null)
badMatch=false
assert.equal((await recoverCheckout(db,env,recovery)).order.payment_state,'pending')
const remote = provider.get('ORDFIXTURE2')
Object.assign(remote,{status:'expired',status_detail:'expired',total_paid_amount:'1.00'})
await reconcileOrder(db,env,held.id)
assert.equal(stock().stock_reserved,1)
Object.assign(remote,{total_paid_amount:'0.00'})
await reconcileOrder(db,env,held.id)
assert.equal(getLocal(held.id).payment_state,'canceled')
assert.equal(stock().stock_reserved,0)
assert.equal(stock().stock_on_hand,3)
Object.assign(remote,{status:'processed',status_detail:'accredited',total_paid_amount:'42691.00'})
await reconcileOrder(db,env,held.id)
assert.equal(getLocal(held.id).payment_state,'review')
assert.equal(stock().stock_on_hand,3)
for (const digit of ['5', '6', '7', '8']) {
  const badPrice = payload(digit, 'a', { expected_subtotal_minor: 1 })
  assert.equal((await doCheckout('POST', { body: badPrice, headers: { 'CF-Connecting-IP': '192.0.2.3' } })).status, 409)
}
assert.equal((await doCheckout('POST', {
  body: payload('9', 'b'), headers: { 'CF-Connecting-IP': '192.0.2.3' }
})).status, 429)
assert.equal(orderCount(), 2)
// Abandoned checkout: an expired provider order releases its hold through the lazy sweep.
loseResponse = false
const abandoned = payload('c','d')
const abandonedResponse = await doCheckout('POST',{body:abandoned,headers:{'CF-Connecting-IP':'192.0.2.4'}})
assert.equal(abandonedResponse.status,200)
const abandonedOrder = await abandonedResponse.json()
const abandonedProvider = getLocal(abandonedOrder.id).provider_order_id
assert.equal(stock().stock_reserved,1)
Object.assign(provider.get(abandonedProvider),{status:'expired',status_detail:'expired'})
await quoteRequest(env)
assert.equal(getLocal(abandonedOrder.id).payment_state,'pending')
sql.prepare("UPDATE commerce_orders SET checkout_started_at=datetime('now','-40 minutes'), updated_at=datetime('now','-40 minutes') WHERE id=?").run(abandonedOrder.id)
await quoteRequest({ ...env, COMMERCE_RECONCILE_ENABLED:'0' })
assert.equal(getLocal(abandonedOrder.id).payment_state,'pending')
await quoteRequest(env)
assert.equal(getLocal(abandonedOrder.id).payment_state,'canceled')
assert.equal(stock().stock_reserved,0)
assert.equal(stock().stock_on_hand,3)
// Backstop: a cash order still open after 4 days releases its hold even if the provider never closes it.
const cash = payload('e','f')
const cashResponse = await doCheckout('POST',{body:cash,headers:{'CF-Connecting-IP':'192.0.2.5'}})
assert.equal(cashResponse.status,200)
const cashOrder = await cashResponse.json()
Object.assign(provider.get(getLocal(cashOrder.id).provider_order_id),{status:'action_required',status_detail:'waiting_payment'})
sql.prepare("UPDATE commerce_orders SET checkout_started_at=datetime('now','-3 days'), updated_at=datetime('now','-3 days') WHERE id=?").run(cashOrder.id)
await quoteRequest(env)
assert.equal(getLocal(cashOrder.id).payment_state,'pending')
sql.prepare("UPDATE commerce_orders SET checkout_started_at=datetime('now','-5 days'), updated_at=datetime('now','-5 days') WHERE id=?").run(cashOrder.id)
await quoteRequest(env)
assert.equal(getLocal(cashOrder.id).payment_state,'canceled')
assert.equal(stock().stock_reserved,0)
// Online sales toggle: requires a confirmed count and the current revision.
const other = 'bulevar-lima'
assert.equal(validateCatalogEdit({ sku:other, price_minor:1, stock_on_hand:null, sales_enabled:1, revision:0 }),false)
assert.equal(validateCatalogEdit({ sku:other, price_minor:1, stock_on_hand:2, revision:0 }),false)
const enabled = await editCatalog(db,{ sku:other, price_minor:3779000, stock_on_hand:2, sales_enabled:1, revision:0 },'fixture-admin')
assert.equal(enabled.sales_enabled,1)
assert.equal(await editCatalog(db,{ sku:other, price_minor:3779000, stock_on_hand:2, sales_enabled:0, revision:0 },'fixture-admin'),null)
const disabled = await editCatalog(db,{ sku:other, price_minor:3779000, stock_on_hand:null, sales_enabled:0, revision:enabled.revision },'fixture-admin')
assert.equal(disabled.stock_on_hand,null)
assert.equal(disabled.sales_enabled,0)
// Editable content: strict validation, own revision, hidden products reveal nothing and cannot be bought.
const content = { sku:other, revision:1, name:'Bulevar', variant:'Lima', category:'armazones', description:'Texto\n\nMás', specs:['Uno'], sort_order:20, visible:true }
assert.equal(validateContentEdit(content),true)
for (const bad of [{ ...content, name:'<b>x</b>' }, { ...content, name:'' }, { ...content, category:'otra' }, { ...content, extra:1 },
  { ...content, specs:Array(31).fill('x') }, { ...content, specs:['con\ttab'] }, { ...content, description:'a\rb' }, { ...content, visible:1 },
  { ...content, sort_order:10000 }, { ...content, revision:-1 }, { ...content, variant:'x'.repeat(61) }]) assert.equal(validateContentEdit(bad),false)
const seeded = (await listContent(db)).find(row => row.sku === other)
assert.equal(seeded.revision,1)
assert.equal(seeded.content.name,'Bulevar')
assert.equal((await listContent(db)).find(row => row.sku === 'nebula-rubi').content,null)
assert.equal((await quoteCart(db,[{ sku:other, quantity:1 }])).lines[0].title,'Bulevar — Lima')
const renamed = await saveContent(db,{ ...content, name:'Bulevar Uno' },'fixture-admin')
assert.equal(renamed.revision,2)
assert.equal((await quoteCart(db,[{ sku:other, quantity:1 }])).lines[0].title,'Bulevar Uno — Lima')
await assert.rejects(saveContent(db,{ ...content, name:'Otro' },'fixture-admin'),{ message:'content_conflict' })
await assert.rejects(saveContent(db,{ ...content, sku:'no-existe' },'fixture-admin'),{ message:'unknown_sku' })
assert.equal((await saveContent(db,{ ...content, sku:'nebula-rubi', revision:0, name:'Nebula' },'fixture-admin')).revision,1)
await assert.rejects(saveContent(db,{ ...content, sku:'nebula-rubi', revision:0, name:'Nebula' },'fixture-admin'),{ message:'content_conflict' })
const visibleOne = (await listCatalog(db)).find(row => row.sku === other)
assert.equal(visibleOne.content.name,'Bulevar Uno')
assert.deepEqual(visibleOne.content.specs,['Uno'])
await saveContent(db,{ ...content, revision:renamed.revision, visible:false },'fixture-admin')
assert.deepEqual((await listCatalog(db)).find(row => row.sku === other).content,{ visible:false })
assert.equal((await quoteCart(db,[{ sku:other, quantity:1 }])).lines[0].status,'unavailable')
assert.equal((await quoteCart(db,[{ sku:other, quantity:1 }])).reservable,false)
// New models: created hidden and with sales off, validated against the database (not src/data/products.js), never deleted.
const creation = { name:'Nébula Nueva', variant:'Rubí Óptico', category:'armazones', description:'Texto', specs:['a'], sort_order:130, price_minor:5000000 }
assert.equal(validateContentCreate(creation),true)
for (const bad of [{ ...creation, visible:true }, { ...creation, sku:'forzado' }, { ...creation, price_minor:0 }, { ...creation, name:'<i>' }, { ...creation, category:'otra' }]) assert.equal(validateContentCreate(bad),false)
const made = await createContent(db,creation,'fixture-admin')
assert.equal(made.sku,'nebula-nueva-rubi-optico')
assert.equal(made.content.visible,false)
assert.equal(made.revision,1)
const born = sql.prepare('SELECT sales_enabled, stock_on_hand, price_minor FROM catalog_skus WHERE sku = ?').get(made.sku)
assert.deepEqual([born.sales_enabled, born.stock_on_hand, born.price_minor],[0,null,5000000])
await assert.rejects(createContent(db,creation,'fixture-admin'),{ message:'sku_exists' })
const newItems = [{ sku:made.sku, quantity:1 }]
const quoteItems = (list, current = env) => quote({ request: req('/api/cart/quote', 'POST', { body: { items:list } }), env:current })
assert.equal((await quoteItems([{ sku:'no-existe-en-la-base', quantity:1 }])).status,400)
const hiddenQuote = await (await quoteItems(newItems)).json()
assert.equal(hiddenQuote.lines[0].status,'unavailable')
assert.equal(hiddenQuote.checkout_available,false)
const newPayload = (a, b, list = newItems, subtotal = 5000000) => payload(a, b, { items:list, expected_subtotal_minor:subtotal })
const adminIp = { 'CF-Connecting-IP':'192.0.2.90' }
assert.equal((await doCheckout('POST',{ body:newPayload('d','e'), headers:adminIp })).status,409)
assert.equal((await doCheckout('POST',{ body:newPayload('d','e',[{ sku:'no-existe-en-la-base', quantity:1 }]), headers:adminIp })).status,400)
await editCatalog(db,{ sku:made.sku, price_minor:5000000, stock_on_hand:1, sales_enabled:1, revision:0 },'fixture-admin')
await saveContent(db,{ ...content, sku:made.sku, revision:1, name:'Nébula Nueva', variant:'Rubí Óptico', visible:true },'fixture-admin')
const liveQuote = await (await quoteItems(newItems)).json()
assert.equal(liveQuote.lines[0].status,'available')
assert.equal(liveQuote.lines[0].title,'Nébula Nueva — Rubí Óptico')
const bought = await doCheckout('POST',{ body:newPayload('d','e'), headers:adminIp })
assert.ok([200,202].includes(bought.status))
assert.equal(sql.prepare('SELECT count(*) AS n FROM commerce_order_items WHERE sku = ?').get(made.sku).n,1)
assert.equal(sql.prepare('SELECT count(*) AS n FROM catalog_skus').get().n,13)
// The signed webhook settles an order for a model created from the panel; an unlinked provider order is still refused.
const newOrder = sql.prepare('SELECT o.id, o.provider_order_id FROM commerce_orders o JOIN commerce_order_items i ON i.order_id = o.id WHERE i.sku = ?').get(made.sku)
Object.assign(provider.get(newOrder.provider_order_id),{ status:'processed', status_detail:'accredited', total_paid_amount:'50000.00' })
assert.equal((await notify(newOrder.provider_order_id, env, newOrder.provider_order_id)).status,200)
assert.equal(getLocal(newOrder.id).payment_state,'paid')
assert.equal(sql.prepare('SELECT stock_on_hand AS n FROM catalog_skus WHERE sku = ?').get(made.sku).n,0)
assert.equal((await notify('ORDDESCONOCIDO12345', env, 'ORDDESCONOCIDO12345')).status,503)
// Photos and videos (KV): bytes decide the type, order is explicit, files are served with Range, a media failure never breaks the catalog.
const kvObjects = new Map()
const fakeKv = {
  async put(key, body, options) { kvObjects.set(key, { body, metadata: options.metadata }) },
  async delete(key) { kvObjects.delete(key) },
  async getWithMetadata(key, options) {
    const o = kvObjects.get(key)
    if (!o) return { value: null, metadata: null }
    return { value: options.type === 'stream' ? new Response(o.body).body : o.body.buffer.slice(o.body.byteOffset, o.body.byteOffset + o.body.length), metadata: o.metadata }
  }
}
const webp = n => { const b = new Uint8Array(n); b.set([82,73,70,70,0,0,0,0,87,69,66,80]); return b }
const mp4 = n => { const b = new Uint8Array(n); b.set([0,0,0,24,102,116,121,112,105,115,111,109]); return b }
assert.equal(mediaMatches('image',webp(20)),true)
assert.equal(mediaMatches('image',mp4(20)),false)
assert.equal(mediaMatches('video',mp4(20)),true)
assert.equal(mediaMatches('video',new Uint8Array(20)),false)
const photoA = await uploadMedia(db,fakeKv,{ sku:other, kind:'image', body:webp(100) },'fixture-admin')
const photoB = await uploadMedia(db,fakeKv,{ sku:other, kind:'image', body:webp(50) },'fixture-admin')
const videoA = await uploadMedia(db,fakeKv,{ sku:other, kind:'video', body:mp4(1000) },'fixture-admin')
assert.match(photoA.url,/^\/media\/p\/bulevar-lima\/[a-f0-9-]{36}\.webp$/)
assert.deepEqual([photoA.sort_order,photoB.sort_order,videoA.sort_order],[10,20,30])
await assert.rejects(uploadMedia(db,fakeKv,{ sku:other, kind:'image', body:mp4(100) },'fixture-admin'),{ message:'invalid_file' })
await assert.rejects(uploadMedia(db,fakeKv,{ sku:other, kind:'image', body:webp(2 * 1024 * 1024 + 1) },'fixture-admin'),{ message:'file_too_large' })
await assert.rejects(uploadMedia(db,fakeKv,{ sku:'no-existe', kind:'image', body:webp(100) },'fixture-admin'),{ message:'unknown_sku' })
await assert.rejects(uploadMedia(db,fakeKv,{ sku:other, kind:'audio', body:webp(100) },'fixture-admin'),{ message:'invalid_request' })
await assert.rejects(uploadMedia(db,fakeKv,{ sku:other, kind:'video', body:mp4(8 * 1024 * 1024 + 1) },'fixture-admin'),{ message:'file_too_large' })
assert.equal(kvObjects.size,3)
await saveContent(db,{ ...content, revision:(await listContent(db)).find(row => row.sku === other).revision, visible:true },'fixture-admin')
const withMedia = (await listCatalog(db)).find(row => row.sku === other).content
assert.deepEqual(withMedia.media.map(m => m.kind),['image','image','video'])
assert.equal((await moveMedia(db,{ id:photoB.id, sort_order:5 },'fixture-admin')).sort_order,5)
assert.equal((await listCatalog(db)).find(row => row.sku === other).content.media[0].url,photoB.url)
assert.equal(await moveMedia(db,{ id:'00000000-0000-4000-8000-000000000000', sort_order:1 },'fixture-admin'),null)
const mediaGet = (path, headers = {}, method = 'GET', current = { MEDIA:fakeKv }) => mediaFile({ request:new Request(origin + '/media/' + path, { method, headers }), env:current, params:{ path:path.split('/') } })
const mediaKey = videoA.url.slice('/media/'.length)
const full = await mediaGet(mediaKey)
assert.equal(full.status,200)
assert.equal(full.headers.get('Content-Type'),'video/mp4')
assert.equal(full.headers.get('Content-Length'),'1000')
assert.equal((await full.arrayBuffer()).byteLength,1000)
const chunk = await mediaGet(mediaKey,{ Range:'bytes=0-99' })
assert.equal(chunk.status,206)
assert.equal(chunk.headers.get('Content-Range'),'bytes 0-99/1000')
assert.equal((await chunk.arrayBuffer()).byteLength,100)
assert.equal((await mediaGet(mediaKey,{ Range:'bytes=-10' })).headers.get('Content-Range'),'bytes 990-999/1000')
assert.equal((await mediaGet(mediaKey,{ Range:'bytes=5000-' })).status,416)
assert.equal((await mediaGet(mediaKey,{ Range:'items=1-2' })).status,416)
assert.equal((await mediaGet(mediaKey,{},'HEAD')).status,200)
assert.equal((await mediaGet('p/bulevar-lima/' + '0'.repeat(8) + '-0000-4000-8000-' + '0'.repeat(12) + '.webp')).status,404)
assert.equal((await mediaGet('../secreto.txt')).status,404)
assert.equal((await mediaGet(mediaKey,{},'POST')).status,405)
assert.equal((await mediaGet(mediaKey,{},'GET',{})).status,503)
const edge = new Map(); const pending = []
const fakeCache = { async match(req) { return edge.get(req.url)?.clone() }, async put(req, res) { edge.set(req.url, res) } }
const rangeRequest = new Request(origin + '/media/' + mediaKey, { headers:{ Range:'bytes=0-9' } })
assert.equal((await serveMedia(fakeKv, mediaKey, rangeRequest, fakeCache, p => pending.push(p))).status,206)
await Promise.all(pending)
assert.equal(edge.get(origin + '/media/' + mediaKey).status,200)
kvObjects.delete(mediaKey)
assert.equal((await serveMedia(fakeKv, mediaKey, new Request(origin + '/media/' + mediaKey), fakeCache)).status,200)
kvObjects.set(mediaKey, { body:mp4(1000), metadata:{ type:'video/mp4', size:1000 } })
assert.equal(await removeMedia(db,fakeKv,videoA.id),true)
assert.equal(kvObjects.size,2)
assert.equal(await removeMedia(db,fakeKv,videoA.id),false)
assert.equal((await listMedia(db)).length,2)
assert.equal((await mediaBySku({ prepare() { throw new Error('sin tabla') } })).size,0)
// Mode isolation: test only on the Preview alias, live only on altapint.ar with its own fingerprint.
const liveEnv = { ...env, COMMERCE_MODE:'live', COMMERCE_ORIGIN:liveOrigin, MP_TEST_ACCESS_TOKEN_SHA256:undefined, MP_ACCESS_TOKEN_SHA256: await hash(testToken) }
const options = (current, at) => checkout({ request:new Request(at + '/api/checkout'), env:current })
assert.equal(hasProviderCredentials(env),true)
assert.equal(hasProviderCredentials(liveEnv),true)
assert.equal((await options(liveEnv, liveOrigin)).status,200)
assert.equal((await options({ ...liveEnv, COMMERCE_ORIGIN:sandboxOrigin }, sandboxOrigin)).status,503)
assert.equal((await options({ ...liveEnv, MP_ACCESS_TOKEN_SHA256:undefined, MP_TEST_ACCESS_TOKEN_SHA256: await hash(testToken) }, liveOrigin)).status,503)
assert.equal((await options({ ...env, COMMERCE_ORIGIN:liveOrigin }, liveOrigin)).status,503)
assert.equal((await options({ ...env, COMMERCE_MODE:'production' }, sandboxOrigin)).status,503)
assert.equal((await webhook({ env:liveEnv, request:new Request(sandboxOrigin + '/api/payments/webhook',{method:'POST'}) })).status,404)
assert.equal((await webhook({ env:liveEnv, request:new Request(liveOrigin + '/api/payments/webhook',{method:'POST'}) })).status,401)
assert.equal((await webhook({ env:{ ...env, COMMERCE_MODE:'production' }, request:new Request(sandboxOrigin + '/api/payments/webhook',{method:'POST'}) })).status,404)
assert.equal(sql.prepare('PRAGMA quick_check').get().quick_check,'ok')
console.log('L7 SQLite + Functions: flags, origen, cotización, concurrencia, recuperación, seguimiento, webhook, expiración, liberación de reservas vencidas, venta online, aislamiento de modos test/live, devolución y límites verificados')
