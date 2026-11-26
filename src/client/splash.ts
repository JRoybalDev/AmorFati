// Lifts the loading screen (markup + styles live inline in index.html) once the app is ready.

const MIN_VISIBLE_MS = 1100 // long enough for the wordmark to animate in
const MAX_WAIT_MS = 5000 // never hold the site hostage to a slow request

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function hideSplashWhenReady(ready: Promise<unknown>) {
  const el = document.getElementById('splash')
  if (!el || el.classList.contains('is-leaving')) return

  await Promise.race([Promise.allSettled([ready, document.fonts?.ready]), wait(MAX_WAIT_MS)])

  // performance.now() counts from navigation start, i.e. when the splash first painted
  const shown = performance.now()
  if (shown < MIN_VISIBLE_MS) await wait(MIN_VISIBLE_MS - shown)

  el.classList.add('is-leaving')
  const remove = () => el.remove()
  el.addEventListener('transitionend', remove, { once: true })
  setTimeout(remove, 1500) // fallback if transitionend never fires
}
