import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/clerk-react'
import { Navigate, useLocation } from 'react-router'
import GlobalLoader from '@/client/components/GlobalLoader'
import { PostsProvider, PostsList, PostsHeader, PostsWorkspace } from '@/client/components/PostsManager'
import type { User } from '@/generated/prisma'

type MeState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; user: User }

export default function Dashboard() {
  const { isLoaded, isSignedIn } = useAuth()
  const location = useLocation()
  const [me, setMe] = useState<MeState>({ status: 'loading' })

  useEffect(() => {
    if (!isSignedIn) return
    let cancelled = false
    fetch('/api/me')
      .then(async (res) => {
        const body = await res.json()
        if (!res.ok) throw new Error(body.error || 'Failed to load user')
        if (!cancelled) setMe({ status: 'ready', user: body })
      })
      .catch((err: Error) => !cancelled && setMe({ status: 'error', message: err.message }))
    return () => {
      cancelled = true
    }
  }, [isSignedIn])

  if (!isLoaded) return <GlobalLoader />

  if (!isSignedIn) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/signin?redirect_url=${redirect}`} replace />
  }

  if (me.status === 'loading') return <GlobalLoader />
  if (me.status === 'error') return <div>Error: {me.message}</div>

  if (me.user.accountType !== 'Admin') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center">
        <h1 className="text-2xl font-bold text-red-500">Access Denied</h1>
        <p>You must be an admin to view this page.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-BGpage p-4 md:p-8">
      <title>Dashboard | Amor Fati</title>
      <PostsProvider authorId={me.user.id}>
        <div className="mx-auto max-w-7xl space-y-12">
          <PostsHeader />
          <PostsWorkspace />
          <section className="border-t border-[#9B4000]/10 pt-8">
            <PostsList />
          </section>
        </div>
      </PostsProvider>
    </div>
  )
}
