
import { useSignIn } from '@clerk/clerk-react'
import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router'
import { AuthButton, AuthError, AuthField, AuthHeader, AuthSwitch } from './fields'

// Only allow same-site relative redirects (e.g. /dashboard), never absolute URLs
function safeRedirect(target: string | null) {
  if (!target) return '/dashboard'
  try {
    const url = new URL(target, window.location.origin)
    if (url.origin === window.location.origin) return url.pathname + url.search + url.hash
  } catch { /* fall through */ }
  return '/dashboard'
}

export default function SignInForm() {
  const { isLoaded, signIn, setActive } = useSignIn()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isLoaded || !signIn) {
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const result = await signIn.create({
        identifier,
        password,
      })

      if (result.status === 'complete') {
        await setActive({ session: result.createdSessionId })
        navigate(safeRedirect(searchParams.get('redirect_url')))
      } else {
        // This can happen for scenarios like MFA
        // console.log(result)
        setError(
          'Multi-factor authentication is not yet supported in this custom form.',
        )
      }
    } catch (err: unknown) {
      console.error(JSON.stringify(err, null, 2))
      setError(
        (err as { errors?: { longMessage?: string }[] })?.errors?.[0]?.longMessage || 'An error occurred. Please try again.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <AuthHeader eyebrow="Members only" title="Sign in" subtitle="Pick up where you left off." />
      {error && <AuthError>{error}</AuthError>}
      <AuthField
        label="Email or username"
        name="identifier"
        type="text"
        autoComplete="username"
        required
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
      />
      <AuthField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        invalid={!!error}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <AuthButton disabled={isLoading}>{isLoading ? 'Signing in…' : 'Sign in'}</AuthButton>
      <AuthSwitch prompt="Don’t have an account?" linkText="Sign up" to="/signup" />
    </form>
  )
}
