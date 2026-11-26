import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { animate, cubicBezier, useReducedMotion } from 'motion/react'
import { smoothScrollToTop } from '@/client/lib/scroll'

// Full-width page slide, following the order of the site's navigation:
//   1. A link click is intercepted and the current page slides a full width toward the edge
//      (left when moving forward in the order, right when moving back) while fading out.
//   2. Then the route changes; the new page starts a full width off on the opposite side,
//      waits briefly for its images, and glides in while fading in.
// Back/forward buttons and programmatic navigation only play the enter half.

const PAGE_ORDER = ['/', '/brutal-tenderness', '/sweet-disposition', '/cinematic-feels', '/bittersweet', '/archive']
const rankOf = (path: string) => {
  const i = PAGE_ORDER.indexOf(path)
  if (i >= 0) return i
  return path.startsWith('/post/') ? PAGE_ORDER.length : PAGE_ORDER.length + 1
}

const DURATION = 0.45
const IMAGE_WAIT_MS = 500
const exitEase = cubicBezier(0.5, 0, 0.75, 0.5) // accelerates off the edge
const enterEase = cubicBezier(0.25, 0.5, 0.5, 1) // decelerates into place
const fadeEase = cubicBezier(0.42, 0, 0.58, 1)

/** offset is in page widths: 1 = one full width to the right */
function place(el: HTMLElement, offset: number, opacity: number) {
  el.style.transform = `translateX(${offset * el.offsetWidth}px)`
  el.style.opacity = String(opacity)
}

function clear(el: HTMLElement) {
  el.style.transform = ''
  el.style.opacity = ''
}

function slide(el: HTMLElement, from: number, to: number, ease: (t: number) => number) {
  const entering = to === 0
  return new Promise<void>((resolve) => {
    animate(0, 1, {
      duration: DURATION,
      ease: 'linear',
      onUpdate: (t) => {
        const fade = fadeEase(t)
        place(el, from + (to - from) * ease(t), entering ? fade : 1 - fade)
      },
      onComplete: () => resolve(),
    })
  })
}

const twoFrames = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())))

function imagesReady(el: HTMLElement) {
  const decoded = Promise.all(Array.from(el.querySelectorAll('img')).map((img) => img.decode().catch(() => undefined)))
  return Promise.race([decoded, new Promise((r) => setTimeout(r, IMAGE_WAIT_MS))])
}

export default function PageTransition({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const reduceMotion = useReducedMotion()

  const busy = useRef(false) // a transition is running; extra clicks are ignored
  const exited = useRef(false) // the exit half already played for this navigation
  const prevPath = useRef(pathname)
  const direction = useRef(1)

  // Exit: intercept in-app link clicks before React Router handles them
  useEffect(() => {
    if (reduceMotion) return
    const onClick = async (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element | null)?.closest?.('a[href]')
      if (!(link instanceof HTMLAnchorElement)) return
      if ((link.target && link.target !== '_self') || link.hasAttribute('download') || link.hasAttribute('data-no-transition')) return
      const url = new URL(link.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return

      e.preventDefault()
      const el = ref.current
      if (busy.current || !el) return
      busy.current = true
      direction.current = rankOf(url.pathname) >= rankOf(window.location.pathname) ? 1 : -1
      // Pull the reader up to the top while the page slides away
      await Promise.all([slide(el, 0, -direction.current, exitEase), smoothScrollToTop()])
      exited.current = true
      navigate(url.pathname + url.search + url.hash)
    }
    window.addEventListener('click', onClick, true)
    return () => window.removeEventListener('click', onClick, true)
  }, [navigate, reduceMotion])

  // Enter: runs whenever the route changes
  useLayoutEffect(() => {
    const prev = prevPath.current
    if (prev === pathname) return
    prevPath.current = pathname
    // Usually already at the top (the exit pulled us up); back/forward and redirects pull up here
    void smoothScrollToTop()

    const el = ref.current
    if (reduceMotion || !el) {
      busy.current = false
      return
    }
    if (!exited.current) direction.current = rankOf(pathname) >= rankOf(prev) ? 1 : -1
    exited.current = false

    place(el, direction.current, 0)
    ;(async () => {
      try {
        await Promise.all([twoFrames(), imagesReady(el)])
        await slide(el, direction.current, 0, enterEase)
      } finally {
        clear(el)
        busy.current = false
      }
    })()
  }, [pathname, reduceMotion])

  return (
    <div ref={ref} className="will-change-transform">
      {children}
    </div>
  )
}
