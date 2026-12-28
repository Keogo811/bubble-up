import { Link, useParams } from 'react-router-dom'
import EventArt from '../components/EventArt'
import EventTable from '../components/EventCard'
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
  useTitle(event?.title ?? 'Partie')

  if (error) return <LoadError />
  if (loading) return <Loading />
  if (!event) return <Empty title="Cette partie n'existe plus" action={<Button to="/evenements">Voir le programme</Button>}>Elle a peut-être été retirée, ou le lien est incomplet.</Empty>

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
    <article className={`file f-${category.flavor}`}>
      <Link to="/evenements" className="back">Retour au programme</Link>
      <header className="file-head"><h1>{event.title}</h1><EventArt category={event.category} labels /></header>
      <div className="file-body">
        <dl className="facts">
          <div><dt>Type</dt><dd>{category.label}</dd></div>
          <div><dt>Date</dt><dd>{formatDate(event.date)}</dd></div>
          {formatHours(event) && <div><dt>Heure</dt><dd>{formatHours(event)}</dd></div>}
          <div><dt>Lieu</dt><dd>{event.location}</dd></div>
          <div><dt>Niveau</dt><dd>{levelLabel(event.level)}</dd></div>
        </dl>
        <div className="prose">
          {(event.description ?? '').split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          <p className="file-links"><button type="button" className="link" onClick={share}>Partager cette partie</button>{isAdmin && <Link to={`/equipe?onglet=evenements&evenement=${event.id}`}>Modifier ou voir les inscrits</Link>}</p>
        </div>
        <RegisterBox event={event} />
      </div>
      {others.length > 0 && <section className="month"><h2>À voir aussi</h2><EventTable events={others} label="À voir aussi" /></section>}
    </article>
  )
}
