// Operational log: error code only, never request bodies, emails, addresses or tokens.
export function logError(scope, error) { console.error(scope, error?.message ?? 'unknown') }

export function json(data, status = 200, extra = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra } })
}

// Explicit server-side opt-in, correct origin and binding. No activation by deployment alone.
export function catalogGate({ request, env }) {
  if (env.COMMERCE_CATALOG_ENABLED !== '1' || !env.COMMERCE_DB
      || typeof env.COMMERCE_ORIGIN !== 'string' || !env.COMMERCE_ORIGIN.startsWith('https://')
      || new URL(request.url).origin !== env.COMMERCE_ORIGIN) {
    return json({ error: 'catalog_unavailable' }, 503)
  }
  return null
}

export async function readSmallJson(request, maxBytes = 4096) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '') || !request.body) throw new Error('Invalid content type')
  const declared = request.headers.get('content-length')
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) throw new Error('Invalid content length')
  const reader = request.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let count = 0, value = ''
  try {
    while (true) {
      const { done, value: chunk } = await reader.read()
      if (done) break
      count += chunk.byteLength
      if (count > maxBytes) { await reader.cancel(); throw new Error('Body too large') }
      value += decoder.decode(chunk, { stream: true })
    }
    return JSON.parse(value + decoder.decode())
  } finally { reader.releaseLock() }
}
