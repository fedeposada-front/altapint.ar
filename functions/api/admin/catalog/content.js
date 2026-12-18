import { catalogGate, json, logError, readSmallJson } from '../../../../server/commerce/http.js'
import { adminIdentity } from '../../../../server/commerce/access.js'
import { listContent, saveContent, validateContentEdit } from '../../../../server/commerce/content.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (!['GET', 'PUT'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, PUT' })
  // CSRF protection for writes; no cross-origin writes or permissive CORS.
  if (request.method === 'PUT' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
  const admin = await adminIdentity(request, env)
  if (!admin) return json({ error: 'forbidden' }, 403)
  if (request.method === 'GET') {
    try { return json({ products: await listContent(env.COMMERCE_DB) }) }
    catch (error) { logError('admin.content.list', error); return json({ error: 'catalog_unavailable' }, 503) }
  }
  let edit
  try { edit = await readSmallJson(request, 24576) } catch { return json({ error: 'invalid_request' }, 400) }
  if (!validateContentEdit(edit)) return json({ error: 'invalid_request' }, 400)
  try { return json({ product: await saveContent(env.COMMERCE_DB, edit, admin.subject) }) }
  catch (error) {
    if (error.message === 'unknown_sku') return json({ error: 'unknown_sku' }, 404)
    if (error.message === 'content_conflict') return json({ error: 'content_conflict' }, 409)
    logError('admin.content.save', error)
    return json({ error: 'catalog_unavailable' }, 503)
  }
}
