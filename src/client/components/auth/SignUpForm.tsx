import { SignUp } from '@clerk/clerk-react'
import React, { useState } from 'react'
import { AuthButton, AuthError, AuthField, AuthHeader, AuthSwitch } from './fields'

// Clerk's sign-up form, restyled to match the site (Parchment surface, white inputs, Ink pill button)
const clerkAppearance = {
  variables: {
    colorPrimary: '#180F00',
    colorText: '#180F00',
    colorTextSecondary: '#6B7280',
    colorBackground: '#FFF5D6',
    colorInputBackground: '#FFFFFF',
    colorInputText: '#180F00',
    colorDanger: '#B91C1C',
    fontFamily: 'Texturina, serif',
    fontSize: '15px',
    borderRadius: '12px',
  },
  elements: {
    rootBox: 'w-full',
    cardBox: 'w-full shadow-none border-0',
    card: 'w-full bg-transparent shadow-none border-0 p-0 gap-5',
    header: 'hidden',
    formFieldLabel: 'type-meta text-muted',
    formFieldInput: 'type-body rounded-xl border-ink/14 bg-card px-4 py-3 text-ink focus:border-ember/60',
    formButtonPrimary: 'type-nav normal-case rounded-full bg-ink py-3.5 text-cream shadow-none hover:bg-umber',
    socialButtonsBlockButton: 'rounded-xl border-ink/14 bg-card',
    dividerLine: 'bg-ink/10',
    dividerText: 'type-meta text-muted',
    footer: 'hidden',
    formFieldErrorText: 'type-body text-red-800',
    otpCodeFieldInput: 'rounded-xl border-ink/14 bg-card',
  },
}

function Steps({ step }: { step: 1 | 2 }) {
  return (
    <div aria-hidden className="flex gap-2.5 pb-1.5">
      <span className="h-1 flex-1 rounded-full bg-ember" />
      <span className={`h-1 flex-1 rounded-full ${step === 2 ? 'bg-ember' : 'bg-ink/12'}`} />
    </div>
  )
}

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
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-5">
        <div>
          <Steps step={1} />
          <AuthHeader
            eyebrow="Step 1 of 2 · Invitation only"
            title="Sign up"
            subtitle="Amor Fati is a private journal. Enter your access code to create an account."
          />
        </div>
        {error && <AuthError>{error}</AuthError>}
        <AuthField
          label="Access code"
          name="code"
          type="text"
          autoComplete="off"
          value={code}
          invalid={!!error}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Enter your access code"
        />
        <AuthButton disabled={isChecking || !code}>{isChecking ? 'Checking…' : 'Continue'}</AuthButton>
        <AuthSwitch prompt="Already have an account?" linkText="Sign in" to="/signin" />
      </form>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <Steps step={2} />
        <AuthHeader eyebrow="Step 2 of 2 · Create your account" title="Almost there" subtitle="Code accepted. Choose a username and password to finish." />
      </div>
      <SignUp path="/signup" routing="path" signInUrl="/signin" forceRedirectUrl="/dashboard" appearance={clerkAppearance} />
      <p className="type-meta text-center text-muted">Secured by Clerk</p>
      <AuthSwitch prompt="Already have an account?" linkText="Sign in" to="/signin" />
    </div>
  )
}
