import { useEffect, useState } from 'react'
import { PostsApi, type Post, type PostType } from '@/client/lib/posts'

export function usePosts(type?: PostType) {
  const [posts, setPosts] = useState<Post[] | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    setPosts(null)
    setError(null)
    PostsApi.getAllCached(type).then(
      (data) => !cancelled && setPosts(data),
      (err: Error) => !cancelled && setError(err)
    )
    return () => {
      cancelled = true
    }
  }, [type])

  // Surface fetch failures to the route error boundary
  if (error) throw error

  return { posts, loading: posts === null }
}
