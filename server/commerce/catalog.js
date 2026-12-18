// The D1 catalog is the sole authority for prices and inventory after cutover.
const columns = 'sku, currency, price_minor, stock_on_hand, stock_reserved, sales_enabled, revision, updated_at'
const select = 'SELECT ' + columns + ' FROM catalog_skus ORDER BY sku'
const publicSelect = 'SELECT s.sku, s.currency, s.price_minor, s.stock_on_hand, s.stock_reserved, c.name, c.variant, c.category, c.description, c.specs, c.sort_order, c.visible, c.revision AS content_revision FROM catalog_skus s LEFT JOIN catalog_content c ON c.sku = s.sku ORDER BY s.sku'

export function validateCatalogEdit(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  if (keys.length !== 5 || !['sku','price_minor','stock_on_hand','sales_enabled','revision'].every(k => Object.hasOwn(value,k))) return false
  return typeof value.sku === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.sku) && value.sku.length <= 100
    && Number.isSafeInteger(value.price_minor) && value.price_minor >= 1 && value.price_minor <= 99999999999
    && (value.stock_on_hand === null || (Number.isSafeInteger(value.stock_on_hand) && value.stock_on_hand >= 0 && value.stock_on_hand <= 1000000))
    && (value.sales_enabled === 0 || value.sales_enabled === 1)
    && (value.stock_on_hand !== null || value.sales_enabled === 0)
    && Number.isSafeInteger(value.revision) && value.revision >= 0 && value.revision < 9007199254740990
}

import { publicContent } from './content.js'
import { mediaBySku } from './media.js'

export function publicSku(row) {
  const stockStatus = row.stock_on_hand === null ? 'unknown'
    : row.stock_on_hand - row.stock_reserved > 0 ? 'available' : row.stock_reserved > 0 ? 'reserved' : 'out_of_stock'
  return { sku: row.sku, currency: row.currency, price_minor: row.price_minor, stock_status: stockStatus, content: publicContent(row) }
}

export async function listCatalog(db, admin = false) {
  const result = await db.prepare(admin ? select : publicSelect).all()
  if (!result.success || !Array.isArray(result.results)) throw new Error('Catalog query failed')
  if (admin) return result.results
  const media = await mediaBySku(db)
  return result.results.map(row => {
    const sku = publicSku(row)
    return sku.content?.visible ? { ...sku, content: { ...sku.content, media: media.get(row.sku) ?? [] } } : sku
  })
}

// One atomic, parameterized UPDATE. Revisions must also advance on future reservation writes.
// Online sales need a confirmed count; an unknown count may never hide existing reservations.
export async function editCatalog(db, edit, actor) {
  if (!validateCatalogEdit(edit) || typeof actor !== 'string' || !actor || actor.length > 128) throw new Error('Invalid catalog edit')
  const { sku, price_minor, stock_on_hand, sales_enabled, revision } = edit
  const sql = 'UPDATE catalog_skus SET price_minor = ?, stock_on_hand = ?, sales_enabled = ?, revision = revision + 1, updated_at = CURRENT_TIMESTAMP, admin_updated_by = ? '
    + 'WHERE sku = ? AND revision = ? AND ((? IS NULL AND stock_reserved = 0) OR (? IS NOT NULL AND ? >= stock_reserved)) RETURNING ' + columns
  return db.prepare(sql).bind(price_minor, stock_on_hand, sales_enabled, actor, sku, revision, stock_on_hand, stock_on_hand, stock_on_hand).first()
}
