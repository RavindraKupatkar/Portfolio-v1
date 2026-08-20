/**
 * Driver for `.reveal` and `.reveal-stagger` elements.
 *
 * ONE observer for the whole page, created lazily and shared. The previous
 * implementation created ~15 separate useInView instances, one per animated
 * component, each with its own observer and its own React state.
 *
 * Elements are unobserved as soon as they appear — these reveals fire once.
 *
 * The expensive case (the 372-character About paragraph) does NOT use this; it
 * runs on a scroll-driven CSS timeline off the main thread. See motion.css.
 */

let observer: IntersectionObserver | null = null

function getObserver(): IntersectionObserver {
  observer ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-inview', 'true')
          observer?.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
  )
  return observer
}

/** Returns a cleanup function. */
export function observeReveal(el: Element | null): () => void {
  if (!el) return () => {}
  const io = getObserver()
  io.observe(el)
  return () => io.unobserve(el)
}
