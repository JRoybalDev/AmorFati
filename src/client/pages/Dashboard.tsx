import { useEffect, useState, type ReactNode } from 'react'
import { SignOutButton, useAuth } from '@clerk/clerk-react'
import { Link, Navigate, useLocation } from 'react-router'
import GlobalLoader from '@/client/components/GlobalLoader'
import { PostsProvider, ComposePanel, PostsPanel, usePosts } from '@/client/components/PostsManager'
import { PostsApi, type Post } from '@/client/lib/posts'
import { sectionKeyOf } from '@/client/lib/post-meta'
import type { User } from '@/generated/prisma'

type MeState = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; user: User }

// ---------- Admin shell ----------

function AdminBar() {
  return (
    <header className="flex h-16 items-center justify-between bg-ember px-4 text-cream md:px-8">
      <div className="flex items-center gap-4">
        <Link to="/" className="type-wordmark">
          Amor Fati
        </Link>
        <span aria-hidden className="hidden h-6 w-px bg-cream/35 md:block" />
        <span className="type-meta hidden md:inline">Dashboard</span>
      </div>
      <div className="flex items-center gap-6">
        <Link to="/" className="type-nav hidden underline-offset-[6px] hover:underline md:inline">
          View site
        </Link>
        <SignOutButton>
          <button type="button" className="type-chip rounded-full border border-cream/45 px-3.5 py-2 transition-colors hover:bg-cream/10">
            Sign out
          </button>
        </SignOutButton>
      </div>
    </header>
  )
}

function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-parchment font-texturina text-ink">
      <title>Dashboard | Amor Fati</title>
      <meta name="robots" content="noindex" />
      <AdminBar />
      <main className="flex-1 px-4 pt-6 pb-12 md:px-6 md:pt-8 md:pb-14 xl:px-8 xl:pt-10 xl:pb-18">
        <div className="mx-auto flex w-full max-w-284 flex-col gap-5 md:gap-7">{children}</div>
      </main>
    </div>
  )
}

function Notice({ eyebrow, title, body }: { eyebrow: string; title: string; body: string }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-24 text-center">
      <p className="type-meta text-ember">{eyebrow}</p>
      <h1 className="type-section text-ink">{title}</h1>
      <p className="type-body text-muted">{body}</p>
      <Link to="/" className="type-nav mt-3 rounded-full bg-ink px-5 py-3 text-cream hover:bg-umber">
        Back to the journal
      </Link>
    </div>
  )
}

// ---------- Stats ----------

function Stats({ authorId }: { authorId: string }) {
  const { loading } = usePosts()
  const [posts, setPosts] = useState<Post[] | null>(null)

  // Refresh whenever the list finishes (re)loading, i.e. after each save or delete
  useEffect(() => {
    if (loading) return
    let cancelled = false
    PostsApi.getAll({ authorId }).then((p) => !cancelled && setPosts(p), () => undefined)
    return () => {
      cancelled = true
    }
  }, [authorId, loading])

  const count = (key: ReturnType<typeof sectionKeyOf>) => posts?.filter((p) => sectionKeyOf(p) === key).length
  const stats: [string, number | undefined][] = [
    ['All posts', posts?.length],
    ['Musings', count('musings')],
    ['Poetry', count('poetry')],
    ['Films', count('films')],
    ['Galleries', count('galleries')],
  ]

  return (
    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-5 md:gap-3 xl:gap-4">
      {stats.map(([label, n], i) => (
        <div
          key={label}
          className={`flex flex-col gap-1.5 rounded-2xl px-5 py-[18px] ${i === 0 ? 'col-span-2 bg-ink text-cream md:col-span-1' : 'bg-card shadow-card'}`}
        >
          <span className={`type-meta ${i === 0 ? 'text-cream/75' : 'text-muted'}`}>{label}</span>
          <span className={`type-section tabular-nums ${i === 0 ? 'text-cream' : 'text-ink'}`}>{n ?? '–'}</span>
        </div>
      ))}
    </div>
  )
}

// ---------- Page ----------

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

  if (isLoaded && !isSignedIn) {
    const redirect = encodeURIComponent(location.pathname + location.search)
    return <Navigate to={`/signin?redirect_url=${redirect}`} replace />
  }

  if (!isLoaded || me.status === 'loading') {
    return (
      <AdminShell>
        <GlobalLoader />
      </AdminShell>
    )
  }

  if (me.status === 'error') {
    return (
      <AdminShell>
        <Notice eyebrow="Something went wrong" title="Couldn’t load your account" body={me.message} />
      </AdminShell>
    )
  }

  if (me.user.accountType !== 'Admin') {
    return (
      <AdminShell>
        <Notice eyebrow="Admins only" title="Access denied" body="Your account isn’t an admin, so the dashboard is off limits." />
      </AdminShell>
    )
  }

  return (
    <AdminShell>
      <PostsProvider authorId={me.user.id}>
        <div className="flex flex-col gap-1.5">
          <p className="type-meta text-ember">Signed in · {me.user.name || me.user.username}</p>
          <h1 className="type-section text-ink">Your journal</h1>
        </div>
        <Stats authorId={me.user.id} />
        <div className="grid items-start gap-5 md:gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
          <ComposePanel />
          <PostsPanel />
        </div>
      </PostsProvider>
    </AdminShell>
  )
}
