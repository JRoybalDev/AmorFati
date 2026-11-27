import { Hono, type Context } from 'hono'
import { getConnInfo } from 'hono/bun'
import { timingSafeEqual } from 'node:crypto'

// Checks the sign-up access code on the server so it never ships in the browser bundle.

const WINDOW_MS = 15 * 60 * 1000
const MAX_ATTEMPTS = 10
const attempts = new Map<string, { count: number; resetAt: number }>()

function rateLimited(key: string) {
  const now = Date.now()
  const entry = attempts.get(key)
  if (!entry || entry.resetAt < now) {
    attempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    return false
  }
  entry.count++
  return entry.count > MAX_ATTEMPTS
}

function codesMatch(given: string, expected: string) {
  const a = Buffer.from(given)
  const b = Buffer.from(expected)
  return a.length === b.length && timingSafeEqual(a, b)
}

function clientIp(c: Context) {
  const forwarded = c.req.header('x-forwarded-for')?.split(',')[0].trim()
  // On Vercel the platform sets these headers and overwrites client-supplied values
  if (process.env.VERCEL) return c.req.header('x-real-ip') || forwarded || 'unknown'
  // Elsewhere X-Forwarded-For is only trustworthy behind a reverse proxy that sets it
  if (process.env.TRUST_PROXY === 'true' && forwarded) return forwarded
  try {
    // Requires running under Bun.serve (the app is passed the server as its env)
    return getConnInfo(c).remote.address || 'unknown'
  } catch {
    return 'unknown'
  }
}

const signup = new Hono()

signup.post('/verify', async (c) => {
  // NEXT_PUBLIC_SIGNUP_CODE is the legacy name from the Next.js deployment; it's only read on the server now
  const expected = process.env.SIGNUP_CODE ?? process.env.NEXT_PUBLIC_SIGNUP_CODE
  if (!expected) {
    console.error('SIGNUP_CODE is not set; sign-up is disabled')
    return c.json({ valid: false, error: 'Sign-up is currently disabled' }, 503)
  }

  if (rateLimited(clientIp(c))) {
    return c.json({ valid: false, error: 'Too many attempts. Try again later.' }, 429)
  }

  const body = await c.req.json().catch(() => ({}))
  const code = typeof body.code === 'string' ? body.code : ''

  if (!codesMatch(code, expected)) {
    return c.json({ valid: false, error: 'Invalid access code' }, 401)
  }
  return c.json({ valid: true })
})

export default signup
