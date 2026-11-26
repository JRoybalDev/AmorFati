import type { InputHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router'

// Shared building blocks for the sign-in and sign-up forms

export function AuthHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div className="flex flex-col gap-2 pb-2">
      <p className="type-meta text-ember">{eyebrow}</p>
      <h1 className="type-section text-ink">{title}</h1>
      <p className="type-body text-pretty text-muted">{subtitle}</p>
    </div>
  )
}

export function AuthError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="type-body rounded-xl border border-red-700/25 bg-red-700/7 px-3.5 py-3 text-red-800">
      {children}
    </p>
  )
}

export function AuthField({ label, invalid, ...input }: { label: string; invalid?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-2">
      <span className="type-meta text-muted">{label}</span>
      <input
        {...input}
        aria-invalid={invalid || undefined}
        className={`type-body w-full rounded-xl border bg-card px-4 py-3.5 text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-ember/60 ${
          invalid ? 'border-red-700/55 border-[1.5px]' : 'border-ink/14'
        }`}
      />
    </label>
  )
}

export function AuthButton({ children, disabled }: { children: ReactNode; disabled?: boolean }) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="type-nav w-full rounded-full bg-ink px-6 py-[15px] text-cream transition-colors hover:bg-umber disabled:opacity-50"
    >
      {children}
    </button>
  )
}

export function AuthSwitch({ prompt, linkText, to }: { prompt: string; linkText: string; to: string }) {
  return (
    <p className="type-body flex justify-center gap-1.5 pt-2 text-muted">
      {prompt}
      <Link to={to} className="type-nav text-ember underline underline-offset-4 hover:text-umber">
        {linkText}
      </Link>
    </p>
  )
}
