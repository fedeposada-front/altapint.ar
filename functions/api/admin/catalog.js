import { catalogGate, json, logError, readSmallJson } from '../../../server/commerce/http.js'
import { adminIdentity } from '../../../server/commerce/access.js'
import { listCatalog, validateCatalogEdit, editCatalog } from '../../../server/commerce/catalog.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (!['GET','PATCH'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, PATCH' })
  // CSRF protection for mutation; no cross-origin writes or permissive CORS.
  if (request.method === 'PATCH' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
  const admin = await adminIdentity(request, env)
  if (!admin) return json({ error: 'forbidden' }, 403)
  if (request.method === 'GET') {
    try { return json({ products: await listCatalog(env.COMMERCE_DB, true) }) }
    catch (error) { logError('admin.catalog.list', error); return json({ error: 'catalog_unavailable' }, 503) }
  }
  let edit
  try { edit = await readSmallJson(request) } catch { return json({ error: 'invalid_request' }, 400) }
  if (!validateCatalogEdit(edit)) return json({ error: 'invalid_request' }, 400)
  try {
    const row = await editCatalog(env.COMMERCE_DB, edit, admin.subject)
    return row ? json({ product: row }) : json({ error: 'catalog_conflict' }, 409)
  } catch (error) { logError('admin.catalog.edit', error); return json({ error: 'catalog_unavailable' }, 503) }
}
