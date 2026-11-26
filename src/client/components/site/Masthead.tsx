import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { SignedIn, SignedOut, SignOutButton } from '@clerk/clerk-react'
import { NAV_SECTIONS } from '@/client/lib/post-meta'

export const TAGLINE =
  'Welcome to a world away from superficial: one with raw insights and emotions. This is for the bitter and the sweet.'

const NAV = [...NAV_SECTIONS.map((s) => ({ label: s.name, to: s.path })), { label: 'Archive', to: '/archive' }]

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `type-nav text-cream underline-offset-[6px] transition-colors hover:text-parchment hover:underline ${
    isActive ? 'underline' : ''
  }`

export default function Masthead() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const reduceMotion = useReducedMotion()

  useEffect(() => setOpen(false), [pathname])

  return (
    <header className="bg-ember text-cream">
      {/* Tablet + desktop */}
      <div className="hidden px-10 pt-7 md:block">
        <div className="mx-auto flex max-w-[1120px] flex-col items-center gap-5">
          <div className="flex w-full items-center justify-between">
            <span className="type-meta text-cream/80">A journal of the bitter &amp; the sweet</span>
            <SignedOut>
              <span className="type-meta text-cream/80">Est. 2025</span>
            </SignedOut>
            <SignedIn>
              <Link to="/dashboard" className="type-meta text-cream/80 hover:text-cream">
                Dashboard
              </Link>
            </SignedIn>
          </div>
          <Link to="/" className="type-masthead text-center">
            Amor Fati
          </Link>
          <p className="type-tagline max-w-[620px] text-center text-balance">{TAGLINE}</p>
          <nav
            aria-label="Sections"
            className="flex w-full flex-wrap justify-center gap-x-10 gap-y-2 border-t-2 border-rust pt-[18px] pb-5"
          >
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className={navLinkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Phone */}
      <div className="px-5 md:hidden">
        <div className="flex h-16 items-center justify-between">
          <Link to="/" className="type-wordmark">
            Amor Fati
          </Link>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="relative h-8 w-8"
          >
            <span
              className={`absolute left-1 h-0.5 w-6 rounded bg-cream transition-all duration-300 ${
                open ? 'top-[15px] rotate-45' : 'top-[10px]'
              }`}
            />
            <span
              className={`absolute left-1 h-0.5 w-6 rounded bg-cream transition-all duration-300 ${
                open ? 'top-[15px] -rotate-45' : 'top-[20px]'
              }`}
            />
          </button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="drawer"
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.4, bounce: 0.1 }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-2 pb-1">
                <p className="type-tagline">{TAGLINE}</p>
                <nav aria-label="Sections" className="flex flex-col items-start gap-[18px] border-t-2 border-rust pt-5 pb-7">
                  {NAV.map((item) => (
                    <NavLink key={item.to} to={item.to} className={navLinkClass}>
                      {item.label}
                    </NavLink>
                  ))}
                  <SignedIn>
                    <NavLink to="/dashboard" className={navLinkClass}>
                      Dashboard
                    </NavLink>
                    <SignOutButton>
                      <button type="button" className="type-nav text-cream/80 hover:text-cream">
                        Sign out
                      </button>
                    </SignOutButton>
                  </SignedIn>
                </nav>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
