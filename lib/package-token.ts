import crypto from 'crypto'

/**
 * Pase temporal para abrir los paquetes interactivos de un curso (por ejemplo, English for My Classroom).
 * Va en la ruta de la página, así que también lo llevan sus audios, videos y enlaces relativos.
 */
const secret = () => process.env.PACKAGE_TOKEN_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || ''

const b64 = (buf: Buffer) => buf.toString('base64url')

export function issuePackageToken(userId: string, pkg: string, ttlSeconds = 6 * 3600): string | null {
  const key = secret()
  if (!key) return null
  const payload = b64(Buffer.from(JSON.stringify({ u: userId, p: pkg, e: Math.floor(Date.now() / 1000) + ttlSeconds })))
  const sig = b64(crypto.createHmac('sha256', key).update(payload).digest()).slice(0, 32)
  return `${payload}.${sig}`
}

export function verifyPackageToken(token: string, pkg: string): { userId: string } | null {
  const key = secret()
  if (!key || !token || token.length > 400) return null
  const [payload, sig] = token.split('.')
  if (!payload || !sig) return null
  const expected = b64(crypto.createHmac('sha256', key).update(payload).digest()).slice(0, 32)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString())
    if (data.p !== pkg || typeof data.e !== 'number' || data.e < Date.now() / 1000) return null
    return { userId: String(data.u) }
  } catch {
    return null
  }
}
