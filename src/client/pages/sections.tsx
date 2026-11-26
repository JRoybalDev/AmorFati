import { PostGrid } from '@/client/components/PostGrid'
import Archive, { type Post as ArchivePost } from '@/client/components/Archive'
import { PostType } from '@/client/lib/posts'
import { usePosts } from '@/client/lib/use-posts'
import { PostsPage } from './PostsPage'

export function HomePage() {
  const { posts } = usePosts()
  return (
    <PostsPage posts={posts}>
      {(posts) => <PostGrid posts={posts} />}
    </PostsPage>
  )
}

export function BrutalTendernessPage() {
  const { posts } = usePosts(PostType.TEXT)
  return (
    <PostsPage
      title="Brutal Tenderness"
      description="A collection of thoughts and musings."
      posts={posts && posts.filter((post) => post.isPoetry !== true)}
    >
      {(posts) => <PostGrid posts={posts} />}
    </PostsPage>
  )
}

export function BittersweetPage() {
  const { posts } = usePosts(PostType.TEXT)
  return (
    <PostsPage
      title="Bittersweet"
      description="A collection of poetry."
      posts={posts && posts.filter((post) => post.isPoetry === true)}
    >
      {(posts) => <PostGrid posts={posts} />}
    </PostsPage>
  )
}

export function SweetDispositionPage() {
  const { posts } = usePosts(PostType.IMAGE)
  return (
    <PostsPage title="Sweet Disposition" description="A gallery of moments and aesthetics." posts={posts}>
      {(posts) => <PostGrid posts={posts} />}
    </PostsPage>
  )
}

export function CinematicFeelsPage() {
  const { posts } = usePosts(PostType.FILM)
  return (
    <PostsPage title="Cinematic Feels" description="Reviews and thoughts on films." posts={posts}>
      {(posts) => <PostGrid posts={posts} />}
    </PostsPage>
  )
}

export function ArchivePage() {
  const { posts } = usePosts()
  return (
    <PostsPage posts={posts}>
      {(posts) => (
        <>
          <title>Archive | Amor Fati</title>
          <Archive posts={posts as unknown as ArchivePost[]} />
        </>
      )}
    </PostsPage>
  )
}
