import { Link, NavLink } from 'react-router'
import { NAV_SECTIONS } from '@/client/lib/post-meta'

const NAV = [...NAV_SECTIONS.map((s) => ({ label: s.name, to: s.path })), { label: 'Archive', to: '/archive' }]

export default function Footer() {
  return (
    <footer className="bg-umber px-5 pt-10 pb-8 text-cream md:px-8 md:pt-12 md:pb-9 xl:px-10 xl:pt-14 xl:pb-10">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-8">
        <div className="flex flex-col gap-7 md:gap-6 xl:flex-row xl:items-start xl:justify-between">
          <div className="flex max-w-[420px] flex-col gap-2.5">
            <Link to="/" className="type-wordmark">
              Amor Fati
            </Link>
            <p className="type-tagline opacity-85">To love one’s fate — the bitter and the sweet alike.</p>
          </div>
          <nav aria-label="Footer" className="flex flex-col gap-3.5 md:flex-row md:flex-wrap md:gap-6 xl:gap-7">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `type-nav underline-offset-[6px] opacity-85 transition hover:opacity-100 hover:underline ${
                    isActive ? 'underline opacity-100' : ''
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="h-px bg-cream/20" />
        <p className="type-meta text-cream/70">© {new Date().getFullYear()} Amor Fati</p>
      </div>
    </footer>
  )
}
