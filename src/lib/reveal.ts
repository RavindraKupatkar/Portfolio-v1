/**
 * Driver for `.reveal` / `.reveal-stagger` elements, and for any one-shot
 * effect that should fire when an element first scrolls into view.
 *
 * ONE observer for the whole page, created lazily and shared. The original
 * implementation created ~15 separate useInView instances, each with its own
 * observer and its own React state.
 *
 * Elements are unobserved as soon as they appear — these effects fire once.
 *
 * The expensive case (the ~62-word About paragraph) does NOT use this; it runs
 * on a scroll-driven CSS timeline off the main thread. See motion.css.
 */

type Callback = () => void

let observer: IntersectionObserver | null = null
const callbacks = new WeakMap<Element, Callback>()

function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.setAttribute('data-inview', 'true')
        callbacks.get(entry.target)?.()
        callbacks.delete(entry.target)
        observer?.unobserve(entry.target)
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
  )
  return observer
}

/**
 * Observes `el`, setting `data-inview="true"` when it enters the viewport and
 * invoking `onEnter` once if given. Returns a cleanup function.
 */
export function observeReveal(el: Element | null, onEnter?: Callback): () => void {
  if (!el) return () => {}
  const io = getObserver()
  if (onEnter) callbacks.set(el, onEnter)
  io.observe(el)
  return () => {
    callbacks.delete(el)
    io.unobserve(el)
  }
}
