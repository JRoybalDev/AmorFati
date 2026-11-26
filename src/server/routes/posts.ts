import { Hono } from 'hono'
import { prisma } from '@/server/lib/prisma'
import cloudinary from '@/server/lib/cloudinary'
import { getPosts, invalidatePosts, isPostType } from '@/server/lib/data'
import { requireAuth, requireAdmin, type AuthEnv } from '@/server/middleware/auth'

// e.g. https://res.cloudinary.com/demo/image/upload/v1234/folder/image.jpg -> folder/image
function cloudinaryPublicId(url: string) {
  const parts = url.split('/')
  const fileName = parts[parts.length - 1].split('.')[0]
  const folder = parts.slice(parts.indexOf('upload') + 2, -1).join('/')
  return folder ? `${folder}/${fileName}` : fileName
}

async function destroyImages(urls: string[]) {
  await Promise.all(urls.map((url) => cloudinary.uploader.destroy(cloudinaryPublicId(url))))
}

const posts = new Hono<AuthEnv>()

// Public: list posts, optionally filtered by ?type= and ?authorId=
posts.get('/', async (c) => {
  const typeParam = c.req.query('type')
  const authorId = c.req.query('authorId')
  const type = isPostType(typeParam) ? typeParam : undefined

  try {
    if (!authorId) {
      return c.json(await getPosts(type))
    }

    const result = await prisma.post.findMany({
      where: { ...(type && { type }), authorId },
      orderBy: { createdAt: 'desc' },
      include: { author: { select: { name: true, username: true } } },
    })
    return c.json(result)
  } catch (error) {
    console.error('Error fetching posts:', error)
    return c.json({ error: 'Error fetching posts' }, 500)
  }
})

// Public: a single post
posts.get('/:id', async (c) => {
  const post = await prisma.post.findUnique({ where: { id: c.req.param('id') } })
  if (!post) return c.json({ error: 'Post not found' }, 404)
  return c.json(post)
})

// Everything below requires an admin session
posts.use('*', requireAuth, requireAdmin)

posts.post('/', async (c) => {
  try {
    const body = await c.req.json()
    const { id, type, title, content, link, createdAt, tags, showDetails, isPoetry, rating, year, filmTitle, images } = body

    // Basic validation based on PostType
    if (!isPostType(type)) {
      return c.json({ error: 'Invalid or missing post type' }, 400)
    }
    if (type === 'IMAGE' && (!images || images.length === 0)) {
      return c.json({ error: 'Images are required for Image posts' }, 400)
    }
    if (type === 'TEXT' && (!title || !content)) {
      return c.json({ error: 'Title and Content are required for Text posts' }, 400)
    }
    if (type === 'FILM' && (!title || !content || !link || !images || images.length === 0)) {
      return c.json({ error: 'Post Title, Content, Movie Title, and Poster are required for Film posts' }, 400)
    }

    const post = await prisma.post.create({
      data: {
        id: id || crypto.randomUUID(),
        type,
        title,
        content,
        images: images || [],
        link: type === 'TEXT' || type === 'IMAGE' ? undefined : link,
        authorId: c.get('dbUser').id,
        createdAt: createdAt ? new Date(createdAt) : undefined,
        tags,
        showDetails,
        isPoetry: !!isPoetry,
        rating,
        year,
        filmTitle,
      },
    })

    invalidatePosts()
    return c.json(post, 201)
  } catch (error) {
    console.error('Error creating post:', error)
    return c.json({ error: 'Error creating post' }, 500)
  }
})

posts.put('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const { type, title, content, link, tags, showDetails, isPoetry, rating, year, filmTitle, createdAt, images } =
      await c.req.json()

    // Delete images that were removed from the post from Cloudinary
    const existingPost = await prisma.post.findUnique({ where: { id } })
    const existingImages: string[] = existingPost?.images ?? []
    const newImages: string[] = images ?? []
    const removedImages = existingImages.filter((url) => !newImages.includes(url))
    if (removedImages.length > 0) {
      await destroyImages(removedImages)
      console.log(`Deleted ${removedImages.length} image(s) from Cloudinary.`)
    }

    const post = await prisma.post.update({
      where: { id },
      data: {
        type,
        title,
        content,
        images: newImages,
        link: type === 'TEXT' || type === 'IMAGE' ? null : link,
        createdAt: createdAt ? new Date(createdAt) : undefined,
        tags,
        showDetails,
        isPoetry: isPoetry !== undefined ? !!isPoetry : undefined,
        rating,
        year,
        filmTitle,
      },
    })

    invalidatePosts()
    return c.json(post)
  } catch (error) {
    console.error('Error updating post:', error)
    return c.json({ error: 'Error updating post' }, 500)
  }
})

posts.delete('/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const post = await prisma.post.findUnique({ where: { id } })
    if (post?.images?.length) {
      await destroyImages(post.images)
    }

    await prisma.post.delete({ where: { id } })

    invalidatePosts()
    return c.body(null, 204)
  } catch (error) {
    console.error('Error deleting post:', error)
    return c.json({ error: 'Error deleting post' }, 500)
  }
})

export default posts
