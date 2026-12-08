// Cloudflare identity-based application JWT, delivered as Cf-Access-Jwt-Assertion.
// https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/authorization-cookie/validating-json/
function bytes(segment) {
  if (!/^[A-Za-z0-9_-]+$/.test(segment)) throw new Error('Invalid encoding')
  return Uint8Array.from(atob(segment.replace(/-/g,'+').replace(/_/g,'/')), c => c.charCodeAt(0))
}
function decode(segment) { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes(segment))) }

// Temporary Preview probe. Remove after diagnosing the authenticated rejection.
export function accessDiagnosticActive(url) {
  return url.searchParams.get('access_diag') === '1' && Date.now() < Date.UTC(2026,11,15)
}

export async function adminIdentity(request, env, onReject) {
  const reject = code => {
    onReject?.(code)
    return null
  }
  const issuer = env.ACCESS_ISSUER
  const audience = env.ACCESS_AUD
  const allowed = String(env.ACCESS_ADMIN_EMAILS || '').split(',').map(v => v.trim().toLowerCase()).filter(Boolean)
  if (typeof issuer !== 'string' || !/^https:\/\/[a-z0-9][a-z0-9-]*\.cloudflareaccess\.com$/.test(issuer)) return reject('config_issuer')
  if (typeof audience !== 'string' || !audience) return reject('config_audience')
  if (!allowed.length) return reject('config_allowlist')

  const token = request.headers.get('cf-access-jwt-assertion')
  if (!token) return reject('assertion_missing')
  let stage = 'assertion_format'
  let jwksDeadline
  try {
    const segments = token.split('.')
    if (token.length > 8192 || segments.length !== 3) return reject(stage)
    const [head, body, sig] = segments
    const header = decode(head), claims = decode(body), signature = bytes(sig)
    if (!header || !claims || typeof header !== 'object' || typeof claims !== 'object') return reject(stage)
    if (header.alg !== 'RS256' || typeof header.kid !== 'string' || !header.kid ||
        header.crit !== undefined || header.b64 !== undefined) return reject('assertion_header')
    if (claims.iss !== issuer) return reject('claim_issuer')
    if (claims.type !== 'app') return reject('claim_type')
    if (!Array.isArray(claims.aud) || !claims.aud.includes(audience)) return reject('claim_audience')
    const now = Math.floor(Date.now() / 1000)
    if (!Number.isSafeInteger(claims.exp) || claims.exp <= now) return reject('claim_exp')
    if (!Number.isSafeInteger(claims.nbf) || claims.nbf > now) return reject('claim_nbf')
    if (!Number.isSafeInteger(claims.iat) || claims.iat > now + 30) return reject('claim_iat')
    if (typeof claims.sub !== 'string' || !claims.sub || claims.sub.length > 128) return reject('claim_subject')
    if (typeof claims.email !== 'string' || !allowed.includes(claims.email.toLowerCase())) return reject('claim_email')

    stage = 'jwks_timeout_setup'
    jwksDeadline = AbortSignal.timeout(5000)
    stage = 'jwks_transport'
    // Older Pages compatibility dates require manual redirects. Never follow Location.
    const response = await fetch(issuer + '/cdn-cgi/access/certs', {
      redirect: 'manual', signal: jwksDeadline, headers: { Accept: 'application/json' }
    })
    if (!response.ok) return reject('jwks_http')
    stage = 'jwks_format'
    const jwks = await response.json()
    if (!Array.isArray(jwks?.keys)) return reject(stage)
    const jwk = jwks.keys.find(k => k?.kid === header.kid && k.kty === 'RSA' && k.alg === 'RS256' && k.use === 'sig')
    if (!jwk) return reject('jwks_key')
    stage = 'jwks_import'
    const key = await crypto.subtle.importKey('jwk', jwk, { name:'RSASSA-PKCS1-v1_5', hash:'SHA-256' }, false, ['verify'])
    stage = 'assertion_signature'
    const valid = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, signature, new TextEncoder().encode(head + '.' + body))
    return valid ? { subject: claims.sub } : reject(stage)
  } catch {
    const fetchingKeys = stage === 'jwks_transport' || stage === 'jwks_format'
    return reject(fetchingKeys && jwksDeadline?.aborted ? 'jwks_timeout' : stage)
  }
}
