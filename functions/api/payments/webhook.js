import { accessDiagnosticActive, fetchAccessJwks } from '../../../server/commerce/access.js'
import { catalogGate,json } from '../../../server/commerce/http.js'
import { sandboxOrigin } from '../../../server/commerce/mercadopago.js'
import { reconcilePaymentSignal } from '../../../server/commerce/operations.js'
import { signedOrderId,recordPaymentSignal } from '../../../server/commerce/webhook.js'

export async function onRequest(context) {
  const {request,env} = context
  const url = new URL(request.url)
  if (url.origin !== sandboxOrigin || url.pathname !== '/api/payments/webhook') return json({error:'not_found'},404)
  if (request.method !== 'POST') {
    const headers = {Allow:'POST'}
    if (request.method === 'GET' && accessDiagnosticActive(url)) {
      const issuer = 'https://altapint-ar-pages.cloudflareaccess.com'
      try {
        new Request(issuer, {redirect:'error'})
        headers['X-Altapint-Redirect-Error'] = 'supported'
      } catch { headers['X-Altapint-Redirect-Error'] = 'unsupported' }
      try {
        const response = await fetchAccessJwks(issuer)
        const jwks = response.ok ? await response.json() : null
        headers['X-Altapint-Preview-Probe'] = Array.isArray(jwks?.keys) && jwks.keys.length ? 'jwks-ok' : 'jwks-unavailable'
      } catch { headers['X-Altapint-Preview-Probe'] = 'jwks-unavailable' }
    }
    return json({error:'method_not_allowed'},405,headers)
  }
  const id = await signedOrderId(request,env.MP_WEBHOOK_SECRET)
  if (!id) return json({error:'invalid_signature'},401)
  const blocked = catalogGate(context)
  if (blocked) return blocked
  if (env.COMMERCE_OPERATIONS_ENABLED !== '1' || env.COMMERCE_WEBHOOK_ENABLED !== '1') return json({error:'webhook_unavailable'},503)
  try {
    const recorded = await recordPaymentSignal(env.COMMERCE_DB,id)
    // An event before the provider ID was linked must be retried, not lost.
    if (!recorded) return json({error:'order_not_linked'},503)
    if (env.COMMERCE_RECONCILE_ENABLED === '1') {
      await reconcilePaymentSignal(env.COMMERCE_DB, env, recorded.order_id, id, recorded.signal_token)
    }
    return json({received:true})
  } catch { return json({error:'webhook_unavailable'},503) }
}
