import { accessDiagnosticActive } from '../../../server/commerce/access.js'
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
    if (request.method === 'GET' && accessDiagnosticActive(url)) headers['X-Altapint-Preview-Probe'] = 'access-jwt'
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
