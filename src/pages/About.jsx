import Avatar from '../components/Avatar'
import { chapter } from '../components/Header'
import { Button, PageHead, Rule } from '../components/ui'
import { site, stats } from '../config/site'
import { faces, flavors, toppings } from '../config/catalog'
import { useTitle } from '../lib/hooks'

// Une planche de pions prête à détacher.
const counters = Array.from({ length: 24 }, (_, i) => ({ flavor: flavors[(i * 5 + Math.floor(i / 6)) % 6], face: faces[(i * 3) % 8], topping: toppings[(i * 2 + Math.floor(i / 4)) % 6] }))

export default function About() {
  useTitle("L'association")
  return (
    <>
      <PageHead n={chapter('/asso')} title="L'asso"><p>{site.name} réunit celles et ceux qui jouent dans le 13<sup>e</sup>, quel que soit leur jeu.</p></PageHead>
      <Rule n="1" title="Pourquoi" note={<>{stats.map((s) => <span key={s.label} className="figure"><b>{s.value}</b> {s.label}</span>)}</>}>
        <p className="big">On peut avoir mille amis en ligne et personne avec qui jouer un mercredi soir.</p>
        <p>{site.name} existe pour ça : un endroit dans le quartier où l'on vient jouer ensemble, autour d'une table ou d'un écran. Le programme change chaque semaine, et les membres peuvent proposer leurs propres soirées.</p>
      </Rule>
      <Rule n="2" title="Trois règles qui ne changent jamais">
        <ol className="turn">
          <li><b>On explique toujours.</b> Personne ne reste sur le côté parce qu'il ne connaît pas un jeu.</li>
          <li><b>On joue avec tout le monde.</b> Débutants et tournois, manettes et plateaux, étudiants et retraités.</li>
          <li><b>On perd avec le sourire.</b> La compétition est bienvenue, la mauvaise ambiance non.</li>
        </ol>
      </Rule>
      <Rule n="3" title="Les pions" className="rule-wide">
        <p>Chaque membre compose le sien. Pas de photo à fournir, et on se reconnaît quand même.</p>
        <div className="punchboard" aria-hidden="true">{counters.map((a, i) => <Avatar key={i} avatar={a} size={92} />)}</div>
      </Rule>
      <Rule n="4" title="Un coup de main ?"><p>Animer une table, tenir l'accueil, prêter un jeu : toutes les aides comptent.</p><Button to="/contact?sujet=benevole">Devenir bénévole</Button></Rule>
    </>
  )
}
