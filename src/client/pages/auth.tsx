import type { ReactNode } from 'react'
import { Link } from 'react-router'
import SignInForm from '@/client/components/auth/SignInForm'
import SignUpForm from '@/client/components/auth/SignUpForm'
import { TAGLINE } from '@/client/components/site/Masthead'

/** Two-panel auth layout: brand panel (top band on tablet/phone) + form */
function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-parchment font-texturina text-ink xl:flex-row">
      <title>{`${title} | Amor Fati`}</title>
      <meta name="robots" content="noindex" />
      <aside className="flex flex-col gap-[18px] bg-ember px-5 pt-6 pb-7 text-cream md:gap-7 md:px-10 md:pt-10 md:pb-9 xl:w-1/2 xl:justify-between xl:px-14 xl:py-12">
        <Link to="/" className="type-nav w-fit text-cream underline-offset-[6px] hover:underline">
          Back to the journal
        </Link>
        <div className="flex flex-col gap-[18px] md:gap-5">
          <Link to="/" className="type-wordmark md:type-masthead w-fit">
            Amor Fati
          </Link>
          <p className="type-tagline max-w-[440px] text-pretty">{TAGLINE}</p>
        </div>
        <p className="type-meta hidden border-t border-cream/25 pt-5 text-cream/80 xl:block">To love one’s fate — the bitter and the sweet alike.</p>
      </aside>
      <main className="flex flex-1 justify-center px-5 pt-8 pb-10 md:px-10 md:py-12 xl:items-center xl:px-14">
        <div className="w-full max-w-[400px]">{children}</div>
      </main>
    </div>
  )
}

export function SignInPage() {
  return (
    <AuthLayout title="Sign in">
      <SignInForm />
    </AuthLayout>
  )
}

export function SignUpPage() {
  return (
    <AuthLayout title="Sign up">
      <SignUpForm />
    </AuthLayout>
  )
}
