import { Link } from 'react-router-dom'
import { categoryById } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { dayName, dayNumber, formatHours, isPast, monthName, parseDate, relativeDay } from '../lib/dates'
import { spotsLabel, spotsLeft } from '../lib/events'
import EventArt from './EventArt'
import Icon from './Icon'

export function DateBadge({ date }) {
  if (!parseDate(date)) return null
  return <span className="date"><small>{dayName(date)}</small><b>{dayNumber(date)}</b><small>{monthName(date)}</small></span>
}

export function SpotsTag({ event }) {
  if (isPast(event)) return <span className="tag">Terminé</span>
  const left = spotsLeft(event)
  const kind = event.cancelled || left === 0 ? 'tag-off' : left !== null && left <= 5 ? 'tag-hot' : 'tag-ok'
  return <span className={`tag ${kind}`}>{spotsLabel(event)}</span>
}

// Une ligne par événement : l'image, la date, l'essentiel, les places.
export default function EventRow({ event, heading: Heading = 'h3' }) {
  const { myEvents } = useAuth()
  const category = categoryById(event.category)
  return (
    <article className={`event ${event.cancelled ? 'is-cancelled' : ''}`}>
      <div className="event-photo"><EventArt category={event.category} time={event.time} /></div>
      <DateBadge date={event.date} />
      <div className="event-text">
        <Heading><Link to={`/evenements/${event.id}`}>{event.title}</Link></Heading>
        <p>{[relativeDay(event.date), formatHours(event), event.location].filter(Boolean).join(' · ')}</p>
        <p className="event-kind">{category.label}</p>
      </div>
      <p className="event-end"><SpotsTag event={event} />{myEvents.has(event.id) && <span className="tag tag-mine"><Icon name="check" />{isPast(event) ? "J'y étais" : 'Inscrit'}</span>}</p>
    </article>
  )
}
