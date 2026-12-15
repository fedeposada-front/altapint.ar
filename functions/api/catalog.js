import { catalogGate, json } from '../../server/commerce/http.js'
import { listCatalog } from '../../server/commerce/catalog.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  if (context.request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET' })
  try { return json({ products: await listCatalog(context.env.COMMERCE_DB) }) }
  catch { return json({ error: 'catalog_unavailable' }, 503) }
}
