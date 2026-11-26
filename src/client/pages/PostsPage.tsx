import type { ReactNode } from 'react'
import GlobalLoader from '@/client/components/GlobalLoader'
import type { Post } from '@/client/lib/posts'

export function NothingHere() {
  return (
    <div className="text-center py-24">
      <p className="text-3xl text-BGpageDark/10 mb-2" style={{ fontFamily: "'Pirata One', serif" }}>
        Nothing here.
      </p>
    </div>
  )
}

interface PostsPageProps {
  title?: string
  description?: string
  posts: Post[] | null
  children: (posts: Post[]) => ReactNode
}

/** Shared layout for the section pages: header, loader, empty state. */
export function PostsPage({ title, description, posts, children }: PostsPageProps) {
  let body: ReactNode
  if (posts === null) body = <GlobalLoader />
  else if (posts.length < 1) body = <NothingHere />
  else body = children(posts)

  return (
    <div className={`min-h-screen bg-BGpage p-8 ${title ? 'my-8' : ''}`}>
      {title && <title>{`${title} | Amor Fati`}</title>}
      <div className="mx-auto max-w-7xl space-y-12">
        {title && (
          <header>
            <h1 className="text-4xl font-medium font-manufacturingConsent text-gray-900">{title}</h1>
            {description && <p className="text-gray-500 mt-1">{description}</p>}
          </header>
        )}
        <section>{body}</section>
      </div>
    </div>
  )
}
