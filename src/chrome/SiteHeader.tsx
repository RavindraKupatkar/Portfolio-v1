import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { motion } from '../motion/motion.ts'
import { NAV, SITE } from '../content/site'

/* Scrolls away with the page without JavaScript, so its light text never sits over a light section. */
export function SiteHeader() {
  const [ready, setReady] = useState(false)
  const [solid, setSolid] = useState(false)
  const menu = useRef<HTMLDialogElement>(null)
  const paused = useSyncExternalStore(motion.subscribe, motion.paused, () => false)

  useEffect(() => {
    setReady(true)
    const io = new IntersectionObserver(([e]) => setSolid(!e.isIntersecting), { rootMargin: '-56px 0px 0px' })
    io.observe(document.getElementById('top')!)
    return () => io.disconnect()
  }, [])

  const links = (onClick?: () => void) => (
    <ul>
      {NAV.map(({ href, label }) => (
        <li key={href}>
          <a href={href} onClick={onClick}>{label}</a>
        </li>
      ))}
    </ul>
  )
  const close = () => menu.current?.close()

  return (
    <header className={`site-head${ready ? ' on' : ''}${solid ? ' solid' : ''}`}>
      <a className="brand" href="#top">{SITE.name}</a>
      <nav aria-label="Main">{links()}</nav>
      <button type="button" className="motion-btn" title="Pause motion" aria-pressed={paused} hidden={!ready} onClick={() => motion.set(!paused)}>
        <i aria-hidden="true">{paused ? '▶' : '❚❚'}</i>
        <span>Pause motion</span>
      </button>
      <button type="button" className="menu-btn" hidden={!ready} onClick={() => menu.current?.showModal()}>
        Menu
      </button>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <button type="button" onClick={close}>Close</button>
        <nav aria-label="Menu links">{links(close)}</nav>
      </dialog>
    </header>
  )
}
