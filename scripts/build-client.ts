// Builds the React SPA to static files in dist/ for Vercel's CDN.
// (Locally, `bun dev` / `bun start` serve the same app through Bun.serve instead.)
import tailwind from 'bun-plugin-tailwind'
import { cp, rm } from 'node:fs/promises'

const OUT = 'dist'

// Browser-visible variables. The legacy NEXT_PUBLIC_* names from the Next.js
// deployment are accepted as fallbacks so existing Vercel settings keep working.
const PUBLIC_VARS = ['BUN_PUBLIC_CLERK_PUBLISHABLE_KEY', 'BUN_PUBLIC_CLOUDINARY_CLOUD_NAME', 'BUN_PUBLIC_TMDB_API_KEY']

const define: Record<string, string> = { 'process.env.NODE_ENV': JSON.stringify('production') }
const missing: string[] = []
for (const name of PUBLIC_VARS) {
  const value = process.env[name] ?? process.env[name.replace('BUN_PUBLIC_', 'NEXT_PUBLIC_')]
  if (value) define[`process.env.${name}`] = JSON.stringify(value)
  else missing.push(name)
}

if (missing.includes('BUN_PUBLIC_CLERK_PUBLISHABLE_KEY')) {
  console.error('✖ BUN_PUBLIC_CLERK_PUBLISHABLE_KEY (or NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) is not set — the app cannot start without it.')
  process.exit(1)
}
if (missing.length) console.warn(`⚠ Missing browser env vars: ${missing.join(', ')}`)

await rm(OUT, { recursive: true, force: true })

const result = await Bun.build({
  entrypoints: ['src/client/index.html'],
  outdir: OUT,
  target: 'browser',
  minify: true,
  sourcemap: 'none',
  publicPath: '/',
  naming: { entry: '[name].[ext]', chunk: 'assets/[name]-[hash].[ext]', asset: 'assets/[name]-[hash].[ext]' },
  plugins: [tailwind],
  define,
})

if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}

// Files in public/ are served from the site root (OG images, icons, manifest…)
await cp('public', OUT, { recursive: true })

const kb = (n: number) => `${(n / 1024).toFixed(0)} KB`
for (const out of result.outputs) console.log(`  ${out.path.replace(process.cwd() + '/', '')}  ${kb(out.size)}`)
console.log(`✔ Client built to ${OUT}/`)
