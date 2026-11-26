import { animate, cubicBezier } from 'motion/react'

// Smoothly pulls the window up to the top instead of jumping.
// Duration scales with distance (0.35s–0.9s); the user can interrupt by scrolling.

const pullEase = cubicBezier(0.65, 0, 0.35, 1)
const INTERRUPT_EVENTS = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function smoothScrollToTop(): Promise<void> {
  const start = window.scrollY
  if (start <= 0) return Promise.resolve()
  if (prefersReducedMotion()) {
    window.scrollTo({ top: 0, behavior: 'instant' })
    return Promise.resolve()
  }

  const duration = 0.35 + Math.min(start, 3000) / 3000 * 0.55
  return new Promise((resolve) => {
    const controls = animate(start, 0, {
      duration,
      ease: pullEase,
      // 'instant' so the global `scroll-behavior: smooth` doesn't fight each frame
      onUpdate: (y) => window.scrollTo({ top: y, behavior: 'instant' }),
      onComplete: done,
    })
    function interrupt() {
      controls.stop()
      done()
    }
    function done() {
      INTERRUPT_EVENTS.forEach((ev) => window.removeEventListener(ev, interrupt))
      resolve()
    }
    INTERRUPT_EVENTS.forEach((ev) => window.addEventListener(ev, interrupt, { passive: true, once: true }))
  })
}
