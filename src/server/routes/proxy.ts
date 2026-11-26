import { Hono } from 'hono'

// Only these hosts may be proxied. The proxy attaches ARCON_API_KEY, so it must never
// forward requests (or follow redirects) to anywhere else.
const ALLOWED_HOSTS = new Set(
  (process.env.ARCON_PROXY_HOSTS ?? 'arcon-api.duckdns.org')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
)

const proxy = new Hono()

proxy.get('/', async (c) => {
  const raw = c.req.query('url')
  if (!raw) return c.text('Missing url parameter', 400)

  let url: URL
  try {
    url = new URL(raw.replace(/^http:\/\//, 'https://'))
  } catch {
    return c.text('Invalid url parameter', 400)
  }

  if (url.protocol !== 'https:' || !ALLOWED_HOSTS.has(url.hostname.toLowerCase())) {
    return c.text('Host not allowed', 403)
  }

  const apiKey = process.env.ARCON_API_KEY

  try {
    const response = await fetch(url, {
      headers: apiKey ? { 'x-api-key': apiKey } : undefined,
      // A redirect could send the API key to another host
      redirect: 'error',
    })

    if (!response.ok) {
      return c.text(response.statusText, response.status as 400)
    }

    const headers = new Headers()
    const contentType = response.headers.get('Content-Type')
    if (contentType) headers.set('Content-Type', contentType)
    headers.set('Cache-Control', 'public, max-age=3600')

    return new Response(response.body, { status: 200, headers })
  } catch (error) {
    console.error('Proxy error:', error)
    return c.text('Internal Server Error', 500)
  }
})

export default proxy
