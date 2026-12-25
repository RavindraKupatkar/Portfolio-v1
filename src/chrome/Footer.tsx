import { SITE } from '../content/site'

export function Footer() {
  return (
    <footer className="site-foot night">
      <div className="wrap">
        <span>{SITE.name}</span>
        <span>{SITE.location}, {SITE.timezone}</span>
        <span>Visits are counted with <a href="https://www.goatcounter.com/" target="_blank" rel="noopener">GoatCounter</a>, without cookies.</span>
      </div>
    </footer>
  )
}
