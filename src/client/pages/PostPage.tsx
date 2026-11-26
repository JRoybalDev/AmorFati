import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import GlobalLoader from '@/client/components/GlobalLoader'
import { CloudImage } from '@/client/components/CloudImage'
import { Section, LabelRow } from '@/client/components/site/layout'
import { Cover, PoemLines, Tags } from '@/client/components/feed/cards'
import NotFound from '@/client/pages/NotFound'
import { PostsApi, type Post } from '@/client/lib/posts'
import { usePosts } from '@/client/lib/use-posts'
import { renderRichContent } from '@/client/lib/render-rich-content'
import {
  deliveryFor,
  displayTitle,
  excerpt,
  formatDate,
  formatRating,
  postPath,
  readingTime,
  sectionKeyOf,
  sectionOf,
  textLines,
} from '@/client/lib/post-meta'

// ---------- Pieces ----------

function Byline({ items }: { items: string[] }) {
  return (
    <div className="flex items-center justify-center gap-2.5 md:gap-3.5">
      {items.map((item, i) => (
        <span key={item} className="flex items-center gap-2.5 md:gap-3.5">
          {i > 0 && <span aria-hidden className="size-1 rounded-full bg-ember" />}
          <span className="type-meta text-muted">{item}</span>
        </span>
      ))}
    </div>
  )
}

function Ornament() {
  return (
    <div aria-hidden className="flex items-center justify-center gap-2.5 py-1">
      <span className="size-1.5 rotate-45 rounded-full bg-rust" />
      <span className="size-2 rotate-45 rounded-full bg-ember" />
      <span className="size-1.5 rotate-45 rounded-full bg-rust" />
    </div>
  )
}

function RichText({ html, className }: { html: string | null; className: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: renderRichContent(html) }} />
}

function PrevNext({ prev, next }: { prev?: Post; next?: Post }) {
  if (!prev && !next) return null
  const card = (post: Post, dir: 'Previous' | 'Next') => (
    <Link
      to={postPath(post)}
      className={`flex flex-1 flex-col gap-1.5 rounded-[14px] bg-card px-5 py-[18px] shadow-card transition-transform hover:-translate-y-0.5 ${
        dir === 'Next' ? 'md:items-end md:text-right' : ''
      }`}
    >
      <span className="type-meta text-muted">{dir}</span>
      <span className="type-post-title text-balance text-ink">{displayTitle(post)}</span>
    </Link>
  )
  return (
    <nav aria-label="More posts" className="flex w-full flex-col gap-3 border-t border-ink/10 pt-7 md:flex-row md:gap-4">
      {prev ? card(prev, 'Previous') : <span className="hidden flex-1 md:block" />}
      {next ? card(next, 'Next') : <span className="hidden flex-1 md:block" />}
    </nav>
  )
}

function RelatedCard({ post }: { post: Post }) {
  const section = sectionOf(post)
  const isPoem = section.key === 'poetry'
  const image = post.images[0]
  return (
    <Link to={postPath(post)} className="flex flex-col overflow-hidden rounded-[20px] bg-card shadow-card transition-transform hover:-translate-y-0.5">
      {image && !isPoem && <Cover src={image} alt={displayTitle(post)} width={560} height={400} className="h-[180px] md:h-40 xl:h-[200px]" />}
      <div className="flex flex-col gap-2 px-[22px] pt-5 pb-6">
        <p className="type-meta text-muted">
          {section.name} · {section.label}
        </p>
        <h3 className="type-post-title text-balance text-ink">{displayTitle(post)}</h3>
        {isPoem ? (
          <PoemLines lines={textLines(post.content).slice(0, 2)} className="pt-1" />
        ) : (
          !image && <p className="type-body line-clamp-2 text-muted">{excerpt(post.content, 120)}</p>
        )}
      </div>
    </Link>
  )
}

function Lightbox({ images, index, onClose, onStep }: { images: string[]; index: number; onClose: () => void; onStep: (d: number) => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onStep(1)
      if (e.key === 'ArrowLeft') onStep(-1)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onStep])
  const src = images[index]
  return (
    <div role="dialog" aria-modal="true" aria-label={`Photo ${index + 1} of ${images.length}`} onClick={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/92 p-4 md:p-10">
      <CloudImage
        src={src}
        alt={`Photo ${index + 1}`}
        width={1400}
        height={1400}
        crop="limit"
        quality="auto:best"
        deliveryType={deliveryFor(src)}
        loading="eager"
        className="max-h-full max-w-[min(100%,1400px)] cursor-zoom-out rounded-lg object-contain"
      />
      <span className="type-meta absolute bottom-5 left-1/2 -translate-x-1/2 text-cream/70 tabular-nums">
        {String(index + 1).padStart(2, '0')} / {String(images.length).padStart(2, '0')}
      </span>
    </div>
  )
}

// ---------- Bodies by post type ----------

function FilmBody({ post }: { post: Post }) {
  const rating = formatRating(post.rating)
  const facts = [
    ['Year', post.year],
    ['Rating', rating],
  ].filter((f): f is [string, string] => Boolean(f[1]))
  return (
    <>
      {(post.filmTitle || post.images[0]) && (
        <div className="flex items-center gap-4 rounded-2xl bg-card p-4 shadow-card md:gap-5">
          {post.images[0] && (
            <CloudImage
              src={post.images[0]}
              alt={post.filmTitle || 'Poster'}
              width={168}
              height={248}
              crop="fill"
              deliveryType={deliveryFor(post.images[0])}
              className="h-[106px] w-[72px] shrink-0 rounded-[10px] object-cover md:h-[124px] md:w-[84px]"
            />
          )}
          <div className="flex flex-1 flex-col gap-2.5">
            <p className="type-meta text-ember">The film</p>
            <p className="type-post-title text-ink">{post.filmTitle || displayTitle(post)}</p>
            <div className="flex flex-wrap gap-4 md:gap-6">
              {facts.map(([k, v]) => (
                <div key={k} className="flex flex-col gap-0.5">
                  <span className="type-meta text-muted">{k}</span>
                  <span className="type-body tabular-nums text-ink">{v}</span>
                </div>
              ))}
              {post.link && (
                <a href={post.link} target="_blank" rel="noopener noreferrer" className="type-nav self-end text-ember underline underline-offset-4 hover:text-umber">
                  View on TMDB
                </a>
              )}
            </div>
          </div>
        </div>
      )}
      <RichText html={post.content} className="article-body type-article text-pretty text-ink" />
    </>
  )
}

function PoemBody({ post }: { post: Post }) {
  return (
    <div className="flex w-full flex-col items-center gap-6 rounded-[18px] bg-card px-6 py-10 shadow-card md:gap-8 md:rounded-3xl md:px-16 md:py-14 xl:px-20 xl:py-[72px]">
      <RichText html={post.content} className="poem-body type-poem-body w-full text-ink" />
      <Ornament />
    </div>
  )
}

function GalleryBody({ post, onOpen }: { post: Post; onOpen: (i: number) => void }) {
  // Rhythm: wide, pair, wide, pair…
  const rows: number[][] = []
  let i = 0
  while (i < post.images.length) {
    const wide = rows.length % 2 === 0
    const row = wide ? [i] : [i, i + 1].filter((n) => n < post.images.length)
    rows.push(row)
    i += row.length
  }
  const figure = (i: number, tall: boolean) => (
    <figure key={i} className="flex flex-1 flex-col gap-2.5">
      <button type="button" onClick={() => onOpen(i)} className="cursor-zoom-in overflow-hidden rounded-xl md:rounded-2xl" aria-label={`Open photo ${i + 1}`}>
        <Cover
          src={post.images[i]}
          alt={`${displayTitle(post)} — photo ${i + 1}`}
          width={tall ? 1120 : 2240}
          height={tall ? 1280 : 1280}
          className={tall ? 'h-[420px] md:h-[420px] xl:h-[560px]' : 'h-[260px] md:h-[440px] xl:h-[640px]'}
        />
      </button>
      <figcaption className="type-meta tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</figcaption>
    </figure>
  )
  return (
    <div className="flex flex-col gap-[18px] md:gap-4 xl:gap-5">
      {rows.map((row, r) => (
        <div key={r} className="flex flex-col gap-[18px] md:flex-row md:gap-4 xl:gap-5">
          {row.map((i) => figure(i, row.length > 1))}
        </div>
      ))}
    </div>
  )
}

// ---------- Page ----------

function Column({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto flex w-full max-w-[680px] flex-col gap-6 ${className}`}>{children}</div>
}

export default function PostPage() {
  const { id = '' } = useParams()
  const [post, setPost] = useState<Post | null>(null)
  const [missing, setMissing] = useState(false)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const { posts: all } = usePosts()

  useEffect(() => {
    let cancelled = false
    setPost(null)
    setMissing(false)
    PostsApi.getOne(id).then(
      (p) => !cancelled && setPost(p),
      () => !cancelled && setMissing(true)
    )
    return () => {
      cancelled = true
    }
  }, [id])

  const { prev, next, related } = useMemo(() => {
    if (!all || !post) return { related: [] as Post[] }
    const i = all.findIndex((p) => p.id === post.id)
    const others = all.filter((p) => p.id !== post.id)
    const key = sectionKeyOf(post)
    const related = [...others.filter((p) => sectionKeyOf(p) === key), ...others.filter((p) => sectionKeyOf(p) !== key)].slice(0, 3)
    // List is newest-first: "previous" is the older post, "next" the newer one
    return { prev: i >= 0 ? all[i + 1] : undefined, next: i > 0 ? all[i - 1] : undefined, related }
  }, [all, post])

  const closeLightbox = useCallback(() => setLightbox(null), [])
  const stepLightbox = useCallback(
    (d: number) => setLightbox((i) => (i === null || !post ? i : (i + d + post.images.length) % post.images.length)),
    [post]
  )

  if (missing) return <NotFound />
  if (!post) return <GlobalLoader />

  const section = sectionOf(post)
  const kind = section.key
  const title = displayTitle(post)
  const byline =
    kind === 'galleries'
      ? ['Amor Fati', formatDate(post.createdAt), `${post.images.length} photos`]
      : ['Amor Fati', formatDate(post.createdAt), readingTime(post.content)]
  // Musings may carry a hero image; galleries show theirs in the sequence, films in the film card
  const hero = kind === 'musings' ? post.images[0] : undefined

  return (
    <article>
      <title>{`${title} | Amor Fati`}</title>

      <Section className="pt-9 pb-6 md:pt-12 md:pb-8 xl:pt-16 xl:pb-10" width="max-w-[800px]" innerClassName="flex flex-col items-center gap-4 text-center md:gap-5" as="header">
        <Link to={section.path} className="type-meta text-ember hover:text-umber">
          {section.name} · {kind === 'films' ? 'Film review' : section.label}
        </Link>
        <h1 className="type-article-title text-balance text-ink">{title}</h1>
        {kind === 'galleries' && post.content && <p className="type-lead max-w-[640px] text-muted">{excerpt(post.content, 200)}</p>}
        <Byline items={byline} />
      </Section>

      {hero && (
        <Section className="pb-2" innerClassName="overflow-hidden rounded-2xl md:rounded-3xl">
          <Cover src={hero} alt={title} width={2240} height={1080} className="h-[260px] md:h-[420px] xl:h-[540px]" />
        </Section>
      )}

      {kind === 'galleries' ? (
        <Section className="pb-10 md:pb-12 xl:pb-14">
          <GalleryBody post={post} onOpen={setLightbox} />
        </Section>
      ) : (
        <Section className="pt-6 pb-10 md:pt-8 md:pb-12 xl:pt-10 xl:pb-14">
          <Column>
            {kind === 'poetry' ? <PoemBody post={post} /> : kind === 'films' ? <FilmBody post={post} /> : (
              <RichText html={post.content} className="article-body type-article text-pretty text-ink" />
            )}
          </Column>
        </Section>
      )}

      <Section className="pb-12 md:pb-16">
        <Column className={kind === 'films' || kind === 'musings' ? '' : 'items-center'}>
          <Tags tags={post.tags} max={8} />
          <PrevNext prev={prev} next={next} />
        </Column>
      </Section>

      {related.length > 0 && (
        <Section className="pb-14 md:pb-[72px] xl:pb-[88px]" innerClassName="flex flex-col gap-6">
          <LabelRow label="Keep reading" as="section" />
          <div className="grid gap-4 md:grid-cols-3 md:gap-4 xl:gap-6">
            {related.map((p) => (
              <RelatedCard key={p.id} post={p} />
            ))}
          </div>
        </Section>
      )}

      {lightbox !== null && <Lightbox images={post.images} index={lightbox} onClose={closeLightbox} onStep={stepLightbox} />}
    </article>
  )
}
