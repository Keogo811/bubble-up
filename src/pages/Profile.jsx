import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar'
import EventRow from '../components/EventCard'
import Icon from '../components/Icon'
import ProfileForm from '../components/ProfileForm'
import { Button, Dialog, Empty, Field, Loading, useAction } from '../components/ui'
import { api } from '../services'
import { toppings } from '../config/catalog'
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
    <section className="loyalty" aria-label="Carte de fidélité">
      <h2>Carte de fidélité</h2>
      <p>{count === 0 ? 'Un tampon par événement où tu viens.' : left === 0 ? 'Carte pleine, bravo !' : `Encore ${left} ${left > 1 ? 'événements' : 'événement'} pour la remplir.`}</p>
      <div role="img" aria-label={`${filled} tampons sur ${STAMPS}`}>{Array.from({ length: STAMPS }, (_, i) => <i key={i} className={i < filled ? 'is-full' : ''} />)}</div>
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
  useTitle('Mon profil')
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
    <div className="wrap page profile">
      <aside className="profile-side">
        <section className={`member-card bg-${toppings.includes(profile?.avatar?.topping) ? profile.avatar.topping : 'abricot'}`}>
          <Avatar avatar={profile?.avatar} full size={150} />
          <h1>{profile?.username ?? 'Bienvenue'}</h1>
          {features.membership && <p className="plan-badge">{plan.name}{profile?.planUntil && <small>jusqu'au {formatDate(profile.planUntil).toLowerCase()}</small>}</p>}
        </section>
        <Loyalty count={attended} />
        <section className="account">
          <p className="muted">{user.email}</p>
          {!user.emailVerified && <button type="button" className="link" disabled={busy} onClick={() => run(() => api.resendVerification(), 'Email de vérification envoyé.')}>Vérifier mon adresse email</button>}
          <button type="button" className="link" onClick={() => run(() => api.resetPassword(user.email), 'Un lien vient de partir par email.')}><Icon name="shield" />Changer de mot de passe</button>
          {canDownload && <button type="button" className="link" onClick={exportAll}><Icon name="download" />Télécharger mes données</button>}
          <button type="button" className="link" onClick={async () => { navigate('/'); await api.signOut() }}><Icon name="logout" />Me déconnecter</button>
          <button type="button" className="link link-danger" onClick={() => setDeleting(true)}><Icon name="trash" />Supprimer mon compte</button>
        </section>
      </aside>
      <div className="profile-main">
        <section>
          <div className="section-head"><h2>Mes prochains événements</h2></div>
          {loading ? <Loading /> : coming.length ? <div className="events">{coming.map((e) => <EventRow key={e.id} event={e} />)}</div> : <Empty title="Rien de réservé" action={<Button to="/evenements">Voir le programme</Button>}>Choisis ta prochaine soirée.</Empty>}
        </section>
        <ProfileForm key={`${user.uid}-${profile ? 'old' : 'new'}`} uid={user.uid} profile={profile} />
      </div>
      {deleting && <DeleteAccount onClose={() => setDeleting(false)} />}
    </div>
  )
}
