import { useNavigate } from 'react-router-dom'
import { api, isDemo } from '../services'
import { useAuth } from '../context/Auth'

// Visible uniquement en démonstration : passer d'un rôle à l'autre en un clic.
export default function DemoBar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  if (!isDemo) return null
  const go = (kind, path) => async () => { await (kind ? api.demoSignIn(kind) : api.signOut()); navigate(path) }
  const roles = [[null, 'Visiteur', '/'], ['demo-membre', 'Membre', '/profil'], ['demo-admin', 'Équipe', '/equipe']]
  return (
    <div className="demo-bar" role="region" aria-label="Démonstration">
      <span>Démo, données fictives. Voir comme :</span>
      <div className="seg">
        {roles.map(([id, label, path]) => <button key={label} type="button" className={(user?.uid ?? null) === id ? 'is-on' : ''} aria-pressed={(user?.uid ?? null) === id} onClick={go(id, path)}>{label}</button>)}
      </div>
    </div>
  )
}
