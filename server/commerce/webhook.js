// Only signed Orders events are accepted. The payload is not payment evidence.
// Official HMAC manifest: id:<data.id>;request-id:<x-request-id>;ts:<ts>;
export async function signedOrderId(request,secret,now = Date.now()) {
  try {
    if (typeof secret !== 'string' || !secret || secret.length > 512) return null
    const ids = new URL(request.url).searchParams.getAll('data.id')
    if (ids.length !== 1 || !/^ORD[A-Z0-9]{5,80}$/i.test(ids[0])) return null
    const rawId = ids[0]
    const requestId = request.headers.get('x-request-id')
    const signature = request.headers.get('x-signature')
    if (!requestId || !/^[A-Za-z0-9_-]{1,200}$/.test(requestId) || !signature || signature.length > 256) return null
    const parts = signature.split(',').map(v => v.trim().split('='))
    if (parts.length !== 2 || parts.some(p => p.length !== 2) || new Set(parts.map(p=>p[0])).size !== 2) return null
    const values = Object.fromEntries(parts)
    if (!/^\d{10}(?:\d{3})?$/.test(values.ts || '') || !/^[0-9a-f]{64}$/i.test(values.v1 || '')) return null
    const timestamp = Number(values.ts) * (values.ts.length === 10 ? 1000 : 1)
    if (Math.abs(now - timestamp) > 300000) return null
    const encoder = new TextEncoder()
    const key = await crypto.subtle.importKey('raw',encoder.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['verify'])
    const bytes = Uint8Array.from(values.v1.match(/../g),v=>parseInt(v,16))
    // The simulator signs the original ID. Other deliveries can use lowercase.
    const lowercaseId = rawId.toLowerCase()
    const signedIds = rawId === lowercaseId ? [rawId] : [rawId, lowercaseId]
    const manifestSuffix = ';request-id:' + requestId + ';ts:' + values.ts + ';'
    for (const id of signedIds) {
      const manifest = 'id:' + id + manifestSuffix
      if (await crypto.subtle.verify('HMAC',key,bytes,encoder.encode(manifest))) return rawId.toUpperCase()
    }
    return null
  } catch { return null }
}
export async function recordPaymentSignal(db,providerId) {
  // Coalesce by linked order, never store arbitrary bodies or signatures.
  return db.prepare('INSERT INTO commerce_payment_signals (order_id,signal_token) SELECT id,? FROM commerce_orders WHERE provider_order_id = ? ON CONFLICT(order_id) DO UPDATE SET signal_token = excluded.signal_token,received_at = CURRENT_TIMESTAMP RETURNING order_id,signal_token').bind(crypto.randomUUID(),providerId).first()
}
