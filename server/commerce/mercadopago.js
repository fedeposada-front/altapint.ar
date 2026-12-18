// Checkout Pro Orders API only. Server-side, never called from the browser.
import { hash } from './orders.js'

const api = 'https://api.mercadopago.com/v1/orders'
export const sandboxOrigin = 'https://v2-commerce-foundation.altapint-ar.pages.dev'
export const liveOrigin = 'https://altapint.ar'
// Each mode serves one fixed origin: test credentials only on the Preview alias,
// live credentials only on altapint.ar. Any other COMMERCE_MODE disables payments.
export function providerOrigin(env) {
  if (env.COMMERCE_MODE === 'live') return liveOrigin
  if (env.COMMERCE_MODE === undefined || env.COMMERCE_MODE === 'test') return sandboxOrigin
  return null
}
// Separate fingerprint names: a test fingerprint can never unlock live mode.
const tokenFingerprint = env => env.COMMERCE_MODE === 'live' ? env.MP_ACCESS_TOKEN_SHA256 : env.MP_TEST_ACCESS_TOKEN_SHA256
const providerId = /^ORD[A-Z0-9]{5,80}$/i
// No expiration_time: Mercado Pago's own default applies (24 h in production). Offline tickets
// (Rapipago/Pago Fácil) get 3 days, the minimum Mercado Pago recommends. The stock hold ends
// only when the provider's GET confirms the order is expired or canceled.
const offlinePaymentDue = 'P3D'
// Backstop: an order still unpaid after the offline due date (3 days) plus a day is abandoned.
// A payment arriving later is refunded by Mercado Pago, and a late approval is flagged for review.
const abandonedAfterMs = 4 * 24 * 60 * 60 * 1000

export function decimalAmount(minor) {
  if (!Number.isSafeInteger(minor) || minor < 0) throw new Error('invalid_amount')
  return Math.floor(minor / 100) + '.' + String(minor % 100).padStart(2,'0')
}
function amountMinor(value) {
  if (typeof value !== 'string' || !/^\d{1,14}(?:\.\d{1,2})?$/.test(value)) return null
  const [whole, cents = ''] = value.split('.')
  const n = Number(whole) * 100 + Number(cents.padEnd(2,'0'))
  return Number.isSafeInteger(n) ? n : null
}
export function matchesOrder(remote, local, sellerId) {
  return !!remote && typeof remote.id === 'string' && providerId.test(remote.id) &&
    remote.type === 'online' && remote.processing_mode === 'manual' &&
    remote.country_code === 'ARG' && remote.currency === 'ARS' &&
    !!sellerId && String(remote.user_id) === String(sellerId) &&
    remote.external_reference === local.id && amountMinor(remote.total_amount) === local.total_minor &&
    (!local.provider_order_id || local.provider_order_id === remote.id)
}
function checkoutUrl(value) {
  const url = new URL(value)
  if (url.origin !== 'https://www.mercadopago.com.ar' || !url.pathname.startsWith('/checkout/') || url.username || url.password) throw new Error('invalid_checkout_url')
  return url.href
}
export function hasProviderCredentials(env) {
  const origin = providerOrigin(env)
  const fingerprint = tokenFingerprint(env)
  return !!origin && env.COMMERCE_ORIGIN === origin &&
    typeof env.MP_ACCESS_TOKEN === 'string' && /^(TEST-|APP_USR-)[A-Za-z0-9_-]+$/.test(env.MP_ACCESS_TOKEN) &&
    typeof fingerprint === 'string' && /^[a-f0-9]{64}$/.test(fingerprint) &&
    typeof env.MP_SELLER_ID === 'string' && /^[1-9][0-9]{0,19}$/.test(env.MP_SELLER_ID)
}

async function providerToken(env) {
  if (!hasProviderCredentials(env)) throw new Error('payment_not_configured')
  const token = env.MP_ACCESS_TOKEN
  if (await hash(token) !== tokenFingerprint(env)) throw new Error('payment_credential_mismatch')
  return token
}

async function call(token, url, options = {}) {
  const response = await fetch(url, {
    ...options, redirect: 'manual', signal: AbortSignal.timeout(10000),
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token,
      ...(options.headers || {}) }
  })
  if (!response.ok) throw new Error('payment_provider_unavailable')
  return response.json()
}

export async function prepareProviderCheckout(env) {
  const token = await providerToken(env)
  const sellerId = env.MP_SELLER_ID
  const origin = providerOrigin(env)
  const seller = await call(token, 'https://api.mercadopago.com/users/me')
  const id = seller?.id
  if ((typeof id !== 'string' && !Number.isSafeInteger(id)) || String(id) !== sellerId || seller.site_id !== 'MLA') {
    throw new Error('payment_seller_mismatch')
  }
  return (order, items) => createProviderOrder(token, sellerId, origin, order, items)
}

// Called only after durable reservation and fulfillment confirmation.
// Retry MUST use the same local UUID and immutable snapshot; unknown outcome
// is not permission to create a new order or release stock.
async function createProviderOrder(token, sellerId, origin, order, items) {
  if (order.inventory_state !== 'held' || order.payment_state !== 'reserved' || !items.length) throw new Error('invalid_order_state')
  const lines = items.map(i => ({ title: i.title, quantity: i.quantity, unit_price: decimalAmount(i.unit_price_minor) }))
  const subtotal = items.reduce((sum,i) => sum + i.quantity * i.unit_price_minor, 0)
  if (subtotal !== order.subtotal_minor || subtotal + order.shipping_minor !== order.total_minor) throw new Error('order_total_mismatch')
  if (order.shipping_minor > 0) lines.push({ title: 'Envío', quantity: 1, unit_price: decimalAmount(order.shipping_minor) })
  const remote = await call(token, api, { method: 'POST', headers: {
    'Content-Type': 'application/json', 'X-Idempotency-Key': order.id
  }, body: JSON.stringify({ type: 'online', processing_mode: 'manual',
    currency: 'ARS', payer: { email: JSON.parse(order.fulfillment_snapshot).email },
    external_reference: order.id, total_amount: decimalAmount(order.total_minor), items: lines,
    config: { default_payment_due_date: offlinePaymentDue, online: { success_url: origin + '/pedido',
      pending_url: origin + '/pedido', failure_url: origin + '/pedido',
      auto_return: 'all' } } }) })
  if (!matchesOrder(remote, order, sellerId)) throw new Error('payment_order_mismatch')
  return { provider_order_id: remote.id, checkout_url: checkoutUrl(remote.checkout_url) }
}

export async function getProviderOrder(env, id) {
  if (typeof id !== 'string' || !providerId.test(id)) throw new Error('invalid_provider_order')
  const remote = await call(await providerToken(env), api + '/' + encodeURIComponent(id))
  if (remote.id !== id) throw new Error('payment_order_mismatch')
  return remote
}

// The caller must persist the provider ID before giving its URL to the buyer.
export async function attachProviderOrder(db, orderId, providerOrderId, url = null) {
  if (typeof providerOrderId !== 'string' || !providerId.test(providerOrderId)) throw new Error('invalid_provider_order')
  return db.prepare("UPDATE commerce_orders SET provider_order_id = ?, checkout_url = COALESCE(?, checkout_url), payment_state = 'pending', updated_at = CURRENT_TIMESTAMP WHERE id = ? AND payment_state IN ('reserved','pending') AND inventory_state = 'held' AND (provider_order_id IS NULL OR provider_order_id = ?) RETURNING id")
    .bind(providerOrderId, url === null ? null : checkoutUrl(url), orderId, providerOrderId).first()
}

// Provider GET, not the browser return or webhook body, authorizes settlement.
// Unknown / late / refunded states are flagged for manual reconciliation.
export function verifiedTransition(remote, local, sellerId) {
  if (!matchesOrder(remote, local, sellerId)) throw new Error('payment_order_mismatch')
  if (remote.status === 'processed' && remote.status_detail === 'accredited' &&
      amountMinor(remote.total_paid_amount) === local.total_minor) {
    return local.inventory_state === 'held' ? ['paid','consumed']
      : local.inventory_state === 'consumed' ? ['paid','consumed'] : ['review','released']
  }
  const terminalUnpaid = (remote.status === 'canceled' && remote.status_detail === 'canceled') ||
    (remote.status === 'expired' && remote.status_detail === 'expired')
  if (terminalUnpaid && amountMinor(remote.total_paid_amount) === 0) {
    return local.inventory_state === 'held' ? ['canceled','released']
      : local.inventory_state === 'released' ? ['canceled','released'] : ['review','consumed']
  }
  const startedAt = Date.parse(String(local.checkout_started_at).replace(' ', 'T') + 'Z')
  if (['created', 'action_required'].includes(remote.status) && amountMinor(remote.total_paid_amount) === 0 &&
      local.inventory_state === 'held' && startedAt < Date.now() - abandonedAfterMs) return ['canceled','released']
  if (['refunded','processed','failed','charged_back','chargeback'].includes(remote.status)) return ['review',local.inventory_state]
  return null
}

// State comparison is part of the same atomic UPDATE as the inventory trigger.
// Replayed deliveries cannot decrement the same stock twice.
export async function reconcileProviderOrder(db, env, providerOrderId) {
  const remote = await getProviderOrder(env, providerOrderId)
  const local = await db.prepare('SELECT * FROM commerce_orders WHERE id = ? AND provider_order_id = ?').bind(remote.external_reference, providerOrderId).first()
  if (!local) throw new Error('unknown_provider_order')
  const next = verifiedTransition(remote, local, env.MP_SELLER_ID)
  if (!next || (next[0] === local.payment_state && next[1] === local.inventory_state)) return
  // A review state is sticky pending human review (including refund/late payment).
  if (local.payment_state === 'review') return
  const result = await db.prepare('UPDATE commerce_orders SET payment_state = ?, inventory_state = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND provider_order_id = ? AND payment_state = ? AND inventory_state = ? RETURNING id')
    .bind(...next,local.id,providerOrderId,local.payment_state,local.inventory_state).first()
  if (!result) throw new Error('reconciliation_conflict')
}

// Abandoned checkouts: ask the provider about a few pending holds past their window.
// Each order is asked at most every 10 minutes; an unknown answer keeps the hold.
export async function reconcileStaleOrders(db, env, limit = 3) {
  if (env.COMMERCE_RECONCILE_ENABLED !== '1') return
  const stale = await db.prepare(`SELECT id, provider_order_id FROM commerce_orders
    WHERE payment_state = 'pending' AND inventory_state = 'held' AND provider_order_id IS NOT NULL
      AND checkout_started_at < datetime('now', '-35 minutes') AND updated_at < datetime('now', '-10 minutes')
    ORDER BY updated_at LIMIT ?`).bind(limit).all()
  for (const row of stale.results || []) {
    await db.prepare("UPDATE commerce_orders SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND payment_state = 'pending'").bind(row.id).run()
    try { await reconcileProviderOrder(db, env, row.provider_order_id) } catch {}
  }
}
