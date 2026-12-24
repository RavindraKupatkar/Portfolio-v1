import { SITE } from '../content/site'

export function Footer() {
  return (
    <footer className="site-foot night">
      <div className="wrap">
        <span>{SITE.name}</span>
        <span>{SITE.location}, {SITE.timezone}</span>
      </div>
    </footer>
  )
}
