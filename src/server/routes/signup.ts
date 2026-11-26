import { Hono } from 'hono'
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

const signup = new Hono()

signup.post('/verify', async (c) => {
  const expected = process.env.SIGNUP_CODE
  if (!expected) {
    console.error('SIGNUP_CODE is not set; sign-up is disabled')
    return c.json({ valid: false, error: 'Sign-up is currently disabled' }, 503)
  }

  // Only trust X-Forwarded-For behind a reverse proxy that sets it; otherwise it's spoofable
  const forwarded = process.env.TRUST_PROXY === 'true' ? c.req.header('x-forwarded-for')?.split(',')[0].trim() : undefined
  const ip = forwarded || getConnInfo(c).remote.address || 'unknown'
  if (rateLimited(ip)) {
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
