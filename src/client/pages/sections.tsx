import type { ReactNode } from 'react'
import { Link } from 'react-router'
import GlobalLoader from '@/client/components/GlobalLoader'
import Archive, { type Post as ArchivePost } from '@/client/components/Archive'
import { CloudImage } from '@/client/components/CloudImage'
import { Section, SectionHeader, NothingHere } from '@/client/components/site/layout'
import { Cover, MasonryGrid, PoemLines } from '@/client/components/feed/cards'
import { PostType, type Post } from '@/client/lib/posts'
import { usePosts } from '@/client/lib/use-posts'
import {
  SECTIONS,
  deliveryFor,
  displayTitle,
  excerpt,
  formatDate,
  formatRating,
  postPath,
  sectionKeyOf,
  textLines,
  type SectionKey,
} from '@/client/lib/post-meta'

function SectionPage({ section, posts, children }: { section: SectionKey | 'archive'; posts: Post[] | null; children: (posts: Post[]) => ReactNode }) {
  const meta =
    section === 'archive'
      ? { eyebrow: 'Everything', name: 'Archive', description: 'Every poem, musing, gallery and review — sorted by month, searchable by tag.' }
      : SECTIONS[section]
  return (
    <>
      <title>{`${meta.name} | Amor Fati`}</title>
      <Section className="pt-9 pb-5 md:pt-12 md:pb-7 xl:pt-16 xl:pb-10">
        <SectionHeader eyebrow={meta.eyebrow} title={meta.name} description={meta.description} />
      </Section>
      <Section className="pb-14 md:pb-[72px] xl:pb-24">
        {posts === null ? <GlobalLoader /> : posts.length === 0 ? <NothingHere /> : children(posts)}
      </Section>
    </>
  )
}

const only = (key: SectionKey, posts: Post[] | null) => posts && posts.filter((p) => sectionKeyOf(p) === key)

// ---------- Brutal Tenderness: editorial list ----------

export function BrutalTendernessPage() {
  const { posts } = usePosts(PostType.TEXT)
  return (
    <SectionPage section="musings" posts={only('musings', posts)}>
      {(posts) => (
        <div className="flex flex-col">
          {posts.map((post) => (
            <Link
              key={post.id}
              to={postPath(post)}
              className="group flex flex-col gap-2.5 border-b border-ink/10 py-7 md:flex-row md:gap-8 md:py-9 xl:gap-12"
            >
              <p className="type-meta shrink-0 pt-1.5 text-muted md:w-[110px] xl:w-[140px]">{formatDate(post.createdAt, 'month')}</p>
              <div className="flex flex-1 flex-col gap-2.5">
                <h2 className="type-section text-ink transition-colors group-hover:text-umber">{displayTitle(post)}</h2>
                <p className="type-lead line-clamp-2 text-muted">{excerpt(post.content, 260)}</p>
                <span className="type-nav text-ember">Keep reading</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </SectionPage>
  )
}

// ---------- Sweet Disposition: gallery covers ----------

export function SweetDispositionPage() {
  const { posts } = usePosts(PostType.IMAGE)
  return (
    <SectionPage section="galleries" posts={posts}>
      {(posts) => (
        <div className="grid gap-8 pt-6 md:grid-cols-2 md:gap-x-5 md:gap-y-7 xl:gap-x-7 xl:gap-y-8 xl:pt-8">
          {posts.map((post) => (
            <Link key={post.id} to={postPath(post)} className="group flex flex-col gap-3.5">
              <div className="overflow-hidden rounded-2xl shadow-card md:rounded-[20px]">
                {post.images[0] ? (
                  <Cover
                    src={post.images[0]}
                    alt={displayTitle(post)}
                    width={1120}
                    height={800}
                    className="h-[260px] transition-transform duration-500 group-hover:scale-[1.02] md:h-[300px] xl:h-[400px]"
                  />
                ) : (
                  <div className="h-[260px] bg-rust/10 md:h-[300px] xl:h-[400px]" />
                )}
              </div>
              <p className="type-meta text-muted">
                {post.images.length} {post.images.length === 1 ? 'photo' : 'photos'} · {formatDate(post.createdAt, 'month')}
              </p>
              <h2 className="type-section text-ink">{displayTitle(post)}</h2>
            </Link>
          ))}
        </div>
      )}
    </SectionPage>
  )
}

// ---------- Cinematic Feels: poster wall ----------

export function CinematicFeelsPage() {
  const { posts } = usePosts(PostType.FILM)
  return (
    <SectionPage section="films" posts={posts}>
      {(posts) => (
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 pt-6 md:grid-cols-3 md:gap-x-5 md:gap-y-8 xl:grid-cols-4 xl:gap-x-6 xl:gap-y-9 xl:pt-8">
          {posts.map((post) => {
            const rating = formatRating(post.rating)
            return (
              <Link key={post.id} to={postPath(post)} className="group flex flex-col gap-3">
                <div className="relative aspect-[2/3] overflow-hidden rounded-xl bg-ink/10 shadow-card md:rounded-2xl">
                  {post.images[0] && (
                    <CloudImage
                      src={post.images[0]}
                      alt={post.filmTitle || displayTitle(post)}
                      width={400}
                      height={600}
                      crop="fill"
                      gravity="auto"
                      sizes="(min-width: 1200px) 262px, (min-width: 810px) 33vw, 50vw"
                      deliveryType={deliveryFor(post.images[0])}
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )}
                  {rating && (
                    <span className="type-chip absolute bottom-2 left-2 rounded-full bg-ink px-2.5 py-1.5 tabular-nums text-cream md:bottom-3 md:left-3">
                      {rating}
                    </span>
                  )}
                </div>
                <p className="type-meta text-muted">
                  {[post.filmTitle, post.year].filter(Boolean).join(' · ')}
                </p>
                <h2 className="type-post-title text-balance text-ink">{displayTitle(post)}</h2>
              </Link>
            )
          })}
        </div>
      )}
    </SectionPage>
  )
}

// ---------- Bittersweet: poem cards ----------

export function BittersweetPage() {
  const { posts } = usePosts(PostType.TEXT)
  return (
    <SectionPage section="poetry" posts={only('poetry', posts)}>
      {(posts) => (
        <div className="pt-6 xl:pt-8">
          <MasonryGrid>
            {posts.map((post) => (
              <Link
                key={post.id}
                to={postPath(post)}
                className="flex flex-col gap-3.5 rounded-[20px] bg-card p-7 shadow-card transition-transform duration-300 hover:-translate-y-0.5"
              >
                <h2 className="type-post-title text-ink">{displayTitle(post)}</h2>
                <PoemLines lines={textLines(post.content).slice(0, 6)} />
                <span className="type-nav text-ember">Read the poem</span>
              </Link>
            ))}
          </MasonryGrid>
        </div>
      )}
    </SectionPage>
  )
}

// ---------- Archive (list restyle comes in the next porting phase) ----------

export function ArchivePage() {
  const { posts } = usePosts()
  return (
    <SectionPage section="archive" posts={posts}>
      {(posts) => <Archive posts={posts as unknown as ArchivePost[]} />}
    </SectionPage>
  )
}
