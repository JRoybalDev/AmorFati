
import { SignUp } from '@clerk/clerk-react'
import React, { useState } from 'react'

export default function SignUpForm() {
  const [code, setCode] = useState('')
  const [isAllowed, setIsAllowed] = useState(false)
  const [isChecking, setIsChecking] = useState(false)
  const [error, setError] = useState('')

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsChecking(true)
    setError('')
    try {
      const res = await fetch('/api/signup/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.valid) {
        setIsAllowed(true)
      } else {
        setError(data.error || 'Invalid access code')
      }
    } catch {
      setError('Could not verify the access code. Please try again.')
    } finally {
      setIsChecking(false)
    }
  }

  if (!isAllowed) {
    return (
      <form onSubmit={handleCodeSubmit} className="space-y-6 w-full max-w-sm mx-auto">
        {error && <p className="text-sm text-red-500">{error}</p>}
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700">
            Access Code
          </label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="mt-1 py-2 px-4 block w-full rounded-md border border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm text-gray-700"
            placeholder="Enter access code to sign up"
          />
        </div>
        <button
          type="submit"
          disabled={isChecking || !code}
          className="flex w-full justify-center rounded-md border border-transparent bg-black px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50"
        >
          {isChecking ? 'Checking...' : 'Continue'}
        </button>
      </form>
    )
  }

  return (
    <div className="flex justify-center">
      <SignUp
        path="/signup"
        routing="path"
        signInUrl="/signin"
        forceRedirectUrl="/dashboard"
        appearance={{
          elements: {
            formButtonPrimary: 'bg-black hover:bg-gray-800 text-white text-sm normal-case',
            card: 'shadow-none border border-gray-200 rounded-xl',
            headerTitle: 'text-gray-900',
            headerSubtitle: 'text-gray-500',
            socialButtonsBlockButton: 'text-gray-600 border-gray-200 hover:bg-gray-50',
            formFieldInput: 'border-gray-300 focus:ring-black focus:border-black',
            footerActionLink: 'text-black hover:text-gray-800'
          }
        }}
      />
    </div>
  )
}
