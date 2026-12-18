import { catalogGate, json, logError, readSmallJson } from '../../../server/commerce/http.js'
import { enabledCheckoutOptions } from '../../../server/commerce/checkout.js'
import { normalizeCart, quoteCart } from '../../../server/commerce/orders.js'
import { reconcileStaleOrders } from '../../../server/commerce/mercadopago.js'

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
    try { await reconcileStaleOrders(env.COMMERCE_DB, env) } catch (error) { logError('quote.sweep', error) }
    const quote = await quoteCart(env.COMMERCE_DB, items)
    const { reservable, ...totals } = quote
    return json({ ...totals, checkout_available: reservable && enabledCheckoutOptions(env).length > 0, shipping_minor: null })
  } catch (error) {
    if (error.message === 'invalid_cart') return json({ error: 'invalid_cart' }, 400)
    logError('quote', error)
    return json({ error: 'catalog_unavailable' }, 503)
  }
}
