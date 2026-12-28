import { Link } from 'react-router-dom'
import { site } from '../config/site'

const socialNames = { instagram: 'Instagram', discord: 'Discord', tiktok: 'TikTok' }

export default function Footer() {
  const socials = Object.entries(site.socials).filter(([, url]) => url)
  return (
    <footer className="colophon">
      <p>{site.tagline}. {site.address ?? site.city}. Composé en Gasoek One et en Averia, une police qui est la moyenne de toutes les autres. Aucun traceur publicitaire n'a été utilisé pendant la fabrication de ce site.</p>
      <nav aria-label="Informations">
        <Link to="/contact">Nous écrire</Link><Link to="/charte">Charte</Link><Link to="/confidentialite">Tes données</Link><Link to="/mentions-legales">Mentions légales</Link>
        {socials.map(([key, url]) => <a key={key} href={url} target="_blank" rel="noreferrer">{socialNames[key]}</a>)}
        {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
      </nav>
    </footer>
  )
}
