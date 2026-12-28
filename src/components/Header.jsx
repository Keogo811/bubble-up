import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { features } from '../config/site'
import { useAuth } from '../context/Auth'
import Avatar from './Avatar'
import Icon from './Icon'
import Logo from './Logo'
import { Button, IconButton } from './ui'

export const navItems = [
  { to: '/evenements', label: 'Événements' },
  features.duo && { to: '/binome', label: 'Trouver un binôme' },
  features.membership && { to: '/adhesion', label: 'Adhésion' },
  { to: '/asso', label: "L'asso" },
  features.business && { to: '/entreprises', label: 'Entreprises' },
].filter(Boolean)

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
    <header className="header">
      <div className="wrap header-in">
        <Link to="/" aria-label="Bubble Up, accueil"><Logo /></Link>
        <nav className={`nav ${open ? 'is-open' : ''}`} id="menu" aria-label="Menu principal">
          {navItems.map((item) => <NavLink key={item.to} to={item.to}>{item.label}</NavLink>)}
          {isTeam && <NavLink to="/equipe" className="nav-team"><Icon name="shield" />Équipe</NavLink>}
        </nav>
        <div className="header-end">
          {ready && (user
            ? <Link to="/profil" className="me"><Avatar avatar={profile?.avatar} size={46} /><span>{profile?.username ?? 'Mon profil'}</span></Link>
            : <Button to="/connexion" size="sm" kind="ghost">Connexion</Button>)}
          <IconButton className="burger" icon={open ? 'close' : 'menu'} label={open ? 'Fermer le menu' : 'Ouvrir le menu'} aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)} />
        </div>
      </div>
    </header>
  )
}
