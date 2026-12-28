import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { features, site } from '../config/site'
import { useAuth } from '../context/Auth'
import Avatar from './Avatar'
import Logo from './Logo'

export const navItems = [
  { to: '/evenements', label: 'Programme' },
  features.duo && { to: '/binome', label: 'Trouver un binôme' },
  features.membership && { to: '/adhesion', label: 'Adhésion' },
  { to: '/asso', label: "L'asso" },
  features.business && { to: '/entreprises', label: 'Entreprises' },
].filter(Boolean).map((item, i) => ({ ...item, n: i + 1 }))

export const chapter = (to) => navItems.find((i) => i.to === to)?.n

export default function Header() {
  const { ready, user, profile, isTeam } = useAuth()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.classList.add('no-scroll')
    return () => { document.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll') }
  }, [open])

  return (
    <header className={`spine ${open ? 'is-open' : ''}`}>
      <div className="spine-top">
        <Link to="/" aria-label={`${site.name}, accueil`}><Logo /></Link>
        <button type="button" className="spine-toggle" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>{open ? 'Fermer' : 'Sommaire'}</button>
      </div>
      <nav id="menu" aria-label="Menu principal">
        <h2>Sommaire</h2>
        {navItems.map((item) => <NavLink key={item.to} to={item.to}><span>{item.label}</span><i aria-hidden="true" /><b>{item.n}</b></NavLink>)}
        {isTeam && <NavLink to="/equipe" className="spine-team"><span>Espace équipe</span><i aria-hidden="true" /><b>+</b></NavLink>}
        <div className="spine-me">
          {ready && (user
            ? <Link to="/profil"><Avatar avatar={profile?.avatar} size={54} /><span><b>{profile?.username ?? 'Mon profil'}</b><small>Ma fiche</small></span></Link>
            : <><Link to="/connexion" className="btn">Connexion</Link><Link to="/connexion?mode=inscription">Pas encore de compte</Link></>)}
        </div>
      </nav>
    </header>
  )
}
