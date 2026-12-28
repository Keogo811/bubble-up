import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Club from '../components/Club'
import EventRow from '../components/EventCard'
import Icon from '../components/Icon'
import PlanList from '../components/PlanCard'
import Tour from '../components/Tour'
import { Button, Empty, LoadError, Loading } from '../components/ui'
import { faq, features, site, stats } from '../config/site'
import { useAuth } from '../context/Auth'
import { formatDate, formatHours } from '../lib/dates'
import { spotsLabel, useEvents } from '../lib/events'
import { isEvening, watchVisible } from '../lib/images'
import { useTitle } from '../lib/hooks'

const steps = [
  { who: { flavor: 'mangue', face: 'casquette' }, title: 'Choisis une date', text: 'Le programme indique l’heure, le lieu et les places restantes.' },
  { who: { flavor: 'ciel', face: 'chignon' }, title: 'Réserve ta place', text: 'Un compte gratuit suffit. Tu peux annuler en un clic.' },
  { who: { flavor: 'menthe', face: 'casque' }, title: 'Pousse la porte', text: 'Seul ou à plusieurs. On t’accueille et on te présente.' },
  { who: { flavor: 'litchi', face: 'couronne' }, title: 'Joue', text: 'Quelqu’un t’explique les règles depuis le début.' },
]

function Hero() {
  const { user } = useAuth()
  const [night, setNight] = useState(() => isEvening(new Date().getHours()))
  const hero = useRef(null)
  // L'en-tête prend la couleur de l'image tant qu'elle est à l'écran.
  useEffect(() => {
    const root = document.documentElement
    root.dataset.hero = night ? 'soir' : 'jour'
    const stop = watchVisible(hero.current, (seen) => { root.dataset.hero = seen ? (night ? 'soir' : 'jour') : '' }, { rootMargin: '-90px 0px 0px 0px', threshold: 0.12 })
    return () => { stop(); delete root.dataset.hero }
  }, [night])
  return (
    <section ref={hero} className={`hero ${night ? 'is-night' : ''}`}>
      <div className="hero-text">
        <h1>Il y a une place pour toi à table.</h1>
        <div>
        <p>{site.name}, c'est un club de jeux à Paris 13. Jeux vidéo, jeux de société, jeu de rôle, figurines : débutants bienvenus.</p>
        <div className="row">
          <Button to="/evenements" size="lg">Voir les prochaines soirées</Button>
          {!user && <Link className="more" to="/connexion?mode=inscription">Créer un compte gratuit</Link>}
        </div>
        </div>
      </div>
      <Club night={night} />
      <button type="button" className="switch" role="switch" aria-checked={night} onClick={() => setNight(!night)}><i aria-hidden="true" /><span>{night ? 'Éteindre les lampes' : 'Allumer les lampes'}</span></button>
    </section>
  )
}

export default function Home() {
  useTitle('')
  const { user } = useAuth()
  const { upcoming, loading, error } = useEvents()
  const open = upcoming.filter((e) => !e.cancelled)
  const next = open[0]

  return (
    <>
      <Hero />

      {next && (
        <Link to={`/evenements/${next.id}`} className="next">
          <span>Prochaine soirée</span><b>{next.title}</b><span>{[formatDate(next.date), formatHours(next)].filter(Boolean).join(', ')}. {spotsLabel(next)}.</span><Icon name="arrow" size="26" />
        </Link>
      )}

      <section className="section wrap">
        <div className="section-head"><h2>Les prochaines soirées</h2><Link className="more" to="/evenements">Tout le programme<Icon name="arrow" /></Link></div>
        {error ? <LoadError /> : loading ? <Loading /> : open.length === 0
          ? <Empty title="Le programme arrive bientôt" action={<Button to="/contact" kind="ghost">Nous écrire</Button>}>Rien d'annoncé pour l'instant. Repasse dans quelques jours.</Empty>
          : <div className="events">{(open.length > 3 ? open.slice(1, 5) : open).map((e) => <EventRow key={e.id} event={e} />)}</div>}
      </section>

      <section className="section wrap">
        <div className="section-head"><h2>Fais le tour du club</h2></div>
        <Tour />
      </section>

      <section className="section bg-menthe">
        <div className="wrap">
          <h2>Ta première fois, en quatre cases</h2>
          <ol className="path">{steps.map((s) => <li key={s.title}><Avatar avatar={s.who} full size={92} /><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>
        </div>
      </section>

      {features.duo && (
        <section className="section wrap duo-teaser">
          <div className="duo-pair" aria-hidden="true"><Avatar avatar={{ flavor: 'taro', face: 'bonnet' }} full size={190} /><Avatar avatar={{ flavor: 'peche', face: 'lunettes' }} full size={190} /></div>
          <div><h2>Personne avec qui jouer ?</h2><p>Dis à quoi tu joues et quand tu es libre. On te présente des membres qui ont les mêmes goûts. Si vous êtes d'accord tous les deux, vous pouvez vous écrire.</p><Button to="/binome">Trouver un binôme</Button><p className="hint">Réservé aux membres majeurs. Ton profil reste caché tant que tu ne l'actives pas.</p></div>
        </section>
      )}

      {features.membership && (
        <section className="section bg-ciel"><div className="wrap">
          <div className="section-head"><h2>Soutenir le club</h2><Link className="more" to="/adhesion">En savoir plus<Icon name="arrow" /></Link></div>
          <PlanList />
        </div></section>
      )}

      <section className="section wrap faq">
        <div><h2>Avant de venir</h2><p>{stats[0].value} {stats[0].label}, {stats[1].value} {stats[1].label}, et ces quatre questions qui reviennent souvent.</p></div>
        <div>{faq.map((f) => <details key={f.q}><summary>{f.q}<Icon name="plus" /></summary><p>{f.a}</p></details>)}</div>
      </section>

      {!user && <section className="last wrap"><h2>On te garde une chaise ?</h2><Button to="/connexion?mode=inscription" size="lg">Créer mon compte</Button></section>}
    </>
  )
}
