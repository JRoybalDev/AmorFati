// Vercel Function entry: every /api/* request is rewritten here (see vercel.json)
// and handled by the same Hono app the local Bun server uses.
import app from '../src/server/app'

export default app
