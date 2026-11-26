import { Hono } from 'hono'
import type { UploadApiResponse, UploadApiErrorResponse } from 'cloudinary'
import cloudinary from '@/server/lib/cloudinary'
import { requireAuth, requireAdmin, type AuthEnv } from '@/server/middleware/auth'

const upload = new Hono<AuthEnv>()

upload.post('/', requireAuth, requireAdmin, async (c) => {
  try {
    const data = await c.req.formData()
    const files = data.getAll('file').filter((f): f is File => f instanceof File)
    const path = data.get('path')

    if (files.length === 0) {
      return c.json({ success: false, message: 'No files found' }, 400)
    }

    const folderPath = typeof path === 'string' && path ? path : 'AmorFati/Posts'

    const results = await Promise.all(
      files.map(async (file) => {
        const buffer = Buffer.from(await file.arrayBuffer())

        return new Promise((resolve, reject) => {
          cloudinary.uploader
            .upload_stream(
              { folder: folderPath, fetch_format: 'auto', quality: 'auto' },
              (error: UploadApiErrorResponse | undefined, result: UploadApiResponse | undefined) => {
                if (error) reject(error)
                else
                  resolve({
                    url: result?.secure_url,
                    id: result?.public_id,
                    originalName: file.name,
                    success: true,
                  })
              }
            )
            .end(buffer)
        })
      })
    )

    return c.json({ success: true, results })
  } catch (error) {
    console.error('[Upload API] Critical error uploading files:', error)
    return c.json({ success: false, message: (error as Error).message || 'Upload failed' }, 500)
  }
})

export default upload
