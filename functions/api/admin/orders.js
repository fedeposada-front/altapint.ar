import { catalogGate,json,readSmallJson } from '../../../server/commerce/http.js'
import { prepareProviderCheckout } from '../../../server/commerce/mercadopago.js'
import { adminIdentity } from '../../../server/commerce/access.js'
import { validOrderId,validateOperation,listOrders,orderDetail,applyOperation,reconcileOrder,recoverCheckout } from '../../../server/commerce/operations.js'

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const {request,env} = context
  if (env.COMMERCE_OPERATIONS_ENABLED !== '1') return json({error:'operations_unavailable'},503)
  if (!['GET','PATCH'].includes(request.method)) return json({error:'method_not_allowed'},405,{Allow:'GET, PATCH'})
  if (request.method === 'PATCH' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({error:'forbidden'},403)
  const actor = await adminIdentity(request,env)
  if (!actor) return json({error:'forbidden'},403)
  const db = env.COMMERCE_DB
  if (request.method === 'GET') {
    const params = new URL(request.url).searchParams
    if (params.get('verify_payment') === '1') {
      try {
        await prepareProviderCheckout(env)
        return json({sandbox_credentials_verified:true})
      } catch { return json({error:'sandbox_credentials_unverified'},503) }
    }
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
