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
    <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
      <h1 className="mb-2 text-6xl text-(--color-BGnav) font-manufacturingConsent">
        Error
      </h1>
      <h2 className="mb-6 text-2xl text-(--color-BGnav) font-manufacturingConsent">
        Something went wrong!
      </h2>
      <p className="mb-8 text-lg">
        {message || 'An unexpected error occurred.'}
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => navigate(0)}
          className="rounded bg-(--color-BGbutton) px-6 py-2 text-TEXTmain hover:bg-(--color-HOVERbutton) font-manufacturingConsent transition-colors"
        >
          Try again
        </button>
        <Link
          to="/"
          className="rounded bg-(--color-BGdivider) px-6 py-2 text-TEXTmain hover:bg-(--color-BGnav) font-manufacturingConsent transition-colors"
        >
          Return Home
        </Link>
      </div>
    </div>
  )
}
