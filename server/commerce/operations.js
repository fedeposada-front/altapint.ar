import { sendOrderConfirmation } from './email.js'
import { attachProviderOrder, getProviderOrder, matchesOrder, reconcileProviderOrder } from './mercadopago.js'

const fields = 'id,currency,subtotal_minor,shipping_minor,total_minor,fulfillment_method,payment_state,inventory_state,fulfillment_state,provider_order_id,created_at,updated_at,ops_revision,carrier,tracking_code,return_state,return_note,checkout_started_at'
// Production has no migration table (applied through the API): this reports which late migrations exist.
export async function schemaStatus(db) {
  try {
    const result = await db.prepare("SELECT name FROM pragma_table_info('commerce_orders')").all()
    const columns = new Set(result.results.map(row => row.name))
    const found = await db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('catalog_content', 'catalog_media')").all()
    const tables = new Set(found.results.map(row => row.name))
    return { checkout_0005: columns.has('checkout_started_at'), confirmation_email_0006: columns.has('confirmation_email_at'), catalog_content_0007: tables.has('catalog_content'), catalog_media_0008: tables.has('catalog_media') }
  } catch { return null }
}
export const validOrderId = id => typeof id === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)
const paymentStates = ['reserved','pending','paid','canceled','review']
const clean = (v,max) => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= max && !/[\u0000-\u001f\u007f]/.test(v)
const exact = (obj,keys) => !!obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).length === keys.length && keys.every(k => Object.hasOwn(obj,k))

export function validateOperation(body) {
  if (!body || !validOrderId(body.id)) return false
  if (body.action === 'recover_checkout') return exact(body,['id','action','provider_order_id']) &&
    typeof body.provider_order_id === 'string' && /^ORD[A-Z0-9]{5,80}$/i.test(body.provider_order_id)
  if (body.action === 'reconcile') return exact(body,['id','action'])
  if (!Number.isSafeInteger(body.revision) || body.revision < 0 || body.revision >= 9007199254740990) return false
  const common = ['id','action','revision']
  if (body.action === 'prepare' || body.action === 'fulfill') return exact(body,common)
  if (body.action === 'tracking') return exact(body,[...common,'carrier','tracking_code']) && clean(body.carrier,80) && clean(body.tracking_code,120)
  if (body.action === 'open_return' || body.action === 'close_return') return exact(body,[...common,'note']) && clean(body.note,500)
  return false
}

export async function listOrders(db, { filter = '', offset = 0 } = {}) {
  if (filter && !paymentStates.includes(filter)) throw new Error('invalid_filter')
  if (!Number.isSafeInteger(offset) || offset < 0 || offset > 10000) throw new Error('invalid_offset')
  const where = filter ? 'WHERE payment_state = ? ' : ''
  const args = filter ? [filter,31,offset] : [31,offset]
  const result = await db.prepare('SELECT ' + fields + ', EXISTS(SELECT 1 FROM commerce_payment_signals s WHERE s.order_id = commerce_orders.id) AS payment_signal FROM commerce_orders ' + where + 'ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?').bind(...args).all()
  if (!result.success || !Array.isArray(result.results)) throw new Error('orders_unavailable')
  return { orders: result.results.slice(0,30), next_offset: result.results.length > 30 && offset + 30 <= 10000 ? offset + 30 : null }
}
export async function orderDetail(db,id) {
  if (!validOrderId(id)) throw new Error('invalid_order')
  const row = await db.prepare('SELECT ' + fields + ',fulfillment_snapshot, EXISTS(SELECT 1 FROM commerce_payment_signals s WHERE s.order_id = commerce_orders.id) AS payment_signal FROM commerce_orders WHERE id = ?').bind(id).first()
  if (!row) return null
  const items = await db.prepare('SELECT sku,title,quantity,unit_price_minor FROM commerce_order_items WHERE order_id = ? ORDER BY sku').bind(id).all()
  const events = await db.prepare('SELECT seq,kind,payment_state,inventory_state,fulfillment_state,return_state,created_at FROM commerce_order_events WHERE order_id = ? ORDER BY seq DESC LIMIT 50').bind(id).all()
  if (!items.success || !events.success || !Array.isArray(items.results) || !Array.isArray(events.results)) throw new Error('orders_unavailable')
  return { order:row, items:items.results, events:events.results }
}

// No admin operation can change a payment state, release stock or issue a refund.
export async function applyOperation(db,body,actor) {
  if (!validateOperation(body) || body.action === 'reconcile' || !clean(actor,128)) throw new Error('invalid_operation')
  const paid = "payment_state = 'paid' AND inventory_state = 'consumed' AND return_state = 'none' AND NOT EXISTS(SELECT 1 FROM commerce_payment_signals WHERE order_id = commerce_orders.id)"
  let set, guard, values = []
  switch (body.action) {
    case 'prepare':
      set = "fulfillment_state = 'processing'"; guard = paid + " AND fulfillment_state = 'unfulfilled'"; break
    case 'fulfill':
      set = "fulfillment_state = 'fulfilled'"; guard = paid + " AND fulfillment_state = 'processing' AND (fulfillment_method = 'pickup' OR (carrier IS NOT NULL AND tracking_code IS NOT NULL))"; break
    case 'tracking':
      set = 'carrier = ?, tracking_code = ?'; values = [body.carrier.trim(),body.tracking_code.trim()]; guard = paid + " AND fulfillment_method = 'delivery' AND fulfillment_state IN ('processing','fulfilled')"; break
    case 'open_return':
      set = "return_state = 'open', return_note = ?"; values = [body.note.trim()]; guard = "inventory_state = 'consumed' AND return_state = 'none'"; break
    case 'close_return':
      set = "return_state = 'closed', return_note = ?"; values = [body.note.trim()]; guard = "return_state = 'open'"; break
    default: throw new Error('invalid_operation')
  }
  const sql = 'UPDATE commerce_orders SET ' + set + ',ops_actor = ?,ops_revision = ops_revision + 1,updated_at = CURRENT_TIMESTAMP WHERE id = ? AND ops_revision = ? AND ' + guard + ' RETURNING id'
  return db.prepare(sql).bind(...values,actor,body.id,body.revision).first()
}

export async function reconcileOrder(db,env,id) {
  if (!validOrderId(id) || env.COMMERCE_RECONCILE_ENABLED !== '1') throw new Error('reconciliation_disabled')
  const row = await db.prepare('SELECT provider_order_id FROM commerce_orders WHERE id = ?').bind(id).first()
  if (!row?.provider_order_id) throw new Error('provider_not_linked')
  const signal = await db.prepare('SELECT signal_token FROM commerce_payment_signals WHERE order_id = ?').bind(id).first()
  await reconcilePaymentSignal(db, env, id, row.provider_order_id, signal?.signal_token)
  return orderDetail(db,id)
}

export async function reconcilePaymentSignal(db, env, id, providerId, signalToken) {
  await reconcileProviderOrder(db, env, providerId)
  // The confirmation email never decides whether the payment signal succeeds.
  await sendOrderConfirmation(db, env, id).catch(() => {})
  // A newer signal arriving while GET is in flight must not be removed.
  if (signalToken) await db.prepare('DELETE FROM commerce_payment_signals WHERE order_id = ? AND signal_token = ?').bind(id,signalToken).run()
}

// Administrators supply an ID found in the provider account. The authenticated
// provider read must identify this exact held order before it can be linked.
export async function recoverCheckout(db, env, { id, provider_order_id: providerId }) {
  if (env.COMMERCE_RECONCILE_ENABLED !== '1') throw new Error('reconciliation_disabled')
  const order = await db.prepare('SELECT * FROM commerce_orders WHERE id = ? AND checkout_started_at IS NOT NULL')
    .bind(id).first()
  if (!order || (order.provider_order_id && order.provider_order_id !== providerId)) return null
  if (!order.provider_order_id) {
    const remote = await getProviderOrder(env, providerId)
    if (!matchesOrder(remote, order, env.MP_SELLER_ID)) return null
    const attached = await attachProviderOrder(db, id, providerId, remote.checkout_url ?? null)
    if (!attached) return null
  }
  return reconcileOrder(db, env, id)
}
