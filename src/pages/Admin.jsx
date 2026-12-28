import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import AdminEvents from '../components/AdminEvents'
import Avatar from '../components/Avatar'
import Icon from '../components/Icon'
import { Button, Confirm, Empty, IconButton, LoadError, Loading, useAction } from '../components/ui'
import { api, isDemo } from '../services'
import { categoryById } from '../config/catalog'
import { features, OWNER_EMAIL, plans } from '../config/site'
import { useAuth } from '../context/Auth'
import { formatWhen } from '../lib/dates'
import { spotsLeft, useEvents } from '../lib/events'
import { useLive, useTitle } from '../lib/hooks'

function Live({ source, children }) {
  if (source.error) return <LoadError />
  if (source.loading) return <Loading />
  return children(source.data)
}

function Overview({ go, members, requests, reports, proposals }) {
  const { upcoming, loading } = useEvents()
  if (loading) return <Loading />
  const seats = upcoming.filter((e) => e.capacity && !e.cancelled)
  const taken = seats.reduce((n, e) => n + Math.min(e.registeredCount ?? 0, e.capacity), 0)
  const total = seats.reduce((n, e) => n + e.capacity, 0)
  const waiting = [
    ['demandes', 'mail', (requests.data ?? []).filter((r) => !r.done).length, 'demande à traiter', 'demandes à traiter'],
    ['moderation', 'flag', reports.data?.length ?? 0, 'message signalé', 'messages signalés'],
    features.proposals && ['demandes', 'bulb', proposals.data?.length ?? 0, 'idée proposée', 'idées proposées'],
  ].filter(Boolean)
  return (
    <div className="stack-lg">
      <div className="todo">{waiting.map(([tab, icon, n, one, many]) => <button key={many} type="button" className={n ? 'is-hot' : ''} onClick={() => go(tab)}><Icon name={icon} size="28" /><b>{n}</b><span>{n > 1 ? many : one}</span></button>)}</div>
      <div className="figures">
        <p><b>{members.data?.length ?? '…'}</b> membres inscrits sur le site</p>
        <p><b>{upcoming.filter((e) => !e.cancelled).length}</b> événements à venir</p>
        <p><b>{total ? `${Math.round((taken / total) * 100)} %` : '–'}</b> des places réservées</p>
      </div>
      <section className="panel">
        <h2>Remplissage</h2>
        {seats.length === 0 ? <p className="muted">Aucun événement à places limitées.</p> : <ul className="fill">{seats.map((e) => <li key={e.id} className={`f-${categoryById(e.category).flavor}`}><button type="button" className="link" onClick={() => go('evenements', e.id)}>{e.title}</button><div><i style={{ width: `${Math.min(100, ((e.registeredCount ?? 0) / e.capacity) * 100)}%` }} /></div><span>{e.registeredCount ?? 0} / {e.capacity}{spotsLeft(e) === 0 && ', complet'}</span></li>)}</ul>}
      </section>
    </div>
  )
}

function Members({ members, bans, roles, isOwner, me }) {
  const { busy, run } = useAction()
  const [search, setSearch] = useState('')
  const [draft, setDraft] = useState({})
  return (
    <Live source={members}>{(list) => {
      const shown = list.filter((m) => (m.username ?? '').toLowerCase().includes(search.trim().toLowerCase())).sort((a, b) => (a.username ?? '').localeCompare(b.username ?? ''))
      return (
        <section className="stack">
          <label className="search"><Icon name="search" /><span className="sr-only">Chercher un membre</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Chercher un pseudo" /></label>
          {shown.length === 0 && <Empty title="Personne à ce nom" />}
          <ul className="people">{shown.map((m) => {
            const value = draft[m.id] ?? { plan: m.plan ?? 'decouverte', planUntil: m.planUntil ?? '' }
            const set = (patch) => setDraft({ ...draft, [m.id]: { ...value, ...patch } })
            const banned = bans.data?.some((b) => b.id === m.id)
            const role = roles.data?.find((r) => r.id === m.id)?.role ?? ''
            return (
              <li key={m.id}>
                <Avatar avatar={m.avatar} size={52} />
                <div className="people-name"><b>{m.username}</b>{role && <span className="tag tag-mine">{role === 'admin' ? 'Admin' : 'Modération'}</span>}{banned && <span className="tag tag-off">En sourdine</span>}</div>
                {features.membership && <div className="people-plan">
                  <label><span className="sr-only">Formule de {m.username}</span><select value={value.plan} onChange={(e) => set({ plan: e.target.value })}>{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
                  <label><span className="sr-only">Fin de la formule de {m.username}</span><input type="date" value={value.planUntil} onChange={(e) => set({ planUntil: e.target.value })} /></label>
                  {draft[m.id] && <Button size="sm" busy={busy} onClick={async () => { const { ok } = await run(() => api.setPlan(m.id, value.plan, value.planUntil || null), `Formule de ${m.username} mise à jour.`); if (ok) setDraft(({ [m.id]: _, ...rest }) => rest) }}>Valider</Button>}
                </div>}
                <div className="people-end">
                  {isOwner && m.id !== me && <label><span className="sr-only">Rôle de {m.username}</span><select value={role} disabled={busy} onChange={(e) => run(() => api.setRole(m.id, e.target.value || null), 'Rôle mis à jour.')}><option value="">Membre</option><option value="moderator">Modération</option><option value="admin">Admin</option></select></label>}
                  {m.id !== me && <IconButton icon={banned ? 'chat' : 'mute'} label={banned ? `Rendre la parole à ${m.username}` : `Mettre ${m.username} en sourdine`} disabled={busy} onClick={() => run(() => api.setBan(m.id, !banned), banned ? 'Parole rendue.' : `${m.username} ne peut plus écrire dans le chat.`)} />}
                </div>
              </li>
            )
          })}</ul>
        </section>
      )
    }}</Live>
  )
}

function Moderation({ reports, bans }) {
  const { busy, run } = useAction()
  return (
    <Live source={reports}>{(list) => (list.length === 0 ? <Empty title="Tout est calme">Aucun message signalé.</Empty> : (
      <ul className="tickets">{list.map((r) => {
        const banned = bans.data?.some((b) => b.id === r.authorId)
        return (
          <li key={r.id} className="panel">
            <p className="muted"><b>{r.reason}</b>, {formatWhen(r.createdAt)}</p>
            <blockquote>{r.text}</blockquote>
            <p>Écrit par <b>{r.authorName}</b></p>
            <div className="row">
              <Button size="sm" kind="danger" busy={busy} onClick={() => run(async () => { await api.deleteChat(r.messageId); await api.closeReport(r.id) }, 'Message supprimé.')}>Supprimer le message</Button>
              {!banned && <Button size="sm" kind="ghost" busy={busy} onClick={() => run(() => api.setBan(r.authorId, true), `${r.authorName} ne peut plus écrire.`)}>Mettre en sourdine</Button>}
              <Button size="sm" kind="ghost" busy={busy} onClick={() => run(() => api.closeReport(r.id), 'Signalement classé.')}>Rien à signaler</Button>
            </div>
          </li>
        )
      })}</ul>
    ))}</Live>
  )
}

const requestTypes = { contact: 'Message', entreprise: 'Entreprise', adhesion: 'Adhésion' }

function Requests({ requests, proposals }) {
  const { busy, run } = useAction()
  const [removing, setRemoving] = useState(null)
  return (
    <div className="stack-lg">
      <section><h2>Demandes reçues</h2>
        <Live source={requests}>{(list) => (list.length === 0 ? <p className="muted">Rien pour l'instant.</p> : (
          <ul className="tickets">{[...list].sort((a, b) => a.done - b.done).map((r) => (
            <li key={r.id} className={`panel ${r.done ? 'is-done' : ''}`}>
              <p className="muted"><b>{requestTypes[r.type]}</b>, {formatWhen(r.createdAt)}</p>
              <p><b>{r.name}</b>{r.company && `, ${r.company}`}{r.people && `, ${r.people} personnes`}<br /><a href={`mailto:${r.email}`}>{r.email}</a></p>
              <p className="pre">{r.message}</p>
              <div className="row"><Button size="sm" kind={r.done ? 'ghost' : 'primary'} busy={busy} onClick={() => run(() => api.setRequestDone(r.id, !r.done))}>{r.done ? 'Remettre à traiter' : "C'est traité"}</Button><Button size="sm" kind="ghost" icon="trash" onClick={() => setRemoving(r)}>Supprimer</Button></div>
            </li>
          ))}</ul>
        ))}</Live>
      </section>
      {features.proposals && <section><h2>Idées d'événements</h2>
        <Live source={proposals}>{(list) => (list.length === 0 ? <p className="muted">Aucune idée en attente.</p> : (
          <ul className="tickets">{list.map((p) => (
            <li key={p.id} className={`panel f-${categoryById(p.category).flavor}`}>
              <p className="muted"><b className="flavor-text">{categoryById(p.category).label}</b>, {p.username}, {formatWhen(p.createdAt)}</p>
              <h3>{p.title}</h3><p className="pre">{p.description}</p>
              <div className="row"><Button size="sm" to={`/equipe?onglet=evenements&idee=${p.id}`}>En faire un événement</Button><Button size="sm" kind="ghost" busy={busy} onClick={() => run(() => api.deleteProposal(p.id), 'Idée classée.')}>Classer</Button></div>
            </li>
          ))}</ul>
        ))}</Live>
      </section>}
      {removing && <Confirm title="Supprimer cette demande ?" action="Supprimer" busy={busy} onClose={() => setRemoving(null)} onConfirm={async () => { await run(() => api.deleteRequest(removing.id), 'Demande supprimée.'); setRemoving(null) }}><p>Le message de {removing.name} sera effacé définitivement.</p></Confirm>}
    </div>
  )
}

export default function Admin() {
  useTitle('Espace équipe')
  const { user, isAdmin, isTeam } = useAuth()
  const [params, setParams] = useSearchParams()
  const uid = user?.uid
  const isOwner = isDemo ? isAdmin : user?.email?.toLowerCase() === OWNER_EMAIL
  const reports = useLive((ok, err) => api.watchReports(ok, err), isTeam ? 'reports' : null)
  const bans = useLive((ok, err) => api.watchBans(ok, err), isTeam ? 'bans' : null)
  const members = useLive((ok, err) => api.watchMembers(ok, err), isAdmin ? 'members' : null)
  const roles = useLive((ok, err) => api.watchRoles(ok, err), isAdmin ? 'roles' : null)
  const requests = useLive((ok, err) => api.watchRequests(ok, err), isAdmin ? 'requests' : null)
  const proposals = useLive((ok, err) => api.watchProposals(ok, err), isAdmin ? 'proposals' : null)

  if (!isTeam) return <div className="wrap page"><Empty title="Réservé à l'équipe" action={<Button to="/">Retour à l'accueil</Button>}>Ton compte n'a pas accès à cette page.</Empty></div>

  const pending = (requests.data ?? []).filter((r) => !r.done).length + (proposals.data?.length ?? 0)
  const tabs = [
    isAdmin && { id: 'apercu', label: 'Aperçu' },
    isAdmin && { id: 'evenements', label: 'Événements' },
    isAdmin && { id: 'membres', label: 'Membres' },
    { id: 'moderation', label: 'Modération', n: reports.data?.length },
    isAdmin && { id: 'demandes', label: 'Demandes', n: pending },
  ].filter(Boolean)
  const tab = tabs.find((t) => t.id === params.get('onglet'))?.id ?? tabs[0].id
  const go = (id, event) => setParams({ onglet: id, ...(event && { evenement: event }) })

  return (
    <div className="wrap page team">
      <div className="section-head"><h1>Espace équipe</h1></div>
      <nav className="tabs" aria-label="Sections">{tabs.map((t) => <button key={t.id} type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>{t.label}{t.n > 0 && <span>{t.n}</span>}</button>)}</nav>
      {tab === 'apercu' && <Overview {...{ go, members, requests, reports, proposals }} />}
      {tab === 'evenements' && <AdminEvents openId={params.get('evenement')} idea={proposals.data?.find((p) => p.id === params.get('idee'))} onDone={() => go('evenements')} />}
      {tab === 'membres' && <Members {...{ members, bans, roles, isOwner }} me={uid} />}
      {tab === 'moderation' && <Moderation {...{ reports, bans }} />}
      {tab === 'demandes' && <Requests {...{ requests, proposals }} />}
    </div>
  )
}
