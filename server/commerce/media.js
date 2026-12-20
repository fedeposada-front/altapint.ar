// Photos and videos in Workers KV (decision of 2026-12-20 in docs/V2-COMMERCE-FOUNDATION.md).
import { logError } from './http.js'

const kinds = { image: { ext: 'webp', max: 2 * 1024 * 1024, type: 'image/webp' }, video: { ext: 'mp4', max: 8 * 1024 * 1024, type: 'video/mp4' } }
const maxPerModel = 30
const maxTotalBytes = 900 * 1000 * 1000 // KV free plan: 1 GB per namespace
const validSku = sku => typeof sku === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(sku) && sku.length <= 100
const validId = id => typeof id === 'string' && /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/.test(id)
const ascii = (bytes, from, to) => String.fromCharCode(...bytes.slice(from, to))

export const mediaUrl = row => '/media/' + row.object_key
export const validMediaKind = kind => Object.hasOwn(kinds, kind)
export const validMediaQuery = ({ sku, kind }) => validSku(sku) && validMediaKind(kind)
export function validMediaMove(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value) && Object.keys(value).length === 2 &&
    validId(value.id) && Number.isSafeInteger(value.sort_order) && value.sort_order >= 0 && value.sort_order <= 99999
}
export const validMediaId = validId

// The type comes from the file's first bytes, not from the header the client sends.
export function mediaMatches(kind, bytes) {
  if (kind === 'image') return bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 12) === 'WEBP'
  return bytes.length >= 12 && ascii(bytes, 4, 8) === 'ftyp'
}

const publicRow = row => ({ id: row.id, sku: row.sku, kind: row.kind, url: mediaUrl(row), sort_order: row.sort_order })

export async function listMedia(db) {
  const result = await db.prepare('SELECT id, sku, kind, object_key, sort_order FROM catalog_media ORDER BY sku, sort_order, created_at').all()
  if (!result.success || !Array.isArray(result.results)) throw new Error('media_unavailable')
  return result.results.map(publicRow)
}

// Public catalog: ordered media per model. A media failure never takes the catalog down.
export async function mediaBySku(db) {
  try {
    const grouped = new Map()
    for (const row of await listMedia(db)) {
      if (!grouped.has(row.sku)) grouped.set(row.sku, [])
      grouped.get(row.sku).push({ url: row.url, kind: row.kind })
    }
    return grouped
  } catch (error) { logError('catalog.media', error); return new Map() }
}

export async function uploadMedia(db, kv, { sku, kind, body }, actor) {
  if (!kv?.put || !validMediaQuery({ sku, kind }) || !(body instanceof Uint8Array) || typeof actor !== 'string' || !actor || actor.length > 128) throw new Error('invalid_request')
  const rule = kinds[kind]
  if (body.length === 0 || body.length > rule.max) throw new Error('file_too_large')
  if (!mediaMatches(kind, body)) throw new Error('invalid_file')
  if (!await db.prepare('SELECT 1 AS known FROM catalog_skus WHERE sku = ?').bind(sku).first()) throw new Error('unknown_sku')
  const stats = await db.prepare('SELECT count(*) AS n, COALESCE(max(sort_order), 0) AS last FROM catalog_media WHERE sku = ?').bind(sku).first()
  if (stats.n >= maxPerModel) throw new Error('media_full')
  const total = await db.prepare('SELECT COALESCE(sum(size_bytes), 0) AS bytes FROM catalog_media').first()
  if (total.bytes + body.length > maxTotalBytes) throw new Error('storage_full')
  const id = crypto.randomUUID()
  const key = 'p/' + sku + '/' + id + '.' + rule.ext
  await kv.put(key, body, { metadata: { type: rule.type, size: body.length } })
  try {
    const row = await db.prepare('INSERT INTO catalog_media (id, sku, kind, object_key, size_bytes, sort_order, admin_updated_by) VALUES (?,?,?,?,?,?,?) RETURNING id, sku, kind, object_key, sort_order')
      .bind(id, sku, kind, key, body.length, stats.last + 10, actor).first()
    return publicRow(row)
  } catch (error) {
    await kv.delete(key).catch(() => {})
    throw error
  }
}

export async function moveMedia(db, move, actor) {
  if (!validMediaMove(move) || typeof actor !== 'string' || !actor || actor.length > 128) throw new Error('invalid_request')
  const row = await db.prepare('UPDATE catalog_media SET sort_order = ?, admin_updated_by = ? WHERE id = ? RETURNING id, sku, kind, object_key, sort_order')
    .bind(move.sort_order, actor, move.id).first()
  return row ? publicRow(row) : null
}

// Removing a photo or video deletes the row and the object (replaceable content, unlike models).
export async function removeMedia(db, kv, id) {
  if (!kv?.delete || !validId(id)) throw new Error('invalid_request')
  const row = await db.prepare('DELETE FROM catalog_media WHERE id = ? RETURNING object_key').bind(id).first()
  if (!row) return false
  await kv.delete(row.object_key).catch(error => logError('media.remove', error))
  return true
}

// Public file reader. KV cannot read ranges, so a range request reads the whole value (max 8 MB) and cuts it.
// The whole file goes to the edge cache so later ranges and visits do not read KV again.
export async function serveMedia(kv, key, request, cache, keep = () => {}) {
  if (!kv?.getWithMetadata || !/^p\/[a-z0-9-]{1,100}\/[a-f0-9-]{36}\.(webp|mp4)$/.test(key)) return null
  const range = request.headers.get('range')
  const match = range && /^bytes=(\d*)-(\d*)$/.exec(range)
  if (range && !match) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */*' } })
  const cached = request.method === 'GET' && cache ? await cache.match(request).catch(() => undefined) : undefined
  if (cached) return cached
  const wantsRange = match && (match[1] !== '' || match[2] !== '')
  const { value, metadata } = await kv.getWithMetadata(key, { type: wantsRange ? 'arrayBuffer' : 'stream', cacheTtl: 60 })
  if (!value) return null
  const size = metadata?.size ?? value.byteLength
  const headers = new Headers({ 'Content-Type': metadata?.type || 'application/octet-stream',
    'Cache-Control': 'public, max-age=31536000, immutable', 'Accept-Ranges': 'bytes', 'X-Content-Type-Options': 'nosniff' })
  if (!wantsRange) {
    headers.set('Content-Length', String(size))
    if (request.method === 'HEAD') { await value.cancel?.(); return new Response(null, { status: 200, headers }) }
    const response = new Response(value, { status: 200, headers })
    if (cache) keep(cache.put(request, response.clone()).catch(error => logError('media.cache', error)))
    return response
  }
  const length = value.byteLength
  const start = match[1] === '' ? Math.max(0, length - Number(match[2])) : Number(match[1])
  const end = match[1] === '' || match[2] === '' ? length - 1 : Math.min(Number(match[2]), length - 1)
  if (start >= length || start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + length } })
  if (cache && request.method === 'GET') {
    const whole = new Headers(headers)
    whole.set('Content-Length', String(length))
    keep(cache.put(new Request(request.url), new Response(value.slice(0), { status: 200, headers: whole })).catch(error => logError('media.cache', error)))
  }
  headers.set('Content-Range', 'bytes ' + start + '-' + end + '/' + length)
  headers.set('Content-Length', String(end - start + 1))
  return new Response(request.method === 'HEAD' ? null : value.slice(start, end + 1), { status: 206, headers })
}
