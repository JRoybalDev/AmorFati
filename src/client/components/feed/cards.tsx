import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Masonry from 'react-masonry-css'
import { CloudImage } from '@/client/components/CloudImage'
import type { Post } from '@/client/lib/posts'
import {
  deliveryFor,
  displayTitle,
  excerpt,
  formatRating,
  postPath,
  sectionOf,
  tagList,
  textLines,
  timeAgo,
  type SectionKey,
} from '@/client/lib/post-meta'

// ---------- Shared bits ----------

export function Tags({ tags, max = 3 }: { tags: string | null | undefined; max?: number }) {
  const list = tagList(tags).slice(0, max)
  if (!list.length) return null
  return (
    <div className="flex flex-wrap gap-1.5 pt-1.5">
      {list.map((t) => (
        <span key={t} className="type-chip rounded-full bg-ember/8 px-2.5 py-1.5 text-rust">
          #{t}
        </span>
      ))}
    </div>
  )
}

export function Meta({ post }: { post: Post }) {
  const section = sectionOf(post)
  return (
    <p className="type-meta text-muted">
      {section.name} · {section.label} · {timeAgo(post.createdAt)}
    </p>
  )
}

export function PoemLines({ lines, className = '' }: { lines: string[]; className?: string }) {
  return (
    <p className={`type-poem text-ink ${className}`}>
      {lines.map((l, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {l}
        </span>
      ))}
    </p>
  )
}

export function Cover({ src, alt, width, height, className = '' }: { src: string; alt: string; width: number; height: number; className?: string }) {
  return (
    <CloudImage
      src={src}
      alt={alt}
      width={width}
      height={height}
      crop="fill"
      gravity="auto"
      sizes="(min-width: 1200px) 560px, (min-width: 810px) 50vw, 100vw"
      deliveryType={deliveryFor(src)}
      className={`block w-full object-cover ${className}`}
    />
  )
}

const cardShell =
  'block overflow-hidden rounded-[20px] bg-card shadow-card transition-transform duration-300 hover:-translate-y-0.5'

function CardLink({ post, children, className = cardShell }: { post: Post; children: ReactNode; className?: string }) {
  return (
    <Link to={postPath(post)} className={className}>
      {children}
    </Link>
  )
}

const body = 'flex flex-col gap-3 px-6 pt-6 pb-[26px]'

// ---------- Feed cards (home journal grid) ----------

export function PoemCard({ post, lines = 4 }: { post: Post; lines?: number }) {
  return (
    <CardLink post={post}>
      <div className={body}>
        <Meta post={post} />
        <h3 className="type-post-title text-balance text-ink">{displayTitle(post)}</h3>
        <PoemLines lines={textLines(post.content).slice(0, lines)} />
        <Tags tags={post.tags} />
      </div>
    </CardLink>
  )
}

export function GalleryCard({ post }: { post: Post }) {
  const images = post.images.slice(0, 2)
  return (
    <CardLink post={post}>
      {images.map((src, i) => (
        <Cover key={src} src={src} alt={`${displayTitle(post)} — photo ${i + 1}`} width={560} height={images.length > 1 ? 340 : 440} className={images.length > 1 ? 'h-[170px]' : 'h-[220px]'} />
      ))}
      <div className={body}>
        <Meta post={post} />
        <h3 className="type-post-title text-balance text-ink">{displayTitle(post)}</h3>
        {post.content && <p className="type-body text-muted">{excerpt(post.content, 120)}</p>}
        <Tags tags={post.tags} />
      </div>
    </CardLink>
  )
}

export function MusingCard({ post }: { post: Post }) {
  return (
    <CardLink post={post}>
      {post.images[0] && <Cover src={post.images[0]} alt={displayTitle(post)} width={560} height={420} className="h-[210px]" />}
      <div className={body}>
        <Meta post={post} />
        <h3 className="type-post-title text-balance text-ink">{displayTitle(post)}</h3>
        <p className="type-body line-clamp-4 text-pretty text-muted">{excerpt(post.content, 260)}</p>
        <span className="type-nav text-ember">Keep reading</span>
      </div>
    </CardLink>
  )
}

export function FilmCard({ post }: { post: Post }) {
  const rating = formatRating(post.rating)
  const film = post.filmTitle ? `${post.filmTitle}${post.year ? ` (${post.year})` : ''}` : null
  return (
    <CardLink post={post}>
      <div className={body}>
        <Meta post={post} />
        <h3 className="type-post-title text-balance text-ink">{displayTitle(post)}</h3>
        {film && <p className="type-nav text-ink">{film}</p>}
        <p className="type-body line-clamp-3 text-pretty text-muted">{excerpt(post.content, 180)}</p>
        {rating && <span className="type-chip w-fit rounded-full bg-ink px-3 py-2 tabular-nums text-cream">{rating}</span>}
      </div>
    </CardLink>
  )
}

export function QuoteCard({ post }: { post: Post }) {
  const quote = textLines(post.content).slice(0, 2).join(' ')
  return (
    <CardLink post={post} className="flex flex-col gap-5 rounded-[20px] bg-rust px-8 py-9 transition-transform duration-300 hover:-translate-y-0.5">
      <p className="type-quote text-balance text-cream">“{quote}”</p>
      <p className="type-meta text-cream/80">From “{displayTitle(post)}”</p>
    </CardLink>
  )
}

export function FeedCard({ post }: { post: Post }) {
  switch (sectionOf(post).key) {
    case 'poetry':
      return <PoemCard post={post} />
    case 'galleries':
      return <GalleryCard post={post} />
    case 'films':
      return <FilmCard post={post} />
    default:
      return <MusingCard post={post} />
  }
}

// ---------- Layout helpers ----------

export function MasonryGrid({ children, columns = 3 }: { children: ReactNode; columns?: 2 | 3 }) {
  return (
    <Masonry
      breakpointCols={{ default: columns, 1199: Math.min(columns, 2), 809: 1 }}
      className="-ml-4 flex w-auto md:-ml-5 xl:-ml-6"
      columnClassName="pl-4 md:pl-5 xl:pl-6 [&>*]:mb-4 md:[&>*]:mb-5 xl:[&>*]:mb-6"
    >
      {children}
    </Masonry>
  )
}

export type FeedFilter = 'all' | SectionKey

const FILTERS: { key: FeedFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'musings', label: 'Musings' },
  { key: 'poetry', label: 'Poetry' },
  { key: 'films', label: 'Film' },
  { key: 'galleries', label: 'Gallery' },
]

export function TypeChips({ value, onChange }: { value: FeedFilter; onChange: (v: FeedFilter) => void }) {
  return (
    <div role="group" aria-label="Filter by type" className="flex gap-1.5 md:gap-2">
      {FILTERS.map((f) => {
        const active = f.key === value
        return (
          <button
            key={f.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(f.key)}
            className={`type-chip rounded-full px-3 py-2 transition-colors md:px-4 md:py-2.5 ${
              active ? 'bg-ember text-cream' : 'border border-ink/10 bg-card text-ink hover:border-ember/40'
            }`}
          >
            {f.label}
          </button>
        )
      })}
    </div>
  )
}

export function ArchiveCallout() {
  return (
    <div className="flex flex-col items-start gap-6 rounded-3xl bg-ink px-6 py-8 md:flex-row md:items-center md:gap-8 md:p-10 xl:justify-between xl:px-14 xl:py-12">
      <div className="flex flex-1 flex-col gap-2.5 xl:max-w-[560px]">
        <h2 className="type-section text-cream">Wander the archive</h2>
        <p className="type-body text-cream/75">Every poem, musing, gallery and review — sorted by month, searchable by tag.</p>
      </div>
      <Link to="/archive" className="type-nav rounded-full bg-ember px-6 py-3.5 text-cream transition-colors hover:bg-rust">
        Browse all posts
      </Link>
    </div>
  )
}
