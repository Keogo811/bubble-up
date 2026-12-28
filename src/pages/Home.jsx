import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Cup from '../components/Cup'
import EventArt from '../components/EventArt'
import EventCard, { SpotsTag } from '../components/EventCard'
import Icon from '../components/Icon'
import PlanCard from '../components/PlanCard'
import Skyline from '../components/Skyline'
import { Button, Empty, LoadError, Loading, Wave } from '../components/ui'
import { categories, categoryById } from '../config/catalog'
import { faq, features, plans, site, stats } from '../config/site'
import { useAuth } from '../context/Auth'
import { formatDate, formatHours } from '../lib/dates'
import { useEvents } from '../lib/events'
import { useTitle } from '../lib/hooks'

const steps = [
  { title: 'Choisis une date', text: "Le programme dit tout : l'heure, le lieu, le niveau et les places restantes." },
  { title: 'Réserve en un clic', text: "Un compte gratuit suffit. Tu peux annuler jusqu'au dernier moment." },
  { title: 'Viens comme tu es', text: "Seul ou en bande, on te trouve une table et quelqu'un pour expliquer les règles." },
]

const duoSample = [
  { flavor: 'menthe', face: 'zen', topping: 'fleur' },
  { flavor: 'ciel', face: 'clin', topping: 'casque' },
  { flavor: 'litchi', face: 'cool', topping: 'paille' },
]

function NextEvent({ event }) {
  const category = categoryById(event.category)
  return (
    <Link to={`/evenements/${event.id}`} className={`next f-${category.flavor}`}>
      <EventArt category={event.category} />
      <span className="next-body">
        <small>Prochain rendez-vous</small>
        <b>{event.title}</b>
        <span>{[formatDate(event.date), formatHours(event)].filter(Boolean).join(', ')}</span>
      </span>
      <SpotsTag event={event} />
      <Icon name="arrow" size="26" />
    </Link>
  )
}

export default function Home() {
  useTitle('')
  const { user } = useAuth()
  const { upcoming, loading, error } = useEvents()
  const next = upcoming.find((e) => !e.cancelled)

  return (
    <>
      <section className="hero">
        <div className="hero-sun" aria-hidden="true" />
        <Skyline />
        <div className="wrap hero-in">
          <div className="hero-text">
            <h1>Viens jouer dans le&nbsp;13<sup>e</sup></h1>
            <p>{site.name}, c'est l'association gaming et jeux de société de Paris 13. Tournois, soirées, jeu de rôle, figurines : il y a une place pour toi à table.</p>
            <div className="row">
              <Button to="/evenements" size="lg">Voir les événements</Button>
              {!user && <Button to="/connexion?mode=inscription" size="lg" kind="light">Rejoindre l'asso</Button>}
            </div>
            <dl className="hero-stats">{stats.map((s) => <div key={s.label}><dd>{s.value}</dd><dt>{s.label}</dt></div>)}</dl>
          </div>
          <Cup />
        </div>
        <Wave />
      </section>

      {next && <div className="wrap next-wrap"><NextEvent event={next} /></div>}

      <section className="section">
        <div className="wrap">
          <div className="section-head"><h2>Au programme</h2><Link className="more" to="/evenements">Tout le calendrier<Icon name="arrow" /></Link></div>
          {error ? <LoadError /> : loading ? <Loading /> : upcoming.length === 0
            ? <Empty title="Le prochain programme arrive" action={<Button to="/contact" kind="ghost">Nous écrire</Button>}>Rien d'annoncé pour l'instant. Repasse dans quelques jours.</Empty>
            : <div className="cards">{(upcoming.length > 3 ? upcoming.slice(1) : upcoming).slice(0, 3).map((e) => <EventCard key={e.id} event={e} />)}</div>}
        </div>
      </section>

      <section className="section band-sky">
        <Wave className="wave-top" />
        <div className="wrap first-time">
          <h2>Première fois ?<br />C'est simple.</h2>
          <ol>{steps.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
        </div>
        <Wave />
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head"><h2>Choisis ta saveur</h2></div>
          <div className="flavors">
            {categories.map((c) => (
              <Link key={c.id} to={`/evenements?type=${c.id}`} className={`flavor f-${c.flavor}`}>
                <EventArt category={c.id} /><span><b>{c.label}</b><small>{c.blurb}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {features.duo && (
        <section className="section band-ink">
          <Wave className="wave-top" />
          <div className="wrap duo-teaser">
            <div>
              <h2>Il te manque un joueur ?</h2>
              <p>Dis à quoi tu joues et quand tu es libre. On te présente des membres qui ont les mêmes goûts. Si vous dites oui tous les deux, la conversation s'ouvre.</p>
              <Button to="/binome" kind="light" size="lg">Trouver mon binôme</Button>
              <p className="hint">Réservé aux membres majeurs. Personne ne voit ton profil sans ton accord.</p>
            </div>
            <div className="duo-stack" aria-hidden="true">{duoSample.map((a) => <span key={a.flavor} className={`f-${a.flavor}`}><Avatar avatar={a} size={150} /></span>)}</div>
          </div>
          <Wave />
        </section>
      )}

      {features.membership && (
        <section className="section">
          <div className="wrap">
            <div className="section-head"><h2>Trois tailles, un seul comptoir</h2><Link className="more" to="/adhesion">Comparer les formules<Icon name="arrow" /></Link></div>
            <div className="plans">{plans.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
          </div>
        </section>
      )}

      <section className="section section-faq">
        <div className="wrap faq">
          <h2>Avant de venir</h2>
          <div>{faq.map((f) => <details key={f.q}><summary>{f.q}<Icon name="plus" /></summary><p>{f.a}</p></details>)}</div>
        </div>
      </section>

      {features.business && (
        <section className="wrap">
          <div className="biz-strip">
            <div><h2>Une équipe à réunir ?</h2><p>On vient avec les jeux, les consoles et des gens pour animer.</p></div>
            <Button to="/entreprises" kind="light" size="lg">Organiser un team building</Button>
          </div>
        </section>
      )}
    </>
  )
}
