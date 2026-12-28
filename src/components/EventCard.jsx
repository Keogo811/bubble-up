import { Link } from 'react-router-dom'
import { categoryById } from '../config/catalog'
import { useAuth } from '../context/Auth'
import { dayName, dayNumber, formatHours, isPast, monthName, parseDate, relativeDay } from '../lib/dates'
import { spotsLabel, spotsLeft } from '../lib/events'
import Die from './Die'

export function SpotsTag({ event }) {
  if (isPast(event)) return <span className="tag">Terminé</span>
  const left = spotsLeft(event)
  const kind = event.cancelled || left === 0 ? 'tag-off' : left !== null && left <= 5 ? 'tag-hot' : ''
  return <span className={`tag ${kind}`}>{spotsLabel(event)}</span>
}

// Le programme est une table, comme dans un livret de règles. Avec `dice`, les six premières lignes se tirent au dé.
export default function EventTable({ events, dice = false, picked = null, label = 'Programme' }) {
  const { myEvents } = useAuth()
  return (
    <ul className={`games ${dice ? 'has-dice' : ''}`} aria-label={label}>
      {events.map((e, i) => {
        const category = categoryById(e.category)
        return (
          <li key={e.id} className={`game f-${category.flavor} ${e.cancelled ? 'is-cancelled' : ''} ${picked === i + 1 ? 'is-picked' : ''}`}>
            {dice && <span className="game-die">{i < 6 && <Die n={i + 1} size={34} />}</span>}
            <span className="game-date">{parseDate(e.date) ? <><small>{dayName(e.date)}</small><b>{dayNumber(e.date)}</b><small>{monthName(e.date)}</small></> : <small>{e.date || 'Bientôt'}</small>}</span>
            <span className="game-main"><Link to={`/evenements/${e.id}`}>{e.title}</Link><small>{[relativeDay(e.date), formatHours(e), e.location].filter(Boolean).join(', ')}</small></span>
            <span className="game-type">{category.label}</span>
            <span className="game-spots"><SpotsTag event={e} />{myEvents.has(e.id) && <b className="mine">{isPast(e) ? "J'y étais" : 'Inscrit'}</b>}</span>
          </li>
        )
      })}
    </ul>
  )
}
