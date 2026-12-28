import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { img } from '../lib/images'
import { navItems } from './Header'

const socialNames = { instagram: 'Instagram', discord: 'Discord', tiktok: 'TikTok' }

export default function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url)
  return (
    <footer className="footer">
      <img className="footer-crowd" src={img('groupe-soir')} alt="" width="1400" height="520" loading="lazy" />
      <div className="footer-in">
        <div className="wrap footer-grid">
          <div><p className="footer-title">À bientôt au club !</p><p>{site.tagline}. {site.address ?? site.city}.</p></div>
          <nav aria-label="Le site">{navItems.map((i) => <Link key={i.to} to={i.to}>{i.label}</Link>)}</nav>
          <nav aria-label="Informations">
            <Link to="/contact">Nous écrire</Link><Link to="/charte">Charte de la communauté</Link><Link to="/confidentialite">Tes données</Link><Link to="/mentions-legales">Mentions légales</Link>
            {socials.map(([key, url]) => <a key={key} href={url} target="_blank" rel="noreferrer">{socialNames[key]}</a>)}
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
          </nav>
        </div>
      </div>
    </footer>
  )
}
