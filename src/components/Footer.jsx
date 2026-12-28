import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { navItems } from './Header'
import Logo from './Logo'
import { Wave } from './ui'

const socialNames = { instagram: 'Instagram', discord: 'Discord', tiktok: 'TikTok' }

export default function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url)
  return (
    <footer className="footer">
      <Wave />
      <div className="footer-in">
        <div className="wrap footer-grid">
          <div>
            <Logo />
            <p>{site.tagline}. {site.address ?? site.city}.</p>
          </div>
          <nav aria-label="Le site"><h2>Le site</h2>{navItems.map((i) => <Link key={i.to} to={i.to}>{i.label}</Link>)}</nav>
          <nav aria-label="Informations">
            <h2>Informations</h2>
            <Link to="/contact">Nous écrire</Link>
            <Link to="/charte">Charte de la communauté</Link>
            <Link to="/confidentialite">Confidentialité</Link>
            <Link to="/mentions-legales">Mentions légales</Link>
          </nav>
          {(socials.length > 0 || site.email) && (
            <nav aria-label="Nous suivre"><h2>Nous suivre</h2>
              {socials.map(([key, url]) => <a key={key} href={url} target="_blank" rel="noreferrer">{socialNames[key]}</a>)}
              {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            </nav>
          )}
        </div>
        <p className="wrap footer-end">© {new Date().getFullYear()} {site.name}. Aucun traceur publicitaire sur ce site.</p>
      </div>
    </footer>
  )
}
