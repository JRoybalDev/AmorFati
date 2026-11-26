import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { CloudImage } from '@/client/components/CloudImage'
import { NothingHere } from '@/client/components/site/layout'
import { PoemLines, TypeChips, type FeedFilter } from '@/client/components/feed/cards'
import type { Post } from '@/client/lib/posts'
import {
  deliveryFor,
  displayTitle,
  excerpt,
  htmlToText,
  postPath,
  sectionKeyOf,
  sectionOf,
  tagList,
  textLines,
  type SectionKey,
} from '@/client/lib/post-meta'

type View = 'list' | 'grid'

const BADGE: Record<SectionKey, string> = {
  films: 'bg-ink/88 text-cream',
  poetry: 'bg-rust/12 text-rust',
  galleries: 'bg-ember/12 text-rust',
  musings: 'bg-umber/12 text-rust',
}

const monthKey = (d: Date | string) => new Date(d).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

function Thumb({ src, alt, className }: { src: string; alt: string; className: string }) {
  return (
    <CloudImage src={src} alt={alt} width={160} height={160} crop="fill" gravity="auto" deliveryType={deliveryFor(src)} className={`shrink-0 object-cover ${className}`} />
  )
}

function Badge({ post }: { post: Post }) {
  const key = sectionKeyOf(post)
  return <span className={`type-chip w-fit rounded-full px-2.5 py-1 ${BADGE[key]}`}>{sectionOf(post).label}</span>
}

function Row({ post }: { post: Post }) {
  const date = new Date(post.createdAt)
  const thumb = sectionKeyOf(post) === 'films' || sectionKeyOf(post) === 'galleries' ? post.images[0] : undefined
  return (
    <Link
      to={postPath(post)}
      className="flex items-center gap-3.5 rounded-2xl bg-card px-4 py-3.5 shadow-card transition-transform duration-300 hover:-translate-y-0.5 md:gap-6 md:px-5 md:py-4"
    >
      <span className="flex w-10 shrink-0 flex-col items-center md:w-14">
        <span className="type-wordmark tabular-nums text-ember">{String(date.getDate()).padStart(2, '0')}</span>
        <span className="type-meta text-muted">{date.toLocaleDateString('en-US', { month: 'short' })}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex items-center gap-2.5">
          <Badge post={post} />
          <span className="type-meta hidden text-muted md:inline">{sectionOf(post).name}</span>
        </span>
        <span className="type-post-title text-balance text-ink">{displayTitle(post)}</span>
      </span>
      {thumb && <Thumb src={thumb} alt="" className="size-13 rounded-[10px] md:size-16 md:rounded-xl" />}
    </Link>
  )
}

function Tile({ post }: { post: Post }) {
  const key = sectionKeyOf(post)
  const image = key !== 'poetry' ? post.images[0] : undefined
  return (
    <Link to={postPath(post)} className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-card transition-transform duration-300 hover:-translate-y-0.5">
      {image && <Thumb src={image} alt={displayTitle(post)} className={`w-full ${key === 'films' ? 'aspect-[2/3]' : 'aspect-[4/3]'}`} />}
      <span className="flex flex-col gap-2 p-4">
        <Badge post={post} />
        <span className="type-nav text-ink">{displayTitle(post)}</span>
        {!image &&
          (key === 'poetry' ? (
            <PoemLines lines={textLines(post.content).slice(0, 3)} />
          ) : (
            <span className="type-body line-clamp-3 text-muted">{excerpt(post.content, 140)}</span>
          ))}
      </span>
    </Link>
  )
}

export default function ArchiveView({ posts }: { posts: Post[] }) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<FeedFilter>('all')
  const [view, setView] = useState<View>('list')

  // Search text is built once per post: title, film, tags and body
  const index = useMemo(
    () => new Map(posts.map((p) => [p.id, [displayTitle(p), p.filmTitle, ...tagList(p.tags), htmlToText(p.content)].join(' ').toLowerCase()])),
    [posts]
  )

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = posts.filter((p) => (filter === 'all' || sectionKeyOf(p) === filter) && (!q || index.get(p.id)!.includes(q)))
    const byMonth = new Map<string, Post[]>()
    for (const p of matches) {
      const key = monthKey(p.createdAt)
      byMonth.set(key, [...(byMonth.get(key) ?? []), p])
    }
    return Array.from(byMonth)
  }, [posts, filter, query, index])

  return (
    <div className="flex flex-col gap-9 md:gap-12">
      <div className="flex flex-col items-start gap-3 md:flex-row md:flex-wrap md:items-center md:gap-4">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search titles and tags"
          aria-label="Search the archive"
          className="type-body w-full rounded-full border border-ink/10 bg-card px-[18px] py-3 text-ink outline-none placeholder:text-muted/80 focus:border-ember/50 xl:w-auto xl:flex-1"
        />
        <TypeChips value={filter} onChange={setFilter} />
        <div role="radiogroup" aria-label="View" className="flex gap-0.5 rounded-full bg-ink/6 p-1">
          {(['list', 'grid'] as View[]).map((v) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={view === v}
              onClick={() => setView(v)}
              className={`type-chip rounded-full px-3.5 py-2 capitalize transition-colors ${view === v ? 'bg-ink text-cream' : 'text-ink hover:bg-ink/5'}`}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <NothingHere message="Nothing matches that." />
      ) : (
        groups.map(([month, entries]) => (
          <section key={month} aria-label={month} className="flex flex-col gap-3">
            <div className="flex items-center gap-4 pb-2">
              <h2 className="type-section text-ink">{month}</h2>
              <span className="type-meta tabular-nums text-muted">
                {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
              </span>
              <span className="h-px flex-1 bg-rust/25" />
            </div>
            {view === 'list' ? (
              <div className="flex flex-col gap-3">
                {entries.map((p) => (
                  <Row key={p.id} post={p} />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 xl:grid-cols-4">
                {entries.map((p) => (
                  <Tile key={p.id} post={p} />
                ))}
              </div>
            )}
          </section>
        ))
      )}
    </div>
  )
}
