import { useState } from 'react'
import { api } from '../services'
import { categories, categoryById, levels, LIMITS } from '../config/catalog'
import { formatDate, formatHours, isPast, todayKey } from '../lib/dates'
import { useEvents } from '../lib/events'
import { useLive } from '../lib/hooks'
import EventArt from './EventArt'
import { SpotsTag } from './EventCard'
import { Button, Confirm, Dialog, Empty, Field, IconButton, LoadError, Loading, useAction } from './ui'

const blank = { title: '', category: 'societe', date: '', time: '19:00', endTime: '', location: '', capacity: '', level: 'tous', description: '' }

function Participants({ event }) {
  const list = useLive((ok, err) => api.watchParticipants(event.id, ok, err), event.id)
  const { busy, run } = useAction()
  if (list.error) return <LoadError />
  if (list.loading) return <Loading />
  return (
    <section className="participants">
      <h3>Inscrits ({list.data.length})</h3>
      {list.data.length === 0 ? <p className="muted">Personne pour l'instant.</p> : <ul>{[...list.data].sort((a, b) => a.username.localeCompare(b.username)).map((r) => <li key={r.id}>{r.username}</li>)}</ul>}
      {list.data.length > 0 && <Button size="sm" kind="ghost" icon="copy" busy={busy} onClick={() => run(() => navigator.clipboard.writeText(list.data.map((r) => r.username).join('\n')), 'Liste copiée.')}>Copier la liste</Button>}
    </section>
  )
}

function EventForm({ event, onClose, onSaved }) {
  const { busy, run } = useAction()
  const [form, setForm] = useState({ ...blank, ...event, capacity: event.capacity ?? '' })
  const on = (key) => (e) => setForm({ ...form, [key]: e.target.value })
  const taken = event.id ? event.registeredCount ?? 0 : 0
  const submit = async (e) => {
    e.preventDefault()
    const data = {
      title: form.title.trim(), category: form.category, date: form.date, time: form.time, endTime: form.endTime,
      location: form.location.trim(), capacity: form.capacity === '' ? null : Number(form.capacity), level: form.level,
      description: form.description.trim(), cancelled: form.cancelled ?? false,
    }
    const { ok } = await run(async () => { await api.saveEvent(event.id, data); await onSaved?.() }, event.id ? 'Événement mis à jour.' : 'Événement publié.')
    if (ok) onClose()
  }
  return (
    <Dialog title={event.id ? "Modifier l'événement" : 'Nouvel événement'} onClose={onClose} wide>
      <form className="stack" onSubmit={submit}>
        <div className="art-pick" role="radiogroup" aria-label="Type">{categories.map((c) => <label key={c.id}><input type="radio" name="category" value={c.id} checked={form.category === c.id} onChange={on('category')} /><EventArt category={c.id} /><span>{c.label}</span></label>)}</div>
        <Field label="Titre" value={form.title} onChange={on('title')} required maxLength={LIMITS.eventTitle} placeholder="Tournoi Mario Kart" />
        <div className="three">
          <Field label="Date" type="date" value={form.date} onChange={on('date')} min={event.id ? undefined : todayKey()} required />
          <Field label="Début" type="time" value={form.time} onChange={on('time')} />
          <Field label="Fin" type="time" value={form.endTime} onChange={on('endTime')} />
        </div>
        <Field label="Lieu" value={form.location} onChange={on('location')} required maxLength={300} placeholder="Nom du lieu et adresse" />
        <div className="two">
          <Field label="Places" type="number" min={Math.max(1, taken)} max="5000" value={form.capacity} onChange={on('capacity')} hint={taken ? `${taken} déjà prises.` : 'Laisse vide si illimité.'} />
          <Field label="Niveau" as="select" value={form.level} onChange={on('level')}>{levels.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}</Field>
        </div>
        <Field label="Description" as="textarea" rows="7" value={form.description} onChange={on('description')} required maxLength={LIMITS.eventDescription} hint="Une ligne vide sépare deux paragraphes." />
        {event.id && <Participants event={event} />}
        <Button type="submit" size="lg" busy={busy}>{event.id ? 'Enregistrer' : 'Publier'}</Button>
      </form>
    </Dialog>
  )
}

export default function AdminEvents({ openId, idea, onDone }) {
  const { all, upcoming, past, loading, error } = useEvents()
  const { busy, run } = useAction()
  const [editing, setEditing] = useState(null)
  const [confirming, setConfirming] = useState(null)
  if (error) return <LoadError />
  if (loading) return <Loading />

  const fromUrl = all.find((e) => e.id === openId) ?? (idea && { title: idea.title, category: idea.category, description: idea.description })
  const current = editing ?? fromUrl
  const close = () => { setEditing(null); if (openId || idea) onDone() }
  const setCancelled = (e, cancelled) => run(() => api.saveEvent(e.id, { cancelled }), cancelled ? 'Événement annulé. Pense à prévenir les inscrits.' : 'Événement rétabli.')

  const line = (e) => (
    <li key={e.id} className={`f-${categoryById(e.category).flavor}`}>
      <EventArt category={e.category} />
      <div className="manage-main"><b>{e.title}</b><span className="muted">{[formatDate(e.date), formatHours(e)].filter(Boolean).join(', ')}</span></div>
      <SpotsTag event={e} />
      <div className="manage-actions">
        <IconButton icon="edit" label={`Modifier ${e.title}`} onClick={() => setEditing(e)} />
        <IconButton icon="copy" label={`Dupliquer ${e.title}`} onClick={() => setEditing({ title: e.title, category: e.category, time: e.time, endTime: e.endTime, location: e.location, capacity: e.capacity, level: e.level, description: e.description })} />
        {!isPast(e) && <IconButton icon={e.cancelled ? 'check' : 'mute'} label={e.cancelled ? `Rétablir ${e.title}` : `Annuler ${e.title}`} disabled={busy} onClick={() => setCancelled(e, !e.cancelled)} />}
        <IconButton icon="trash" label={`Supprimer ${e.title}`} onClick={() => setConfirming(e)} />
      </div>
    </li>
  )
  return (
    <section className="stack">
      <div className="row"><Button icon="plus" onClick={() => setEditing({ ...blank })}>Nouvel événement</Button></div>
      {upcoming.length ? <ul className="manage">{upcoming.map(line)}</ul> : <Empty title="Aucun événement à venir">Crée le premier, il apparaîtra tout de suite sur l'accueil.</Empty>}
      {past.length > 0 && <details className="past"><summary>Événements passés ({past.length})</summary><ul className="manage">{past.map(line)}</ul></details>}
      {current && <EventForm key={current.id ?? 'new'} event={current} onClose={close} onSaved={idea && !editing ? () => api.deleteProposal(idea.id) : undefined} />}
      {confirming && <Confirm title="Supprimer cet événement ?" action="Supprimer" busy={busy} onClose={() => setConfirming(null)} onConfirm={async () => { await run(() => api.deleteEvent(confirming.id), 'Événement supprimé.'); setConfirming(null) }}><p><b>{confirming.title}</b> et ses {confirming.registeredCount ?? 0} inscriptions seront effacés. C'est définitif. Pour garder une trace, annule-le plutôt.</p></Confirm>}
    </section>
  )
}
