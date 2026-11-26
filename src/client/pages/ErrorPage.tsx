import { useEffect } from 'react'
import { Link, useNavigate, useRouteError, isRouteErrorResponse } from 'react-router'
import NotFound from './NotFound'

export default function ErrorPage() {
  const error = useRouteError()
  const navigate = useNavigate()

  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error)
  }, [error])

  if (isRouteErrorResponse(error) && error.status === 404) {
    return <NotFound />
  }

  const message = error instanceof Error ? error.message : isRouteErrorResponse(error) ? error.statusText : undefined

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 bg-parchment px-5 py-24 text-center font-texturina">
      <title>Something went wrong | Amor Fati</title>
      <p className="type-meta text-ember">Error</p>
      <h1 className="type-article-title text-ink">Something went wrong</h1>
      <p className="type-lead max-w-[480px] text-muted">{message || 'An unexpected error occurred.'}</p>
      <div className="mt-3 flex gap-3">
        <button
          type="button"
          onClick={() => navigate(0)}
          className="type-nav rounded-full bg-ember px-6 py-3.5 text-cream transition-colors hover:bg-rust"
        >
          Try again
        </button>
        <Link to="/" className="type-nav rounded-full border border-ink/14 px-6 py-3.5 text-ink transition-colors hover:bg-ink/5">
          Back to the journal
        </Link>
      </div>
    </div>
  )
}
