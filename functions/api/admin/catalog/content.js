import { catalogGate, json, logError, readSmallJson } from '../../../../server/commerce/http.js'
import { adminIdentity } from '../../../../server/commerce/access.js'
import { createContent, listContent, saveContent, validateContentCreate, validateContentEdit } from '../../../../server/commerce/content.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (!['GET', 'PUT', 'POST'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, PUT, POST' })
  // CSRF protection for writes; no cross-origin writes or permissive CORS.
  if (request.method !== 'GET' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
  const admin = await adminIdentity(request, env)
  if (!admin) return json({ error: 'forbidden' }, 403)
  if (request.method === 'GET') {
    try { return json({ products: await listContent(env.COMMERCE_DB) }) }
    catch (error) { logError('admin.content.list', error); return json({ error: 'catalog_unavailable' }, 503) }
  }
  if (request.method === 'POST') {
    let create
    try { create = await readSmallJson(request, 24576) } catch { return json({ error: 'invalid_request' }, 400) }
    if (!validateContentCreate(create)) return json({ error: 'invalid_request' }, 400)
    try { return json({ product: await createContent(env.COMMERCE_DB, create, admin.subject) }, 201) }
    catch (error) {
      if (error.message === 'sku_exists') return json({ error: 'sku_exists' }, 409)
      if (error.message === 'catalog_full') return json({ error: 'catalog_full' }, 409)
      if (error.message === 'invalid_request') return json({ error: 'invalid_request' }, 400)
      logError('admin.content.create', error)
      return json({ error: 'catalog_unavailable' }, 503)
    }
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
