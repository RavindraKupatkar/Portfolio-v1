// only the published address counts: previews, copies and automated browsers stay silent
const HOST = 'ravindra-portfolio-v1.web.app'
const COUNTER = 'https://ravindra-portfolio-09.goatcounter.com/count'
const sent = new Set<string>()

/** A page view, or a named event: each at most once per page view. No cookies, no storage. */
function count(event?: string) {
  if (location.hostname !== HOST || navigator.webdriver || sent.has(event ?? '/')) return
  sent.add(event ?? '/')
  const params: Record<string, string> = event
    ? { p: event, e: 'true' }
    : { p: '/', t: document.title, r: document.referrer, q: location.search, s: `${screen.width},${screen.height},${devicePixelRatio}` }
  new Image().src = `${COUNTER}?${new URLSearchParams({ ...params, rnd: String(Math.random()) })}`
}

export function startCounting() {
  addEventListener('load', () => count())
  // auxclick: a link opened in a new tab with the middle button counts too, a right click does not
  for (const type of ['click', 'auxclick'] as const)
    addEventListener(type, (e) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-count]')
      if (el && (e.button === 0 || (e.button === 1 && el.tagName === 'A'))) count(el.dataset.count)
    })
}
