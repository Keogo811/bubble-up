import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import EventRow from '../components/EventCard'
import Icon from '../components/Icon'
import ProposalDialog from '../components/ProposalDialog'
import { Button, Empty, IconButton, LoadError, Loading, PageHead } from '../components/ui'
import { categories, categoryById } from '../config/catalog'
import { features } from '../config/site'
import { useAuth } from '../context/Auth'
import { formatDate, formatTime, parseDate, toKey, todayKey } from '../lib/dates'
import { useEvents } from '../lib/events'
import { useTitle } from '../lib/hooks'

const monthTitle = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' })
const weekdays = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

function Calendar({ events }) {
  const [month, setMonth] = useState(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1) })
  const move = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1))
  const days = useMemo(() => {
    const offset = (month.getDay() + 6) % 7
    const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const cells = Math.ceil((offset + total) / 7) * 7
    return Array.from({ length: cells }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i - offset + 1))
  }, [month])
  const byDay = useMemo(() => events.reduce((map, e) => { (map[e.date] ??= []).push(e); return map }, {}), [events])

  return (
    <div className="calendar">
      <div className="calendar-head">
        <IconButton icon="left" label="Mois précédent" onClick={() => move(-1)} />
        <h2 aria-live="polite">{monthTitle.format(month)}</h2>
        <IconButton icon="right" label="Mois suivant" onClick={() => move(1)} />
      </div>
      <div className="calendar-week" aria-hidden="true">{weekdays.map((d) => <span key={d}>{d.slice(0, 3)}</span>)}</div>
      <ol className="calendar-grid">
        {days.map((d) => {
          const key = toKey(d)
          const list = byDay[key] ?? []
          return (
            <li key={key} className={`${d.getMonth() !== month.getMonth() ? 'is-out' : ''} ${key === todayKey() ? 'is-today' : ''} ${list.length ? 'has-events' : ''}`}>
              <span className="calendar-day"><span className="sr-only">{formatDate(key)}</span><span aria-hidden="true">{d.getDate()}</span></span>
              {list.map((e) => <Link key={e.id} to={`/evenements/${e.id}`} className={`f-${categoryById(e.category).flavor} ${e.cancelled ? 'is-cancelled' : ''}`}><b>{formatTime(e.time)}</b> <span>{e.title}</span></Link>)}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function Events() {
  useTitle('Événements')
  const { user } = useAuth()
  const { all, upcoming, past, loading, error } = useEvents()
  const [params, setParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [proposing, setProposing] = useState(false)
  const type = params.get('type') ?? ''
  const view = params.get('vue') === 'calendrier' ? 'calendrier' : 'liste'
  const set = (key, value) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    setParams(next, { replace: true })
  }
  const needle = search.trim().toLowerCase()
  const keep = (e) => (!type || e.category === type) && (!needle || `${e.title} ${e.description} ${e.location}`.toLowerCase().includes(needle))
  const shown = upcoming.filter(keep)
  const shownPast = past.filter(keep)
  const months = shown.reduce((map, e) => { const d = parseDate(e.date); const k = d ? monthTitle.format(d) : 'date à venir'; (map[k] ??= []).push(e); return map }, {})

  return (
    <>
      <PageHead title="Événements" scene="societe-soir" flavor="abricot"><p>Tout ce qui se joue ces prochaines semaines. Réserve ta place, on s'occupe du reste.</p></PageHead>
      <div className="wrap page">
        <div className="filters">
          <div className="chips" role="group" aria-label="Type d'événement">
            <button type="button" className={`chip ${!type ? 'is-on' : ''}`} aria-pressed={!type} onClick={() => set('type', '')}>Tout</button>
            {categories.map((c) => <button key={c.id} type="button" className={`chip f-${c.flavor} ${type === c.id ? 'is-on' : ''}`} aria-pressed={type === c.id} onClick={() => set('type', type === c.id ? '' : c.id)}>{c.label}</button>)}
          </div>
          <label className="search"><Icon name="search" /><span className="sr-only">Chercher un événement</span><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Chercher" /></label>
          <div className="seg" role="group" aria-label="Affichage">
            {['liste', 'calendrier'].map((v) => <button key={v} type="button" className={view === v ? 'is-on' : ''} aria-pressed={view === v} onClick={() => set('vue', v === 'liste' ? '' : v)}>{v === 'liste' ? 'Liste' : 'Calendrier'}</button>)}
          </div>
        </div>

        {error ? <LoadError /> : loading ? <Loading /> : view === 'calendrier' ? <Calendar events={all.filter(keep)} /> : (
          <>
            {shown.length
              ? Object.entries(months).map(([m, list]) => <section key={m} className="month"><h2>{m}</h2><div className="events">{list.map((e) => <EventRow key={e.id} event={e} />)}</div></section>)
              : <Empty title="Rien de prévu ici" action={(type || search) && <Button kind="ghost" onClick={() => { setSearch(''); set('type', '') }}>Voir tous les événements</Button>}>{type || search ? 'Aucun événement à venir ne correspond à ta recherche.' : 'Le prochain programme arrive bientôt.'}</Empty>}
            {shownPast.length > 0 && <details className="past"><summary>Événements passés ({shownPast.length})<Icon name="plus" /></summary><div className="events">{shownPast.map((e) => <EventRow key={e.id} event={e} />)}</div></details>}
          </>
        )}

        {features.proposals && (
          <aside className="propose">
            <div><h2>Il manque ton jeu ?</h2><p>Propose un événement. L'équipe lit tout et te répond.</p></div>
            {user ? <Button onClick={() => setProposing(true)}>Proposer une idée</Button> : <Button to="/connexion?suite=%2Fevenements">Proposer une idée</Button>}
          </aside>
        )}
      </div>
      {proposing && <ProposalDialog onClose={() => setProposing(false)} />}
    </>
  )
}
