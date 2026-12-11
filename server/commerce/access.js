// Narrow verifier for Cloudflare Access identity-based application JWTs.
// Official format: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/application-token/
// Signing keys: https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
function bytes(segment) {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error('Invalid encoding')
  return Uint8Array.from(atob(segment.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0))
}
function decode(segment) { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes(segment))) }

export async function adminIdentity(request, env) {
  try {
    const issuer = env.ACCESS_ISSUER
    const audience = env.ACCESS_AUD
    const allowed = String(env.ACCESS_ADMIN_EMAILS || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean)
    if (typeof issuer !== 'string' || !/^https:\/\/[a-z0-9][a-z0-9-]*\.cloudflareaccess\.com$/.test(issuer)
        || typeof audience !== 'string' || !audience || !allowed.length) return null
    const token = request.headers.get('cf-access-jwt-assertion')
    if (!token || token.length > 8192) return null
    const segments = token.split('.')
    if (segments.length !== 3) return null
    const [head, body, sig] = segments
    const header = decode(head), claims = decode(body)
    if (!header || !claims || header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid || header.crit !== undefined || header.b64 !== undefined) return null
    const now = Math.floor(Date.now() / 1000)
    if (claims.iss !== issuer || claims.type !== 'app'
        || !Array.isArray(claims.aud) || !claims.aud.includes(audience)
        || !Number.isSafeInteger(claims.exp) || claims.exp <= now
        || !Number.isSafeInteger(claims.nbf) || claims.nbf > now
        || !Number.isSafeInteger(claims.iat) || claims.iat > now + 30
        || typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128
        || typeof claims.email !== 'string' || !allowed.includes(claims.email.toLowerCase())) return null
    // Never use a key URL or algorithm supplied by the incoming token.
    // Pages can reject redirect: 'error' on older compatibility settings.
    // Manual mode never follows Location, and non-2xx responses fail closed.
    const response = await fetch(issuer + '/cdn-cgi/access/certs', {
      redirect: 'manual', signal: AbortSignal.timeout(5000), headers: { Accept: 'application/json' }
    })
    if (!response.ok) return null
    const jwks = await response.json()
    if (!Array.isArray(jwks?.keys)) return null
    const jwk = jwks.keys.find(k => k?.kid === header.kid && k.kty === 'RSA' && k.alg === 'RS256' && k.use === 'sig')
    if (!jwk) return null
    const key = await crypto.subtle.importKey('jwk', jwk, { name:'RSASSA-PKCS1-v1_5', hash:'SHA-256' }, false, ['verify'])
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(sig), new TextEncoder().encode(head + '.' + body))
    return valid ? { subject: claims.sub } : null
  } catch { return null }
}
