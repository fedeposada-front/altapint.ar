import { catalogGate,json,readSmallJson } from '../../../server/commerce/http.js'
import { prepareProviderCheckout, sandboxOrigin } from '../../../server/commerce/mercadopago.js'
import { accessDiagnosticActive, adminIdentity } from '../../../server/commerce/access.js'
import { validOrderId,validateOperation,listOrders,orderDetail,applyOperation,reconcileOrder,recoverCheckout } from '../../../server/commerce/operations.js'

export async function onRequest(context) {
  const {request,env} = context
  const url = new URL(request.url)
  if (request.method === 'GET' && url.searchParams.get('verify_payment') === '1') {
    if (url.origin !== sandboxOrigin || url.pathname !== '/api/admin/orders') return json({error:'forbidden'},403)
    let accessStage
    const diagnostic = accessDiagnosticActive(url)
    const actor = await adminIdentity(request, env, diagnostic ? code => { accessStage = code } : undefined)
    if (!actor) {
      if (diagnostic) console.warn('altapint_preview_access_rejected', accessStage)
      return json(diagnostic ? {error:'forbidden', access_stage:accessStage} : {error:'forbidden'},403)
    }
    const checks = {
      catalog_enabled: env.COMMERCE_CATALOG_ENABLED === '1',
      sandbox_origin_matches: env.COMMERCE_ORIGIN === sandboxOrigin,
      database_bound: typeof env.COMMERCE_DB?.prepare === 'function',
      operations_enabled: env.COMMERCE_OPERATIONS_ENABLED === '1',
      webhook_enabled: env.COMMERCE_WEBHOOK_ENABLED === '1',
      checkout_enabled: env.COMMERCE_CHECKOUT_ENABLED === '1',
      reconcile_enabled: env.COMMERCE_RECONCILE_ENABLED === '1'
    }
    try {
      await prepareProviderCheckout(env)
      return json({ ...checks, sandbox_credentials_verified:true })
    } catch { return json({ ...checks, sandbox_credentials_verified:false },503) }
  }
  const blocked = catalogGate(context)
  if (blocked) return blocked
  if (env.COMMERCE_OPERATIONS_ENABLED !== '1') return json({error:'operations_unavailable'},503)
  if (!['GET','PATCH'].includes(request.method)) return json({error:'method_not_allowed'},405,{Allow:'GET, PATCH'})
  if (request.method === 'PATCH' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({error:'forbidden'},403)
  const actor = await adminIdentity(request,env)
  if (!actor) return json({error:'forbidden'},403)
  const db = env.COMMERCE_DB
  if (request.method === 'GET') {
    const params = new URL(request.url).searchParams
    const id = params.get('id')
    const filter = params.get('payment') || ''
    const offset = params.get('offset') || '0'
    if ((id !== null && !validOrderId(id)) || !/^(0|[1-9]\d{0,4})$/.test(offset) || Number(offset)>10000 || (filter && !['reserved','pending','paid','canceled','review'].includes(filter))) return json({error:'invalid_request'},400)
    try {
      if (id) { const detail=await orderDetail(db,id); return detail ? json(detail) : json({error:'not_found'},404) }
      return json(await listOrders(db,{filter,offset:Number(offset)}))
    } catch { return json({error:'operations_unavailable'},503) }
  }
  let body
  try { body = await readSmallJson(request) } catch { return json({error:'invalid_request'},400) }
  if (!validateOperation(body)) return json({error:'invalid_request'},400)
  try {
    if (body.action === 'reconcile') return json(await reconcileOrder(db,env,body.id))
    if (body.action === 'recover_checkout') {
      const order = await recoverCheckout(db, env, body)
      return order ? json(order) : json({ error: 'order_conflict' }, 409)
    }
    const changed = await applyOperation(db,body,actor.subject)
    return changed ? json(await orderDetail(db,body.id)) : json({error:'order_conflict'},409)
  } catch { return json({error:'operations_unavailable'},503) }
}
