import { hash, orderItems, reserveOrder } from './orders.js'
import { attachProviderOrder, hasProviderCredentials, prepareProviderCheckout } from './mercadopago.js'

export const validCode = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
const clean = (value, max) => typeof value === 'string' && value.trim().length > 0 &&
  value.trim().length <= max && !/[\u0000-\u001f\u007f]/.test(value)

function checkoutOptions(env) {
  try {
    const options = JSON.parse(env.COMMERCE_FULFILLMENT_OPTIONS)
    if (!Array.isArray(options) || !options.length || options.length > 10) return []
    const ids = new Set()
    return options.map(({ id, method, label, fee_minor, instructions, postal_codes }) => {
      if (typeof id !== 'string' || !/^[a-z0-9-]{1,40}$/.test(id) || ids.has(id) ||
          !clean(label, 100) || !clean(instructions, 300) || !['pickup', 'delivery'].includes(method) ||
          !Number.isSafeInteger(fee_minor) || fee_minor < 0 || fee_minor > 99999999999 ||
          (method === 'delivery' && (!Array.isArray(postal_codes) || !postal_codes.length ||
            postal_codes.length > 1000 || !postal_codes.every(code => typeof code === 'string' && /^[A-Z0-9]{4,8}$/.test(code))))) {
        throw new Error('invalid_fulfillment_config')
      }
      ids.add(id)
      return { id, method, label, fee_minor, instructions, postal_codes }
    })
  } catch { return [] }
}

export function enabledCheckoutOptions(env) {
  if (env.COMMERCE_CHECKOUT_ENABLED !== '1' || !hasProviderCredentials(env) || !env.COMMERCE_CHECKOUT_RATE_SECRET ||
      env.COMMERCE_CHECKOUT_RATE_SECRET.length < 32) return []
  return checkoutOptions(env)
}

function fulfillmentFor(options, body) {
  const option = options.find(({ id }) => id === body.option)
  if (!option || !clean(body.email, 254) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) {
    throw new Error('invalid_order')
  }
  if (option.fee_minor !== body.expected_shipping_minor) throw new Error('stock_or_price_changed')
  const { id, method, label, fee_minor, instructions, postal_codes } = option
  const snapshot = { id, label, instructions, email: body.email.trim() }
  if (method === 'delivery') {
    const postalCode = typeof body.postal_code === 'string' ? body.postal_code.trim().toUpperCase() : ''
    if (!postal_codes.includes(postalCode) || !clean(body.address, 250)) throw new Error('invalid_delivery')
    Object.assign(snapshot, { postal_code: postalCode, address: body.address.trim() })
  }
  return { method, fee_minor, snapshot: JSON.stringify(snapshot) }
}

// Fixed windows bound attempts from a single connection and from all connections.
export async function checkoutAdmission(db, env, request) {
  const ip = request.headers.get('CF-Connecting-IP')
  if (!ip || !env.COMMERCE_CHECKOUT_RATE_SECRET || env.COMMERCE_CHECKOUT_RATE_SECRET.length < 32) return false
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey('raw', encoder.encode(env.COMMERCE_CHECKOUT_RATE_SECRET),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const signed = await crypto.subtle.sign('HMAC', key, encoder.encode(ip))
  const scope = Array.from(new Uint8Array(signed), byte => byte.toString(16).padStart(2, '0')).join('')
  const window = Math.floor(Date.now() / 600000)
  const sql = `INSERT INTO commerce_checkout_limits(scope,window,attempts) VALUES (?,?,1)
    ON CONFLICT(scope) DO UPDATE SET window=excluded.window,
      attempts=CASE WHEN excluded.window>commerce_checkout_limits.window THEN 1 ELSE attempts+1 END
    WHERE excluded.window>commerce_checkout_limits.window OR
      (excluded.window=commerce_checkout_limits.window AND attempts<?)
    RETURNING attempts`
  const recent = await db.prepare('SELECT attempts FROM commerce_checkout_limits WHERE scope = ? AND window = ?').bind(scope, window).first()
  if (recent?.attempts >= 4) return false
  const global = await db.prepare(sql).bind('global', window, 40).first()
  if (!global) return false
  await db.prepare(`DELETE FROM commerce_checkout_limits WHERE scope IN (
    SELECT scope FROM commerce_checkout_limits WHERE window < ? ORDER BY window LIMIT 40)`).bind(window - 1).run()
  return !!await db.prepare(sql).bind(scope, window, 4).first()
}

export async function startCheckout(db, env, options, body, request) {
  if (!body || !validCode(body.idempotency_key) || !validCode(body.tracking_token) ||
      body.tracking_token === body.idempotency_key) throw new Error('invalid_order')
  const fulfillment = fulfillmentFor(options, body)
  const existing = await db.prepare('SELECT id FROM commerce_orders WHERE idempotency_hash = ? AND tracking_hash = ?')
    .bind(await hash(body.idempotency_key), await hash(body.tracking_token)).first()
  if (!existing && !await checkoutAdmission(db, env, request)) throw new Error('checkout_limit')
  // Check the pinned test token and its seller before holding inventory.
  const verifiedCheckout = existing ? null : await prepareProviderCheckout(env)
  const order = await reserveOrder(db, {
    items: body.items, idempotencyKey: body.idempotency_key, trackingToken: body.tracking_token,
    expectedSubtotal: body.expected_subtotal_minor, fulfillment
  })
  if (order.checkout_started_at || order.provider_order_id) return trackCheckout(db, body.tracking_token)

  const createProviderOrder = verifiedCheckout ?? await prepareProviderCheckout(env)
  const items = await orderItems(db, order.id)

  // Claim before sending. A crash or ambiguous provider response leaves a held
  // order for authenticated recovery. Repeating the buyer request never resends POST.
  const claim = await db.prepare(`UPDATE commerce_orders SET checkout_started_at = CURRENT_TIMESTAMP
    WHERE id = ? AND checkout_started_at IS NULL AND provider_order_id IS NULL
      AND payment_state = 'reserved' AND inventory_state = 'held' RETURNING id`).bind(order.id).first()
  if (!claim) return trackCheckout(db, body.tracking_token)
  try {
    const remote = await createProviderOrder(order, items)
    await attachProviderOrder(db, order.id, remote.provider_order_id, remote.checkout_url)
  } catch {
    // The provider may have committed the order. The tracking response remains
    // available while an operator verifies its identity and attaches it remotely.
  }
  return trackCheckout(db, body.tracking_token)
}

export async function trackCheckout(db, token) {
  if (!validCode(token)) return null
  const row = await db.prepare(`SELECT id,currency,total_minor,shipping_minor,fulfillment_method,
    payment_state,fulfillment_state,carrier,tracking_code,return_state,checkout_url
    FROM commerce_orders WHERE tracking_hash = ?`).bind(await hash(token)).first()
  if (!row) return null
  const history = await db.prepare(`SELECT kind,payment_state,fulfillment_state,return_state,created_at
    FROM commerce_order_events WHERE order_id = ? ORDER BY seq DESC LIMIT 20`).bind(row.id).all()
  if (!history.success) throw new Error('tracking_unavailable')
  const { checkout_url, ...order } = row
  return { ...order, events: history.results, checkout_url: order.payment_state === 'pending' ? checkout_url : null }
}

export async function requestReturn(db, token) {
  if (!validCode(token)) return null
  const trackingHash = await hash(token)
  await db.prepare(`UPDATE commerce_orders SET return_state = 'open',
    return_note = 'Solicitud registrada desde el seguimiento privado.',
    ops_actor = 'buyer', ops_revision = ops_revision + 1, updated_at = CURRENT_TIMESTAMP
    WHERE tracking_hash = ? AND payment_state = 'paid' AND inventory_state = 'consumed' AND return_state = 'none'`)
    .bind(trackingHash).run()
  return trackCheckout(db, token)
}
