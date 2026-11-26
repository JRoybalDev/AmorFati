import type { Post } from '@/client/lib/posts'

// Maps posts onto the four journal sections, and derives display values
// (dates, excerpts, poem lines, tags) used by the redesigned pages.

export type SectionKey = 'musings' | 'poetry' | 'galleries' | 'films'

export interface Section {
  key: SectionKey
  name: string
  path: string
  /** Singular content label, e.g. "Poetry" or "Film" */
  label: string
  /** Eyebrow shown on the section page */
  eyebrow: string
  description: string
}

export const SECTIONS: Record<SectionKey, Section> = {
  musings: {
    key: 'musings',
    name: 'Brutal Tenderness',
    path: '/brutal-tenderness',
    label: 'Musing',
    eyebrow: 'Musings',
    description: 'A collection of thoughts and musings — the unvarnished kind.',
  },
  galleries: {
    key: 'galleries',
    name: 'Sweet Disposition',
    path: '/sweet-disposition',
    label: 'Gallery',
    eyebrow: 'Galleries',
    description: 'A gallery of moments and aesthetics, mostly shot on film.',
  },
  films: {
    key: 'films',
    name: 'Cinematic Feels',
    path: '/cinematic-feels',
    label: 'Film',
    eyebrow: 'Film reviews',
    description: 'Reviews and thoughts on films — what stays with us after the credits.',
  },
  poetry: {
    key: 'poetry',
    name: 'Bittersweet',
    path: '/bittersweet',
    label: 'Poetry',
    eyebrow: 'Poetry',
    description: 'A collection of poetry — the bitter and the sweet, in verse.',
  },
}

/** Nav order used by the masthead and footer */
export const NAV_SECTIONS: Section[] = [SECTIONS.musings, SECTIONS.galleries, SECTIONS.films, SECTIONS.poetry]

export function sectionKeyOf(post: Pick<Post, 'type' | 'isPoetry'>): SectionKey {
  if (post.type === 'FILM') return 'films'
  if (post.type === 'IMAGE') return 'galleries'
  return post.isPoetry ? 'poetry' : 'musings'
}

export const sectionOf = (post: Pick<Post, 'type' | 'isPoetry'>) => SECTIONS[sectionKeyOf(post)]

export const postPath = (post: Pick<Post, 'id'>) => `/post/${post.id}`

export function displayTitle(post: Pick<Post, 'title' | 'filmTitle'>) {
  return post.title || post.filmTitle || 'Untitled'
}

// ---------- Dates ----------

const toDate = (d: Date | string) => (d instanceof Date ? d : new Date(d))

export function formatDate(d: Date | string, style: 'long' | 'month' | 'day' = 'long') {
  const date = toDate(d)
  if (style === 'month') return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  if (style === 'day') return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' })
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

export function timeAgo(d: Date | string) {
  const diff = Date.now() - toDate(d).getTime()
  const hours = Math.max(0, Math.floor(diff / 3_600_000))
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

// ---------- Text ----------

function parse(html: string) {
  return new DOMParser().parseFromString(html, 'text/html').body
}

/** Plain text from rich (Tiptap HTML) or legacy plain-text content */
export function htmlToText(html: string | null | undefined) {
  if (!html) return ''
  return (parse(html).textContent ?? '').replace(/\s+/g, ' ').trim()
}

export function excerpt(html: string | null | undefined, max = 220) {
  const text = htmlToText(html)
  if (text.length <= max) return text
  return text.slice(0, text.lastIndexOf(' ', max)).replace(/[,;:.\s]+$/, '') + '…'
}

/** Individual lines of a poem: one per paragraph or line break */
export function textLines(html: string | null | undefined): string[] {
  if (!html) return []
  const body = parse(html)
  const blocks = body.querySelectorAll('p, li, h1, h2, h3, h4')
  const raw = blocks.length
    ? Array.from(blocks).flatMap((el) => el.innerHTML.split(/<br\s*\/?>/i).map((part) => parse(part).textContent ?? ''))
    : (body.textContent ?? '').split(/\n/)
  return raw.map((l) => l.trim()).filter(Boolean)
}

export function readingTime(html: string | null | undefined) {
  const words = htmlToText(html).split(' ').filter(Boolean).length
  return `${Math.max(1, Math.round(words / 200))} min read`
}

export function tagList(tags: string | null | undefined) {
  return (tags ?? '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean)
}

export function formatRating(rating: number | null | undefined) {
  return rating == null ? null : `${rating.toFixed(1)} / 10`
}

/** Cloudinary-hosted images are transformed directly; anything else goes through fetch delivery */
export const deliveryFor = (src: string) => (src.includes('res.cloudinary.com') ? 'upload' : 'fetch')
