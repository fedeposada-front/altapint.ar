import { catalogGate, json, logError } from '../../server/commerce/http.js'
import { listCatalog } from '../../server/commerce/catalog.js'
import { reconcileStaleOrders } from '../../server/commerce/mercadopago.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  if (context.request.method !== 'GET') return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET' })
  // Free expired holds even if nobody opens the admin panel; never delays the response.
  context.waitUntil(reconcileStaleOrders(context.env.COMMERCE_DB, context.env).catch(error => logError('catalog.sweep', error)))
  try { return json({ products: await listCatalog(context.env.COMMERCE_DB) }) }
  catch (error) { logError('catalog', error); return json({ error: 'catalog_unavailable' }, 503) }
}
