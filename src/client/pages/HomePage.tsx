import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import GlobalLoader from '@/client/components/GlobalLoader'
import { Section, LabelRow, NothingHere } from '@/client/components/site/layout'
import { ArchiveCallout, Cover, FeedCard, MasonryGrid, QuoteCard, TypeChips, type FeedFilter } from '@/client/components/feed/cards'
import { usePosts } from '@/client/lib/use-posts'
import type { Post } from '@/client/lib/posts'
import { displayTitle, excerpt, formatRating, postPath, sectionKeyOf, sectionOf, textLines } from '@/client/lib/post-meta'

const FEED_SIZE = 12

function FeaturedPost({ post }: { post: Post }) {
  const section = sectionOf(post)
  const image = post.images[0]
  const isFilm = post.type === 'FILM'
  const facts = isFilm
    ? [
        ['Film', post.filmTitle],
        ['Year', post.year],
        ['Rating', formatRating(post.rating)],
      ].filter((f): f is [string, string] => Boolean(f[1]))
    : []

  return (
    <Link
      to={postPath(post)}
      className="flex flex-col overflow-hidden rounded-3xl bg-card shadow-card transition-transform duration-300 hover:-translate-y-0.5 md:flex-row md:items-stretch"
    >
      {image && (
        <div className="h-[380px] shrink-0 md:h-auto md:min-h-[520px] md:w-[300px] xl:min-h-[560px] xl:w-[460px]">
          <Cover src={image} alt={displayTitle(post)} width={920} height={1120} className="h-full" />
        </div>
      )}
      <div className="flex flex-1 flex-col justify-center gap-4 p-6 pb-7 md:p-9 xl:gap-5 xl:p-14">
        <p className="type-meta text-ember">
          {section.name} · {isFilm ? 'Film review' : section.label}
        </p>
        <h2 className="type-display text-balance text-ink">{displayTitle(post)}</h2>
        {post.isPoetry ? (
          <p className="type-poem text-ink">{textLines(post.content).slice(0, 4).join(' / ')}</p>
        ) : (
          <p className="type-lead text-pretty text-muted">{excerpt(post.content, 280)}</p>
        )}
        {facts.length > 0 && (
          <div className="flex flex-wrap gap-7 border-t border-ink/8 pt-4">
            {facts.map(([k, v]) => (
              <div key={k} className="flex flex-col gap-1">
                <span className="type-meta text-muted">{k}</span>
                <span className="type-post-title tabular-nums text-ink">{v}</span>
              </div>
            ))}
          </div>
        )}
        <span className="type-nav text-ember">{isFilm ? 'Read the review' : 'Read more'}</span>
      </div>
    </Link>
  )
}

export default function HomePage() {
  const { posts } = usePosts()
  const [filter, setFilter] = useState<FeedFilter>('all')

  const feed = useMemo(() => {
    if (!posts) return []
    const rest = posts.slice(1)
    const filtered = filter === 'all' ? rest : rest.filter((p) => sectionKeyOf(p) === filter)
    const items = filtered.slice(0, FEED_SIZE).map((p) => <FeedCard key={p.id} post={p} />)
    // A pull quote from the latest poem breaks up the grid
    if (filter === 'all' || filter === 'poetry') {
      const poem = posts.find((p) => sectionKeyOf(p) === 'poetry' && textLines(p.content).length > 0)
      if (poem && items.length > 2) items.splice(2, 0, <QuoteCard key={`quote-${poem.id}`} post={poem} />)
    }
    return items
  }, [posts, filter])

  if (!posts) return <GlobalLoader />
  if (posts.length === 0) return <NothingHere />

  return (
    <>
      <title>Unearthing Amor Fati</title>
      <Section className="pt-9 pb-8 md:pt-12 md:pb-10 xl:pt-16 xl:pb-12" innerClassName="flex flex-col gap-5 xl:gap-7">
        <LabelRow label="Latest" />
        <FeaturedPost post={posts[0]} />
      </Section>

      <Section className="pt-4 pb-12 md:pt-6 md:pb-14 xl:pt-8 xl:pb-[72px]" innerClassName="flex flex-col gap-5 xl:gap-7">
        <div className="flex flex-col items-start gap-4 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-1.5">
            <p className="type-meta text-ember">Recent entries</p>
            <h2 className="type-section text-ink">From the journal</h2>
          </div>
          <TypeChips value={filter} onChange={setFilter} />
        </div>
        {feed.length ? <MasonryGrid>{feed}</MasonryGrid> : <NothingHere message="Nothing in this section yet." />}
      </Section>

      <Section className="pb-14 md:pb-16 xl:pb-[88px]">
        <ArchiveCallout />
      </Section>
    </>
  )
}
