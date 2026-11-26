import { prisma } from '@/server/lib/prisma'
import { PostType } from '@/generated/prisma'

export async function getOrCreateUser(
  email: string,
  username: string | null | undefined,
  firstName: string | null | undefined,
  lastName: string | null | undefined,
  clerkId: string
) {
  // Check if user already exists
  const user = await prisma.user.findUnique({
    where: { email },
  })

  if (user) {
    return user
  }

  // Prepare data for new user
  const name = [firstName, lastName].filter(Boolean).join(' ')
  const fallbackUsername = `${email.split('@')[0]}-${Math.random().toString(36).slice(2, 7)}`

  return await prisma.user.create({
    data: {
      id: clerkId,
      email,
      username: username || fallbackUsername,
      name: name || username || fallbackUsername,
      accountType: 'User',
    },
  })
}

export function isPostType(value: unknown): value is PostType {
  return typeof value === 'string' && Object.values(PostType).includes(value as PostType)
}

// Replaces Next's unstable_cache/revalidateTag('posts'): an in-process cache of
// public post listings, cleared whenever a post is created, updated, or deleted.
const postsCache = new Map<string, Promise<unknown>>()

export function getPosts(type?: PostType) {
  const key = type ?? 'ALL'
  let cached = postsCache.get(key)
  if (!cached) {
    cached = prisma.post.findMany({
      where: type ? { type } : {},
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: { name: true, username: true },
        },
      },
    })
    // Don't keep failed queries around
    cached.catch(() => postsCache.delete(key))
    postsCache.set(key, cached)
  }
  return cached
}

export function invalidatePosts() {
  postsCache.clear()
}
