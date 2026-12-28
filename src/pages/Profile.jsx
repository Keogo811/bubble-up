import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EventTable from '../components/EventCard'
import ProfileForm from '../components/ProfileForm'
import { Button, Dialog, Empty, Field, Loading, useAction } from '../components/ui'
import { api } from '../services'
import { features, plans } from '../config/site'
import { useAuth } from '../context/Auth'
import { downloadFile } from '../lib/calendar'
import { formatDate, isPast } from '../lib/dates'
import { useEvents } from '../lib/events'
import { useTitle } from '../lib/hooks'

const STAMPS = 10
const canDownload = import.meta.env.VITE_PREVIEW !== 'true'

function Loyalty({ count }) {
  const filled = count === 0 ? 0 : ((count - 1) % STAMPS) + 1
  const left = STAMPS - filled
  return (
    <section className="loyalty" aria-label="Parties jouées">
      <h2>Parties jouées</h2>
      <p>{count === 0 ? 'Une case par partie où tu viens.' : left === 0 ? 'Page remplie, bravo !' : `Encore ${left} ${left > 1 ? 'cases' : 'case'} pour finir la page.`}</p>
      <div role="img" aria-label={`${filled} cases sur ${STAMPS}`}>{Array.from({ length: STAMPS }, (_, i) => <i key={i} className={i < filled ? 'is-full' : ''} />)}</div>
    </section>
  )
}

function DeleteAccount({ onClose }) {
  const [password, setPassword] = useState('')
  const { busy, run } = useAction()
  const navigate = useNavigate()
  const submit = async (e) => {
    e.preventDefault()
    const { ok } = await run(() => api.deleteAccount(password), 'Ton compte et tes données ont été supprimés.')
    if (ok) navigate('/')
  }
  return (
    <Dialog title="Supprimer mon compte" onClose={onClose}>
      <form className="stack" onSubmit={submit}>
        <p>Ton profil, tes inscriptions, tes messages et tes binômes seront effacés. <b>C'est définitif.</b></p>
        <Field label="Confirme avec ton mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        <div className="row dialog-actions"><Button kind="ghost" onClick={onClose}>Garder mon compte</Button><Button type="submit" kind="danger" busy={busy}>Tout supprimer</Button></div>
      </form>
    </Dialog>
  )
}

export default function Profile() {
  useTitle('Ma fiche')
  const { user, profile, myEvents } = useAuth()
  const { all, loading } = useEvents()
  const navigate = useNavigate()
  const { busy, run } = useAction()
  const [deleting, setDeleting] = useState(false)
  if (!user) return null

  const mine = all.filter((e) => myEvents.has(e.id))
  const coming = mine.filter((e) => !isPast(e))
  const attended = mine.filter((e) => isPast(e) && !e.cancelled).length
  const plan = plans.find((p) => p.id === (profile?.plan ?? 'decouverte')) ?? plans[0]
  const exportAll = () => run(async () => downloadFile('mes-donnees-bubble-up.json', JSON.stringify(await api.exportData(user.uid), null, 2), 'application/json'))

  return (
    <div className="profile">
      <section className="member-card">
        <Avatar avatar={profile?.avatar} size={170} stats={[profile?.games?.length ?? 0, profile?.availability?.length ?? 0]} />
        <div>
          <h1>{profile?.username ?? 'Nouvelle fiche'}</h1>
          <dl className="facts">
            {features.membership && <div><dt>Formule</dt><dd>{plan.name}{profile?.planUntil && `, jusqu'au ${formatDate(profile.planUntil).toLowerCase()}`}</dd></div>}
            <div><dt>Jeux</dt><dd>{profile?.games?.join(', ') || 'à remplir'}</dd></div>
            <div><dt>Libre</dt><dd>{profile?.availability?.join(', ').toLowerCase() || 'à remplir'}</dd></div>
          </dl>
        </div>
        <Loyalty count={attended} />
      </section>
      <section className="month">
        <h2>Mes prochaines parties</h2>
        {loading ? <Loading /> : coming.length ? <EventTable events={coming} label="Mes prochaines parties" /> : <Empty title="Rien de réservé" action={<Button to="/evenements">Voir le programme</Button>}>Choisis ta prochaine soirée.</Empty>}
      </section>
      <div className="profile-cols">
        <ProfileForm key={`${user.uid}-${profile ? 'old' : 'new'}`} uid={user.uid} profile={profile} />
        <section className="account">
          <h2>Mon compte</h2>
          <p className="muted">{user.email}</p>
          {!user.emailVerified && <button type="button" className="link" disabled={busy} onClick={() => run(() => api.resendVerification(), 'Email de vérification envoyé.')}>Vérifier mon adresse email</button>}
          <button type="button" className="link" onClick={() => run(() => api.resetPassword(user.email), 'Un lien vient de partir par email.')}>Changer de mot de passe</button>
          {canDownload && <button type="button" className="link" onClick={exportAll}>Télécharger mes données</button>}
          <button type="button" className="link" onClick={async () => { navigate('/'); await api.signOut() }}>Me déconnecter</button>
          <button type="button" className="link link-danger" onClick={() => setDeleting(true)}>Supprimer mon compte</button>
        </section>
      </div>
      {deleting && <DeleteAccount onClose={() => setDeleting(false)} />}
    </div>
  )
}
