import { serveMedia } from '../../server/commerce/media.js'

// Public files from Workers KV, same origin as the site (CSP img-src / media-src 'self').
export async function onRequest({ request, env, params, waitUntil }) {
  if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
  if (!env.MEDIA) return new Response(null, { status: 503 })
  const key = Array.isArray(params.path) ? params.path.join('/') : String(params.path || '')
  try {
    return await serveMedia(env.MEDIA, key, request, globalThis.caches?.default, waitUntil) ?? new Response(null, { status: 404 })
  } catch { return new Response(null, { status: 503 }) }
}
