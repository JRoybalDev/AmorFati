import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { clerkMiddleware } from '@clerk/hono'
import posts from './routes/posts'
import upload from './routes/upload'
import proxy from './routes/proxy'
import signup from './routes/signup'
import { requireAuth, resolveDbUser, type AuthEnv } from './middleware/auth'

const app = new Hono<AuthEnv>().basePath('/api')

app.use('*', logger())
app.use(
  '*',
  clerkMiddleware({
    secretKey: process.env.CLERK_SECRET_KEY,
    publishableKey:
      process.env.CLERK_PUBLISHABLE_KEY ??
      process.env.BUN_PUBLIC_CLERK_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY, // legacy name from the Next.js deployment
  })
)

app.route('/posts', posts)
app.route('/upload', upload)
app.route('/proxy', proxy)
app.route('/signup', signup)

// The signed-in user's database record (created on first visit). Used by the dashboard.
app.get('/me', requireAuth, async (c) => {
  try {
    const user = await resolveDbUser(c, c.get('userId'))
    if (!user) return c.json({ error: 'No email address found.' }, 400)
    return c.json(user)
  } catch (error) {
    console.error('Error resolving user:', error)
    return c.json({ error: 'Error resolving user' }, 500)
  }
})

app.notFound((c) => c.json({ error: 'Not found' }, 404))

app.onError((error, c) => {
  console.error('Unhandled API error:', error)
  return c.json({ error: 'Internal Server Error' }, 500)
})

export default app
