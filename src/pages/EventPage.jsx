import { Link, useParams } from 'react-router-dom'
import EventArt from '../components/EventArt'
import EventRow, { DateBadge } from '../components/EventCard'
import Icon from '../components/Icon'
import RegisterBox from '../components/RegisterBox'
import { Button, Empty, LoadError, Loading, useToast } from '../components/ui'
import { categoryById, levelLabel } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { formatDate, formatHours } from '../lib/dates'
import { useEvents } from '../lib/events'
import { useTitle } from '../lib/hooks'

export default function EventPage() {
  const { id } = useParams()
  const { isAdmin } = useAuth()
  const { all, upcoming, loading, error } = useEvents()
  const toast = useToast()
  const event = all.find((e) => e.id === id)
  useTitle(event?.title ?? 'Événement')

  if (error) return <LoadError />
  if (loading) return <Loading />
  if (!event) return <div className="wrap page"><Empty title="Cet événement n'existe plus" action={<Button to="/evenements">Voir le programme</Button>}>Il a peut-être été retiré, ou le lien est incomplet.</Empty></div>

  const category = categoryById(event.category)
  const others = upcoming.filter((e) => e.id !== id && !e.cancelled).sort((a, b) => (b.category === event.category) - (a.category === event.category)).slice(0, 3)

  const share = async () => {
    const url = window.location.href
    try {
      if (navigator.share) await navigator.share({ title: event.title, url })
      else { await navigator.clipboard.writeText(url); toast('Lien copié.') }
    } catch (e) {
      if (e.name !== 'AbortError') toast("Le lien n'a pas pu être copié.", 'error')
    }
  }

  return (
    <article className={`event-page f-${category.flavor}`}>
      <div className="wrap event-top">
        <Link to="/evenements" className="back"><Icon name="back" />Tous les événements</Link>
        <EventArt category={event.category} time={event.time} />
        <div className="event-title"><DateBadge date={event.date} /><div><h1>{event.title}</h1><p>{category.label}</p></div></div>
      </div>
      <div className="wrap event-layout">
        <div className="event-main">
          <dl className="facts">
            <div><Icon name="calendar" /><dt>Quand</dt><dd>{formatDate(event.date)}{formatHours(event) && <><br />{formatHours(event)}</>}</dd></div>
            <div><Icon name="pin" /><dt>Où</dt><dd>{event.location}</dd></div>
            <div><Icon name="users" /><dt>Pour qui</dt><dd>{levelLabel(event.level)}</dd></div>
          </dl>
          <div className="prose">{(event.description ?? '').split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>
        </div>
        <aside className="event-side">
          <RegisterBox event={event} />
          <Button kind="ghost" icon="share" onClick={share}>Partager avec un ami</Button>
          {isAdmin && <Button kind="ghost" icon="edit" to={`/equipe?onglet=evenements&evenement=${event.id}`}>Modifier ou voir les inscrits</Button>}
        </aside>
      </div>
      {others.length > 0 && <section className="wrap section"><div className="section-head"><h2>À voir aussi</h2></div><div className="events">{others.map((e) => <EventRow key={e.id} event={e} />)}</div></section>}
    </article>
  )
}
