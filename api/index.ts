// Vercel Function entry: every /api/* request is rewritten here (see vercel.json).
// `_server.js` is the Hono app from src/server/app.ts, bundled by
// scripts/build-server.ts during `bun run build` (local dev imports the source directly).
import app from './_server.js'

export default app
