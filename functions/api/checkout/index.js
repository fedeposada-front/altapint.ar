import { catalogGate, json, logError, readSmallJson } from '../../../server/commerce/http.js'
import { enabledCheckoutOptions, requestReturn, startCheckout, trackCheckout } from '../../../server/commerce/checkout.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (env.COMMERCE_CHECKOUT_ENABLED !== '1') return json({ error: 'checkout_unavailable' }, 503)
  if (!['GET', 'POST'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, POST' })
  const token = request.headers.get('Authorization')
  try {
    if (token !== null) {
      const code = token.startsWith('Bearer ') ? token.slice(7) : ''
      if (request.method === 'POST' && request.headers.get('Origin') !== env.COMMERCE_ORIGIN) {
        return json({ error: 'forbidden' }, 403)
      }
      const operation = request.method === 'GET' ? trackCheckout : requestReturn
      const order = await operation(env.COMMERCE_DB, code)
      return order ? json(order) : json({ error: 'not_found' }, 404)
    }
    const options = enabledCheckoutOptions(env)
    if (!options.length) return json({ error: 'checkout_unavailable' }, 503)
    if (request.method === 'GET') return json({ options })
    if (request.headers.get('Origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
    let body
    try { body = await readSmallJson(request) } catch { return json({ error: 'invalid_request' }, 400) }
    const order = await startCheckout(env.COMMERCE_DB, env, options, body, request)
    return json(order, order.checkout_url ? 200 : 202)
  } catch (error) {
    if (['invalid_order', 'invalid_delivery', 'invalid_cart'].includes(error.message)) return json({ error: error.message }, 400)
    if (['idempotency_conflict', 'stock_or_price_changed'].includes(error.message)) return json({ error: error.message }, 409)
    if (error.message === 'checkout_limit') return json({ error: 'checkout_limit' }, 429, { 'Retry-After': '600' })
    logError('checkout', error)
    return json({ error: 'checkout_unavailable' }, 503)
  }
}
