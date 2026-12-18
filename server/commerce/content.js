// Editable product content (decision of 2026-12-18 in docs/V2-COMMERCE-FOUNDATION.md).
// Own table and own revision: catalog_skus.revision moves with every reservation and would conflict with text edits.
const categories = ['anteojos-de-sol', 'armazones']
const fields = ['sku', 'revision', 'name', 'variant', 'category', 'description', 'specs', 'sort_order', 'visible']

// Plain text only: no angle brackets, no control characters (a description may contain line breaks).
const text = (value, min, max, multiline = false) => typeof value === 'string' && value.length >= min && value.length <= max &&
  !/[<>]/.test(value) && !(multiline ? /[\u0000-\u0009\u000b-\u001f\u007f]/ : /[\u0000-\u001f\u007f]/).test(value) &&
  (min === 0 || value.trim().length > 0)

export function validateContentEdit(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  const keys = Object.keys(value)
  if (keys.length !== fields.length || !fields.every(key => Object.hasOwn(value, key))) return false
  return typeof value.sku === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.sku) && value.sku.length <= 100
    && Number.isSafeInteger(value.revision) && value.revision >= 0 && value.revision < 9007199254740990
    && text(value.name, 1, 60) && text(value.variant, 0, 60) && categories.includes(value.category)
    && text(value.description, 0, 2000, true)
    && Array.isArray(value.specs) && value.specs.length <= 30 && value.specs.every(line => text(line, 1, 200))
    && Number.isSafeInteger(value.sort_order) && value.sort_order >= 0 && value.sort_order <= 9999
    && typeof value.visible === 'boolean'
}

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
