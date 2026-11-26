import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 px-5 py-24 text-center md:py-32">
      <title>Not found | Amor Fati</title>
      <p className="type-meta text-ember">Error 404</p>
      <h1 className="type-article-title text-ink">Lost to fate</h1>
      <p className="type-lead max-w-[440px] text-muted">This page doesn’t exist — or it’s been unwritten.</p>
      <Link to="/" className="type-nav mt-3 rounded-full bg-ember px-6 py-3.5 text-cream transition-colors hover:bg-rust">
        Back to the journal
      </Link>
    </div>
  )
}
