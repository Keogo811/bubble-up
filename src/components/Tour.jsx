import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories } from '../config/catalog'
import { watchVisible } from '../lib/images'
import EventArt from './EventArt'
import Icon from './Icon'

// Visite guidée : l'image reste en place et change quand on arrive au texte suivant.
// Le texte, lui, ne bouge jamais.
export default function Tour() {
  const [active, setActive] = useState(0)
  const steps = useRef([])
  useEffect(() => {
    const stops = steps.current.map((el, i) => watchVisible(el, (seen) => seen && setActive(i), { rootMargin: '-45% 0px -45% 0px' }))
    return () => stops.forEach((stop) => stop())
  }, [])
  return (
    <div className="tour">
      <div className="tour-frame" aria-hidden="true">{categories.map((c, i) => <EventArt key={c.id} category={c.id} time={i % 2 ? '20:00' : '15:00'} className={i === active ? 'is-active' : ''} />)}</div>
      <ol className="tour-steps">
        {categories.map((c, i) => (
          <li key={c.id} ref={(el) => { steps.current[i] = el }} className={i === active ? 'is-active' : ''}>
            <EventArt category={c.id} time={i % 2 ? '20:00' : '15:00'} />
            <h3>{c.label}</h3>
            <p>{c.blurb}</p>
            <Link className="more" to={`/evenements?type=${c.id}`}>Voir les dates<Icon name="arrow" /></Link>
          </li>
        ))}
      </ol>
    </div>
  )
}
