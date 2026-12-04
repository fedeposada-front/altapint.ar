// Checkout Pro Orders API only. Server-side, never called from the browser.
const api = 'https://api.mercadopago.com/v1/orders'
const providerId = /^ORD[A-Z0-9]{5,80}$/i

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
async function call(env, url, options = {}) {
  if (!env.MP_ACCESS_TOKEN || !env.MP_SELLER_ID) throw new Error('payment_not_configured')
  const response = await fetch(url, {
    ...options, redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + env.MP_ACCESS_TOKEN,
      ...(options.headers || {}) }
  })
  if (!response.ok) throw new Error('payment_provider_unavailable')
  return response.json()
}

// Called only after durable reservation and fulfillment confirmation.
// Retry MUST use the same local UUID and immutable snapshot; unknown outcome
// is not permission to create a new order or release stock.
export async function createProviderOrder(env, order, items) {
  if (order.inventory_state !== 'held' || order.payment_state !== 'reserved' || !items.length) throw new Error('invalid_order_state')
  const lines = items.map(i => ({ title: i.title, quantity: i.quantity, unit_price: decimalAmount(i.unit_price_minor) }))
  const subtotal = items.reduce((sum,i) => sum + i.quantity * i.unit_price_minor, 0)
  if (subtotal !== order.subtotal_minor || subtotal + order.shipping_minor !== order.total_minor) throw new Error('order_total_mismatch')
  if (order.shipping_minor > 0) lines.push({ title: 'Envío', quantity: 1, unit_price: decimalAmount(order.shipping_minor) })
  const remote = await call(env, api, { method: 'POST', headers: {
    'Content-Type': 'application/json', 'X-Idempotency-Key': order.id
  }, body: JSON.stringify({ type: 'online', processing_mode: 'manual',
    currency: 'ARS', payer: { email: JSON.parse(order.fulfillment_snapshot).email },
    external_reference: order.id, total_amount: decimalAmount(order.total_minor), items: lines,
    config: { online: { success_url: env.COMMERCE_ORIGIN + '/pedido',
      pending_url: env.COMMERCE_ORIGIN + '/pedido', failure_url: env.COMMERCE_ORIGIN + '/pedido',
      auto_return: 'all' } } }) })
  if (!matchesOrder(remote, order, env.MP_SELLER_ID)) throw new Error('payment_order_mismatch')
  return { provider_order_id: remote.id, checkout_url: checkoutUrl(remote.checkout_url) }
}

export async function getProviderOrder(env, id) {
  if (typeof id !== 'string' || !providerId.test(id)) throw new Error('invalid_provider_order')
  const remote = await call(env, api + '/' + encodeURIComponent(id))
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
