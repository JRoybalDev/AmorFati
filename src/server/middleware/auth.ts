import { createMiddleware } from 'hono/factory'
import { getAuth } from '@clerk/hono'
import type { Context } from 'hono'
import type { User } from '@/generated/prisma'
import { prisma } from '@/server/lib/prisma'
import { getOrCreateUser } from '@/server/lib/data'

export type AuthEnv = {
  Variables: {
    userId: string
    dbUser: User
  }
}

/** Rejects requests without a valid Clerk session. */
export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const auth = getAuth(c)
  if (!auth?.userId) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  c.set('userId', auth.userId)
  await next()
})

/** Looks up (or creates, on first visit) the database user for the signed-in Clerk user. */
export async function resolveDbUser(c: Context, userId: string): Promise<User | null> {
  const existing = await prisma.user.findUnique({ where: { id: userId } })
  if (existing) return existing

  const clerkUser = await c.get('clerk').users.getUser(userId)
  const email = clerkUser.emailAddresses[0]?.emailAddress
  if (!email) return null

  return getOrCreateUser(email, clerkUser.username, clerkUser.firstName, clerkUser.lastName, clerkUser.id)
}

/** Requires a signed-in user whose database account is an Admin. Use after requireAuth. */
export const requireAdmin = createMiddleware<AuthEnv>(async (c, next) => {
  const dbUser = await resolveDbUser(c, c.get('userId'))
  if (!dbUser || dbUser.accountType !== 'Admin') {
    return c.json({ error: 'Forbidden' }, 403)
  }
  c.set('dbUser', dbUser)
  await next()
})
