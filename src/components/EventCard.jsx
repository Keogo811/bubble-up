import { Link } from 'react-router-dom'
import { categoryById } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { dayName, dayNumber, formatHours, isPast, monthName, parseDate, relativeDay } from '../lib/dates'
import { spotsLabel, spotsLeft } from '../lib/events'
import EventArt from './EventArt'
import Icon from './Icon'

export function DateBadge({ date }) {
  if (!parseDate(date)) return null
  return <span className="date-badge"><small>{dayName(date)}</small><b>{dayNumber(date)}</b><small>{monthName(date)}</small></span>
}

export function SpotsTag({ event }) {
  if (isPast(event)) return <span className="tag">Terminé</span>
  const left = spotsLeft(event)
  const kind = event.cancelled || left === 0 ? 'tag-off' : left !== null && left <= 5 ? 'tag-hot' : 'tag-ok'
  return <span className={`tag ${kind}`}>{spotsLabel(event)}</span>
}

export default function EventCard({ event, heading: Heading = 'h3' }) {
  const { myEvents } = useAuth()
  const category = categoryById(event.category)
  return (
    <article className={`event-card f-${category.flavor} ${event.cancelled ? 'is-cancelled' : ''}`}>
      <div className="event-card-art"><EventArt category={event.category} /><DateBadge date={event.date} /></div>
      <div className="event-card-body">
        <p className="event-card-meta"><span className="flavor-text">{category.label}</span>{relativeDay(event.date) && <b>{relativeDay(event.date)}</b>}</p>
        <Heading><Link to={`/evenements/${event.id}`}>{event.title}</Link></Heading>
        <p className="muted">{[formatHours(event), event.location].filter(Boolean).join(' · ')}</p>
        <p className="event-card-foot"><SpotsTag event={event} />{myEvents.has(event.id) && <span className="tag tag-mine"><Icon name="check" />{isPast(event) ? "J'y étais" : 'Inscrit'}</span>}</p>
      </div>
    </article>
  )
}
