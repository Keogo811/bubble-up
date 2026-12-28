import { useState } from 'react'
import { api } from '../services'
import { useAuth } from '../context/Auth'
import { isPast } from '../lib/dates'
import { spotsLeft } from '../lib/events'
import { googleCalendarUrl, buildIcs, downloadFile } from '../lib/calendar'
import Icon from './Icon'
import { Button, Confirm, useAction } from './ui'

const canDownload = import.meta.env.VITE_PREVIEW !== 'true'

export default function RegisterBox({ event }) {
  const { user, profile, myEvents } = useAuth()
  const { busy, run } = useAction()
  const [confirming, setConfirming] = useState(false)
  const registered = myEvents.has(event.id)
  const left = spotsLeft(event)
  const count = event.registeredCount ?? 0

  if (isPast(event)) return <div className="register"><p><b>Cet événement est terminé.</b></p><Button to="/evenements" kind="ghost">Voir les prochains</Button></div>
  if (event.cancelled) return <div className="register"><p><b>Cet événement est annulé.</b> Désolé pour le changement de programme.</p><Button to="/evenements" kind="ghost">Trouver autre chose</Button></div>

  const calendarUrl = googleCalendarUrl(event)
  return (
    <div className={`register ${registered ? 'is-in' : ''}`}>
      {event.capacity ? (
        <div className="gauge">
          <p><b>{count}</b> {count > 1 ? 'inscrits' : 'inscrit'} sur {event.capacity}</p>
          <div role="img" aria-label={`${left} places restantes`}><i style={{ width: `${Math.min(100, (count / event.capacity) * 100)}%` }} /></div>
        </div>
      ) : <p><b>{count}</b> {count > 1 ? 'inscrits' : 'inscrit'}, places illimitées</p>}

      {registered ? (
        <>
          <p className="register-ok"><Icon name="check" />Ta place est réservée</p>
          {calendarUrl && <Button href={calendarUrl} kind="ghost" icon="calendar">Ajouter à Google Agenda</Button>}
          {calendarUrl && canDownload && <Button kind="ghost" icon="download" onClick={() => downloadFile('bubble-up.ics', buildIcs(event), 'text/calendar')}>Autre agenda (.ics)</Button>}
          <button type="button" className="link" onClick={() => setConfirming(true)}>Je ne peux plus venir</button>
        </>
      ) : left === 0 ? (
        <><Button disabled>Complet</Button><p className="hint">Repasse plus tard : une place peut se libérer.</p></>
      ) : user ? (
        <Button busy={busy} size="lg" onClick={() => run(() => api.register(event.id, user.uid, profile?.username ?? 'Membre'), "C'est noté, à bientôt !")}>Réserver ma place</Button>
      ) : (
        <><Button to={`/connexion?suite=${encodeURIComponent(`/evenements/${event.id}`)}`} size="lg">Réserver ma place</Button><p className="hint">Il te faut un compte, c'est gratuit.</p></>
      )}
      {confirming && (
        <Confirm title="Annuler ton inscription ?" action="Libérer ma place" busy={busy} onClose={() => setConfirming(false)}
          onConfirm={async () => { await run(() => api.unregister(event.id, user.uid), 'Inscription annulée. Merci d’avoir prévenu.'); setConfirming(false) }}>
          <p>Ta place sera proposée à quelqu'un d'autre.</p>
        </Confirm>
      )}
    </div>
  )
}
