import { PRODUCTS } from '../../src/data/products.js'

// src/data/products.js is only a title fallback for models without a content row; catalog_skus decides which models exist.
const titles = new Map(PRODUCTS.map(p => [p.id, p.title]))
const maxQuantity = 10
const maxLines = 12

export function normalizeCart(items) {
  if (!Array.isArray(items) || items.length < 1 || items.length > maxLines) throw new Error('invalid_cart')
  const seen = new Set()
  const normalized = items.map(item => {
    if (!item || typeof item !== 'object' || Array.isArray(item) ||
      Object.keys(item).length !== 2 || !Object.hasOwn(item, 'sku') || !Object.hasOwn(item, 'quantity') ||
      typeof item.sku !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.sku) || item.sku.length > 100 ||
      seen.has(item.sku) || !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 || item.quantity > maxQuantity) throw new Error('invalid_cart')
    seen.add(item.sku)
    return { sku: item.sku, quantity: item.quantity }
  })
  return normalized.sort((a,b) => a.sku.localeCompare(b.sku))
}

export async function quoteCart(db, items) {
  const cart = normalizeCart(items)
  const result = await db.prepare('SELECT s.sku, s.currency, s.price_minor, s.stock_on_hand, s.stock_reserved, s.sales_enabled, c.name, c.variant, c.visible FROM catalog_skus s LEFT JOIN catalog_content c ON c.sku = s.sku WHERE s.sku IN (' + cart.map(() => '?').join(',') + ')').bind(...cart.map(i => i.sku)).all()
  if (!result.success || !Array.isArray(result.results)) throw new Error('catalog_unavailable')
  const rows = new Map(result.results.map(row => [row.sku,row]))
  // The database decides which models exist; an unknown SKU is rejected like a malformed cart.
  if (cart.some(item => !rows.has(item.sku))) throw new Error('invalid_cart')
  const lines = cart.map(item => {
    const row = rows.get(item.sku)
    // A hidden product (visible = 0) cannot be bought even with a direct link.
    const known = row?.currency === 'ARS' && Number.isSafeInteger(row.price_minor) && row.price_minor > 0 && row.visible !== 0
    const title = row.name ? (row.variant ? row.name + ' — ' + row.variant : row.name) : titles.get(item.sku) ?? item.sku
    const available = known && row.stock_on_hand !== null && row.stock_on_hand - row.stock_reserved >= item.quantity
    return { ...item, title, unit_price_minor: known ? row.price_minor : null,
      line_total_minor: known ? row.price_minor * item.quantity : null,
      status: !known ? 'unavailable' : row.stock_on_hand === null ? 'unknown_stock' : !available ? (row.stock_reserved > 0 ? 'reserved' : 'insufficient_stock') : row.sales_enabled !== 1 ? 'sales_disabled' : 'available' }
  })
  const subtotal = lines.every(l => l.line_total_minor !== null) ? lines.reduce((sum,l) => sum + l.line_total_minor,0) : null
  return { currency: 'ARS', lines, subtotal_minor: subtotal, reservable: lines.every(l => l.status === 'available') && Number.isSafeInteger(subtotal) }
}

export async function hash(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2,'0')).join('')
}

// Internal service only. Call with an authorized, server-calculated fulfillment
// option, never a price or shipping fee taken from a client.
export async function reserveOrder(db, { items, idempotencyKey, expectedSubtotal, fulfillment, trackingToken }) {
  const cart = normalizeCart(items)
  if (typeof idempotencyKey !== 'string' || !/^[a-f0-9]{64}$/.test(idempotencyKey) ||
      !Number.isSafeInteger(expectedSubtotal) || expectedSubtotal < 1 ||
      !fulfillment || !['pickup','delivery'].includes(fulfillment.method) ||
      !Number.isSafeInteger(fulfillment.fee_minor) || fulfillment.fee_minor < 0 || fulfillment.fee_minor > 99999999999 ||
      typeof fulfillment.snapshot !== 'string' || !fulfillment.snapshot || fulfillment.snapshot.length > 4096) throw new Error('invalid_order')
  if (trackingToken !== undefined && (typeof trackingToken !== 'string' || !/^[a-f0-9]{64}$/.test(trackingToken))) throw new Error('invalid_order')
  const trackingHash = trackingToken === undefined ? null : await hash(trackingToken)
  const idempotencyHash = await hash(idempotencyKey)
  const requestHash = await hash(JSON.stringify([cart,expectedSubtotal,fulfillment.method,fulfillment.fee_minor,fulfillment.snapshot]))
  const existing = () => db.prepare('SELECT * FROM commerce_orders WHERE idempotency_hash = ?').bind(idempotencyHash).first()
  function same(row) {
    if (row.request_hash !== requestHash || row.tracking_hash !== trackingHash) throw new Error('idempotency_conflict')
    return row
  }
  const found = await existing()
  if (found) return same(found)
  const quote = await quoteCart(db, cart)
  if (!quote.reservable || quote.subtotal_minor !== expectedSubtotal) {
    const winner = await existing()
    if (winner) return same(winner)
    throw new Error('stock_or_price_changed')
  }
  const id = crypto.randomUUID()
  const total = quote.subtotal_minor + fulfillment.fee_minor
  if (!Number.isSafeInteger(total)) throw new Error('invalid_total')
  const statements = [
    db.prepare('INSERT INTO commerce_orders (id,idempotency_hash,request_hash,subtotal_minor,shipping_minor,total_minor,fulfillment_method,fulfillment_snapshot,tracking_hash) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(id,idempotencyHash,requestHash,quote.subtotal_minor,fulfillment.fee_minor,total,fulfillment.method,fulfillment.snapshot,trackingHash),
    ...quote.lines.map(line => db.prepare('INSERT INTO commerce_order_items (order_id,sku,title,quantity,unit_price_minor) VALUES (?,?,?,?,?)')
      .bind(id,line.sku,line.title,line.quantity,line.unit_price_minor))
  ]
  try {
    const result = await db.batch(statements)
    if (!Array.isArray(result) || result.some(r => !r.success)) throw new Error('reservation_failed')
  } catch (error) {
    // A concurrent retry may have committed the same key. Otherwise no partial reservation.
    const winner = await existing()
    if (winner) return same(winner)
    throw error
  }
  const saved = await existing()
  if (!saved) throw new Error('reservation_unconfirmed')
  return same(saved)
}

export async function orderItems(db, id) {
  const result = await db.prepare('SELECT sku,title,quantity,unit_price_minor FROM commerce_order_items WHERE order_id = ? ORDER BY sku').bind(id).all()
  if (!result.success || !result.results?.length) throw new Error('order_items_unavailable')
  return result.results
}
