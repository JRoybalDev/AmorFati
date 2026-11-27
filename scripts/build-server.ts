// Bundles the Hono API (and everything it imports: Clerk, Prisma's generated client,
// Cloudinary…) into one self-contained file for the Vercel Function.
// Vercel's file tracing misses some package-internal imports (e.g. @clerk/backend's
// `#crypto`), so we let Bun resolve and inline them at build time instead.
const OUT_FILE = 'api/_server.js' // `_` prefix: not treated as its own function

const result = await Bun.build({
  entrypoints: ['src/server/app.ts'],
  target: 'bun',
  format: 'esm',
  minify: false,
  sourcemap: 'none',
})

if (!result.success) {
  for (const log of result.logs) console.error(log)
  process.exit(1)
}

await Bun.write(OUT_FILE, result.outputs[0])
console.log(`✔ API bundled to ${OUT_FILE} (${(result.outputs[0].size / 1024).toFixed(0)} KB)`)
