import { catalogGate, json, logError, readSmallJson } from '../../../../server/commerce/http.js'
import { adminIdentity } from '../../../../server/commerce/access.js'
import { listMedia, moveMedia, removeMedia, uploadMedia, validMediaId, validMediaMove, validMediaQuery } from '../../../../server/commerce/media.js'

const maxBody = 9 * 1024 * 1024

export async function onRequest(context) {
  const blocked = catalogGate(context)
  if (blocked) return blocked
  const { request, env } = context
  if (!['GET', 'POST', 'PATCH', 'DELETE'].includes(request.method)) return json({ error: 'method_not_allowed' }, 405, { Allow: 'GET, POST, PATCH, DELETE' })
  if (request.method !== 'GET' && request.headers.get('origin') !== env.COMMERCE_ORIGIN) return json({ error: 'forbidden' }, 403)
  const admin = await adminIdentity(request, env)
  if (!admin) return json({ error: 'forbidden' }, 403)
  if (!env.MEDIA) return json({ error: 'media_unavailable' }, 503)
  const params = new URL(request.url).searchParams
  try {
    if (request.method === 'GET') return json({ media: await listMedia(env.COMMERCE_DB) })
    if (request.method === 'DELETE') {
      const id = params.get('id')
      if (!validMediaId(id)) return json({ error: 'invalid_request' }, 400)
      return await removeMedia(env.COMMERCE_DB, env.MEDIA, id) ? json({ removed: true }) : json({ error: 'not_found' }, 404)
    }
    if (request.method === 'PATCH') {
      let move
      try { move = await readSmallJson(request) } catch { return json({ error: 'invalid_request' }, 400) }
      if (!validMediaMove(move)) return json({ error: 'invalid_request' }, 400)
      const media = await moveMedia(env.COMMERCE_DB, move, admin.subject)
      return media ? json({ media }) : json({ error: 'not_found' }, 404)
    }
    const query = { sku: params.get('sku'), kind: params.get('kind') }
    const declared = request.headers.get('content-length')
    if (!validMediaQuery(query) || declared === null || !/^\d+$/.test(declared) || Number(declared) > maxBody) return json({ error: 'invalid_request' }, 400)
    const body = new Uint8Array(await request.arrayBuffer())
    return json({ media: await uploadMedia(env.COMMERCE_DB, env.MEDIA, { ...query, body }, admin.subject) }, 201)
  } catch (error) {
    const known = { invalid_request: 400, invalid_file: 415, file_too_large: 413, unknown_sku: 404, media_full: 409, storage_full: 409 }
    if (known[error.message]) return json({ error: error.message }, known[error.message])
    logError('admin.media', error)
    return json({ error: 'media_unavailable' }, 503)
  }
}
