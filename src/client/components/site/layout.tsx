import type { ReactNode } from 'react'
import { Outlet } from 'react-router'
import Masthead from './Masthead'
import Footer from './Footer'
import PageTransition from './PageTransition'

/** Public site shell: masthead, sliding page content, footer */
export function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-parchment font-texturina text-ink">
      <Masthead />
      <main className="flex-1 overflow-x-clip">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  )
}

/** Full-width band with responsive side padding and a centred content column */
export function Section({
  children,
  className = '',
  innerClassName = '',
  width = 'max-w-[1120px]',
  as: Tag = 'section',
}: {
  children: ReactNode
  className?: string
  innerClassName?: string
  width?: string
  as?: 'section' | 'div' | 'header' | 'article'
}) {
  return (
    <Tag className={`px-5 md:px-8 xl:px-10 ${className}`}>
      <div className={`mx-auto w-full ${width} ${innerClassName}`}>{children}</div>
    </Tag>
  )
}

export function SectionHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <div className="flex flex-col gap-3.5 border-b border-rust/25 pb-8">
      <p className="type-meta text-ember">{eyebrow}</p>
      <h1 className="type-article-title text-ink">{title}</h1>
      <p className="type-lead max-w-[640px] text-pretty text-muted">{description}</p>
    </div>
  )
}

export function LabelRow({ label, as = 'meta' }: { label: string; as?: 'meta' | 'section' }) {
  return (
    <div className="flex items-center gap-4">
      {as === 'meta' ? (
        <p className="type-meta text-ember">{label}</p>
      ) : (
        <h2 className="type-section text-ink">{label}</h2>
      )}
      <div className="h-px flex-1 bg-rust/25" />
    </div>
  )
}

export function NothingHere({ message = 'Nothing here yet.' }: { message?: string }) {
  return (
    <div className="py-24 text-center">
      <p className="font-pirataOne text-3xl text-ink/25">{message}</p>
    </div>
  )
}
