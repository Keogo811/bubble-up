import EventArt from '../components/EventArt'
import { Button, PageHead } from '../components/ui'
import { site, stats } from '../config/site'
import { useTitle } from '../lib/hooks'

const values = [
  ['jdr', '20:00', 'On explique toujours', "Personne ne reste sur le côté parce qu'il ne connaît pas un jeu. On reprend les règles du début, autant de fois qu'il faut."],
  ['societe', '15:00', 'On joue avec tout le monde', "Débutants et tournois, manettes et plateaux, étudiants et retraités. Le mélange, c'est ce qui rend les soirées bonnes."],
  ['jeux-video', '20:00', 'On perd avec le sourire', 'La compétition est bienvenue, la mauvaise ambiance non. Notre charte tient en une page.'],
]

export default function About() {
  useTitle("L'association")
  return (
    <>
      <PageHead title="Un club où l'on vient jouer ensemble" scene="groupe-jour" flavor="menthe"><p>{site.name} réunit les joueurs et joueuses de Paris 13, quel que soit leur jeu.</p></PageHead>
      <div className="wrap page">
        <section className="intro">
          <p>On peut avoir mille amis en ligne et personne avec qui jouer un mercredi soir. {site.name} existe pour ça.</p>
          <p>Le programme change chaque semaine : consoles, jeux de société, jeu de rôle, figurines, sorties dans le quartier. Les membres peuvent aussi proposer leurs propres soirées.</p>
          <dl className="numbers">{stats.map((s) => <div key={s.label}><dd>{s.value}</dd><dt>{s.label}</dt></div>)}</dl>
        </section>
        <section className="values">{values.map(([art, time, title, text]) => <div key={title}><EventArt category={art} time={time} /><div><h2>{title}</h2><p>{text}</p></div></div>)}</section>
        <section className="propose"><div><h2>Envie d'aider ?</h2><p>Animer une table, tenir l'accueil, prêter un jeu : toutes les aides comptent.</p></div><Button to="/contact?sujet=benevole">Devenir bénévole</Button></section>
      </div>
    </>
  )
}
