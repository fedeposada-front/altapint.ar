import { catalogGate, json, readSmallJson } from '../../../server/commerce/http.js'
import { normalizeCart, quoteCart } from '../../../server/commerce/orders.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (request.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, { Allow: 'POST' })
  if (request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
  let items
  try {
    const body = await readSmallJson(request)
    if (!body || Object.keys(body).length !== 1 || !Object.hasOwn(body,'items')) throw new Error('invalid_cart')
    items = normalizeCart(body.items)
  } catch { return json({ error: 'invalid_cart' }, 400) }
  try {
    const quote = await quoteCart(env.COMMERCE_DB, items)
    // No route to create reservations or payments is exposed in this source-only lot.
    return json({ ...quote, reservable: undefined, checkout_available: false, shipping_minor: null })
  } catch { return json({ error: 'catalog_unavailable' }, 503) }
}
