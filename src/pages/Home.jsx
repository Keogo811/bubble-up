import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Avatar from '../components/Avatar'
import Die from '../components/Die'
import EventArt from '../components/EventArt'
import EventTable from '../components/EventCard'
import HexMap from '../components/HexMap'
import PlanTable from '../components/PlanTable'
import { Button, Empty, LoadError, Loading, Rule } from '../components/ui'
import { categories } from '../config/catalog'
import { faq, features, stats } from '../config/site'
import { useAuth } from '../context/Auth'
import { useEvents } from '../lib/events'
import { prefersReducedMotion, useTitle } from '../lib/hooks'

// Légendes des planches : la lettre renvoie au dessin.
const legends = {
  'jeux-video': 'a. pour aller quelque part. b. pour sauter. c. fil, toujours trop court.',
  societe: "Le pion standard, sous trois angles. L'attaquant est à gauche.",
  jdr: 'Patron à découper pour qui a oublié ses dés.',
  figurines: 'Il reste toujours une pièce à la fin. On ne sait pas laquelle.',
  sortie: 'Coupe. a. paille. b. perles en transit. c. thé. d. réserve stratégique.',
}

// Pour les indécis : le dé choisit la soirée.
function RandomTable({ events }) {
  const [face, setFace] = useState(null)
  const [rolling, setRolling] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const sides = Math.min(6, events.length)
  const roll = () => {
    if (rolling) return
    const result = 1 + Math.floor(Math.random() * sides)
    if (prefersReducedMotion()) { setFace(result); return }
    let n = 0
    setRolling(true)
    timer.current = setInterval(() => {
      n += 1
      if (n < 9) setFace(1 + Math.floor(Math.random() * sides))
      else { clearInterval(timer.current); setFace(result); setRolling(false) }
    }, 80)
  }
  const chosen = !rolling && face ? events[face - 1] : null
  return (
    <>
      <EventTable events={events.slice(0, 6)} dice picked={face} label="Prochaines parties" />
      <div className="roll">
        <button type="button" className={`roll-die ${rolling ? 'is-rolling' : ''}`} onClick={roll} aria-label="Lancer le dé"><Die n={face ?? 6} size={72} /></button>
        <p role="status">{chosen ? <>Le dé a parlé : <Link to={`/evenements/${chosen.id}`}>{chosen.title}</Link>. On ne relance pas.</> : 'Indécis ? Lance le dé et va où il te dit.'}</p>
        <Link to="/evenements" className="more">Tout le programme</Link>
      </div>
    </>
  )
}

export default function Home() {
  useTitle('')
  const { user } = useAuth()
  const { upcoming, loading, error } = useEvents()
  const open = upcoming.filter((e) => !e.cancelled)

  return (
    <div className="home">
      <section className="cover">
        <div className="cover-title">
          <h1>Bubble Up</h1>
          <p className="cover-sub">Règles pour jouer ensemble dans le 13<sup>e</sup></p>
          <p className="cover-text">Une association de Paris 13, des jeux vidéo, des plateaux, des dés et des figurines. Tu viens, on te trouve une table.</p>
          <div className="row"><Button to="/evenements" size="lg">Voir le programme</Button>{!user && <Button to="/connexion?mode=inscription" kind="ghost" size="lg">S'inscrire</Button>}</div>
          <dl className="box-side">
            <div><dt>Joueurs</dt><dd>1 à {stats[0].value}</dd></div>
            <div><dt>Durée</dt><dd>une soirée</dd></div>
            <div><dt>Prérequis</dt><dd>aucun</dd></div>
          </dl>
        </div>
        <HexMap />
      </section>

      <Rule n="A" title="Prochaines parties" className="rule-wide">
        {error ? <LoadError /> : loading ? <Loading /> : open.length === 0
          ? <Empty title="Rien d'annoncé pour l'instant" action={<Button to="/contact" kind="ghost">Nous écrire</Button>}>Le prochain programme arrive bientôt.</Empty>
          : <RandomTable events={open} />}
      </Rule>

      <Rule n="B" title="But du jeu" note="Oui, on compte quand même les points. Mais sans se fâcher.">
        <p className="big">Passer une bonne soirée avec des gens qu'on ne connaissait pas en arrivant. Il n'y a pas d'autre condition de victoire.</p>
      </Rule>

      <Rule n="C" title="Déroulement d'un tour" note={<>Tu peux annuler en un clic. Fais-le tôt : quelqu'un attend peut-être <Link to="/evenements">ta case</Link>.</>}>
        <ol className="turn">
          <li><b>Choisis une partie.</b> Chaque fiche donne la date, le niveau et le nombre de cases libres.</li>
          <li><b>Coche ta case.</b> Il faut un compte, c'est gratuit.</li>
          <li><b>Viens.</b> Seul ou à plusieurs. On t'installe à une table et quelqu'un explique les règles depuis le début.</li>
          <li><b>Recommence.</b> Chaque venue remplit une case de ta fiche de joueur.</li>
        </ol>
      </Rule>

      <Rule n="D" title="Matériel" className="rule-wide">
        <div className="plates">
          {categories.map((c, i) => (
            <figure key={c.id} className={`fig fig-${i + 1} f-${c.flavor}`}>
              <EventArt category={c.id} labels />
              <figcaption><Link to={`/evenements?type=${c.id}`}>{c.label}</Link><span>{legends[c.id]}</span></figcaption>
            </figure>
          ))}
        </div>
      </Rule>

      {features.duo && (
        <Rule n="E" title="Il manque un joueur" note="Réservé aux membres majeurs. Personne ne voit ta fiche sans ton accord.">
          <div className="versus">
            <Avatar avatar={{ flavor: 'ciel', face: 'canard', topping: 'coin' }} size={150} stats={[5, 2]} />
            <Avatar avatar={{ flavor: 'litchi', face: 'pieuvre', topping: 'damier' }} size={150} stats={[7, 1]} />
            <div><p>Remplis ta fiche avec tes jeux et tes soirs libres. On compare avec celles des autres. Si vous dites oui tous les deux, vous pouvez vous écrire.</p><Button to="/binome">Trouver un binôme</Button></div>
          </div>
          <p className="hint">Sur chaque pion : à gauche le nombre de jeux, à droite le nombre de soirs libres.</p>
        </Rule>
      )}

      {features.membership && <Rule n="F" title="Coût d'entrée" note={<>Le détail est dans <Link to="/adhesion">Adhésion</Link>.</>}><PlanTable /></Rule>}

      <Rule n="G" title="Cas particuliers" className="rule-wide">
        <dl className="cases">{faq.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}</dd></div>)}</dl>
      </Rule>
    </div>
  )
}
