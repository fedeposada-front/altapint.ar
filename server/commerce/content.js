// Editable product content (decision of 2026-12-18 in docs/V2-COMMERCE-FOUNDATION.md).
// Own table and own revision: catalog_skus.revision moves with every reservation and would conflict with text edits.
const categories = ['anteojos-de-sol', 'armazones']
const fields = ['sku', 'revision', 'name', 'variant', 'category', 'description', 'specs', 'sort_order', 'visible']

// Plain text only: no angle brackets, no control characters (a description may contain line breaks).
const text = (value, min, max, multiline = false) => typeof value === 'string' && value.length >= min && value.length <= max &&
  !/[<>]/.test(value) && !(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/).test(value) &&
  (min === 0 || value.trim().length > 0)

const exactKeys = (value, keys) => !!value && typeof value === 'object' && !Array.isArray(value) &&
  Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value, key))
const validFields = value => text(value.name, 1, 60) && text(value.variant, 0, 60) && categories.includes(value.category)
  && text(value.description, 0, 2000, true)
  && Array.isArray(value.specs) && value.specs.length <= 30 && value.specs.every(line => text(line, 1, 200))
  && Number.isSafeInteger(value.sort_order) && value.sort_order >= 0 && value.sort_order <= 9999
const validSku = sku => typeof sku === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(sku) && sku.length <= 100

export function validateContentEdit(value) {
  return exactKeys(value, fields) && validSku(value.sku)
    && Number.isSafeInteger(value.revision) && value.revision >= 0 && value.revision < 9007199254740990
    && validFields(value) && typeof value.visible === 'boolean'
}

// A new model is created by name: no client-supplied SKU, visibility or sales flag (it is born hidden, sales off).
const createFields = ['name', 'variant', 'category', 'description', 'specs', 'sort_order', 'price_minor']
export function validateContentCreate(value) {
  return exactKeys(value, createFields) && validFields(value) &&
    Number.isSafeInteger(value.price_minor) && value.price_minor >= 1 && value.price_minor <= 99999999999
}
export const skuFor = ({ name, variant }) => (name + ' ' + variant).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 100).replace(/-+$/, '')

export function contentOf(row) {
  if (row.content_revision === null || row.content_revision === undefined) return null
  return { name: row.name, variant: row.variant, category: row.category, description: row.description,
    specs: JSON.parse(row.specs), sort_order: row.sort_order, visible: row.visible === 1 }
}

// Hidden products reveal nothing; a missing row (null) lets the store fall back to src/data/products.js.
export function publicContent(row) {
  const content = contentOf(row)
  if (!content) return null
  if (!content.visible) return { visible: false }
  return content
}

const columns = 'c.name, c.variant, c.category, c.description, c.specs, c.sort_order, c.visible, c.revision AS content_revision'

export async function listContent(db) {
  const result = await db.prepare('SELECT s.sku, ' + columns + ' FROM catalog_skus s LEFT JOIN catalog_content c ON c.sku = s.sku ORDER BY s.sku').all()
  if (!result.success || !Array.isArray(result.results)) throw new Error('content_unavailable')
  return result.results.map(row => ({ sku: row.sku, revision: row.content_revision ?? 0, content: contentOf(row) }))
}

async function readContent(db, sku) {
  const row = await db.prepare('SELECT s.sku, ' + columns + ' FROM catalog_skus s LEFT JOIN catalog_content c ON c.sku = s.sku WHERE s.sku = ?').bind(sku).first()
  return row ? { sku: row.sku, revision: row.content_revision ?? 0, content: contentOf(row) } : null
}

// One atomic statement: revision 0 creates the row, any other revision must still be current.
export async function saveContent(db, edit, actor) {
  if (!validateContentEdit(edit) || typeof actor !== 'string' || !actor || actor.length > 128) throw new Error('invalid_request')
  if (!await db.prepare('SELECT 1 AS known FROM catalog_skus WHERE sku = ?').bind(edit.sku).first()) throw new Error('unknown_sku')
  const values = [edit.name, edit.variant, edit.category, edit.description, JSON.stringify(edit.specs), edit.sort_order, edit.visible ? 1 : 0, actor]
  const saved = edit.revision === 0
    ? await db.prepare('INSERT INTO catalog_content (sku, name, variant, category, description, specs, sort_order, visible, admin_updated_by) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT(sku) DO NOTHING RETURNING sku')
        .bind(edit.sku, ...values).first()
    : await db.prepare('UPDATE catalog_content SET name = ?, variant = ?, category = ?, description = ?, specs = ?, sort_order = ?, visible = ?, admin_updated_by = ?, revision = revision + 1, updated_at = CURRENT_TIMESTAMP WHERE sku = ? AND revision = ? RETURNING sku')
        .bind(...values, edit.sku, edit.revision).first()
  if (!saved) throw new Error('content_conflict')
  return readContent(db, edit.sku)
}

const maxModels = 100

// Never deletes: removing a model is hiding it. The SKU row and its content row are inserted in one transaction.
export async function createContent(db, create, actor) {
  if (!validateContentCreate(create) || typeof actor !== 'string' || !actor || actor.length > 128) throw new Error('invalid_request')
  const sku = skuFor(create)
  if (!validSku(sku)) throw new Error('invalid_request')
  const count = await db.prepare('SELECT count(*) AS n FROM catalog_skus').first()
  if (count.n >= maxModels) throw new Error('catalog_full')
  try {
    const result = await db.batch([
      db.prepare('INSERT INTO catalog_skus (sku, price_minor, admin_updated_by) VALUES (?, ?, ?)').bind(sku, create.price_minor, actor),
      db.prepare('INSERT INTO catalog_content (sku, name, variant, category, description, specs, sort_order, visible, admin_updated_by) VALUES (?,?,?,?,?,?,?,0,?)')
        .bind(sku, create.name, create.variant, create.category, create.description, JSON.stringify(create.specs), create.sort_order, actor)
    ])
    if (!Array.isArray(result) || result.some(r => !r.success)) throw new Error('create_failed')
  } catch (error) {
    if (await db.prepare('SELECT 1 AS known FROM catalog_skus WHERE sku = ?').bind(sku).first()) throw new Error('sku_exists')
    throw error
  }
  return readContent(db, sku)
}
