import { join } from 'node:path'
import index from '../client/index.html'
import app from './app'

const isProd = process.env.NODE_ENV === 'production'
const publicDir = join(import.meta.dir, '../../public')

// Serve everything in /public at the site root (favicons, OG images, fonts, manifest…)
const publicRoutes: Record<string, Response> = {}
for await (const file of new Bun.Glob('**/*').scan({ cwd: publicDir, onlyFiles: true })) {
  publicRoutes[encodeURI('/' + file)] = new Response(Bun.file(join(publicDir, file)), {
    headers: { 'Cache-Control': 'public, max-age=3600' },
  })
}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  development: !isProd && { hmr: true, console: true },
  routes: {
    ...publicRoutes,
    // The Bun server is passed as Hono's env so hono/bun's getConnInfo works
    '/api': (req, server) => app.fetch(req, server),
    '/api/*': (req, server) => app.fetch(req, server),
    // Everything else is handled client-side by react-router
    '/*': index,
  },
})

console.log(`🌱 Amor Fati running at ${server.url}`)

// Bun inlines BUN_PUBLIC_* into the browser bundle only if they're set when this process
// starts. `bun --hot` does not re-read .env, so restart after changing it.
const missingPublicEnv = [
  'BUN_PUBLIC_CLERK_PUBLISHABLE_KEY',
  'BUN_PUBLIC_CLOUDINARY_CLOUD_NAME',
  'BUN_PUBLIC_TMDB_API_KEY',
].filter((name) => !process.env[name])
if (missingPublicEnv.length > 0) {
  console.warn(`⚠️  Missing browser env vars (restart after setting them): ${missingPublicEnv.join(', ')}`)
}
