import Avatar from '../components/Avatar'
import EventArt from '../components/EventArt'
import { Button, PageHead } from '../components/ui'
import { categories } from '../config/catalog'
import { site, stats } from '../config/site'
import { useTitle } from '../lib/hooks'

const crowd = [['mangue', 'malin', 'paille'], ['menthe', 'zen', 'fleur'], ['litchi', 'sourire', 'casque'], ['ciel', 'clin', 'aucun'], ['taro', 'cool', 'couronne'], ['peche', 'surpris', 'palmier']]
const values = [
  ['On explique toujours', "Personne ne reste sur le côté parce qu'il ne connaît pas les règles. On prend le temps, à chaque partie."],
  ['On joue avec tout le monde', "Débutants et tournois, manettes et plateaux, étudiants et retraités. Le mélange, c'est l'intérêt."],
  ['On perd avec le sourire', "La compétition est bienvenue, la mauvaise ambiance non. Notre charte tient en une page."],
]

export default function About() {
  useTitle("L'association")
  return (
    <>
      <PageHead title="Un comptoir, des manettes et des dés" flavor="menthe"><p>{site.name} réunit les joueurs et joueuses du 13<sup>e</sup> arrondissement, quel que soit leur jeu.</p></PageHead>
      <div className="wrap page about">
        <section className="about-intro">
          <div className="prose">
            <p>On peut avoir mille amis en ligne et personne avec qui jouer un mercredi soir. {site.name} existe pour ça : un endroit dans le quartier où l'on vient jouer ensemble, pour de vrai, autour d'une table ou d'un écran.</p>
            <p>Consoles, jeux de société, jeu de rôle, figurines, balades bubble tea : le programme change chaque semaine, et les membres peuvent proposer leurs propres soirées.</p>
            <dl className="hero-stats">{stats.map((s) => <div key={s.label}><dd>{s.value}</dd><dt>{s.label}</dt></div>)}</dl>
          </div>
          <div className="crowd" aria-hidden="true">{crowd.map(([flavor, face, topping]) => <Avatar key={flavor} avatar={{ flavor, face, topping }} size={150} />)}</div>
        </section>
        <section className="values">{values.map(([t, p], i) => <div key={t} className={`f-${['mangue', 'ciel', 'litchi'][i]}`}><h2>{t}</h2><p>{p}</p></div>)}</section>
        <section className="section"><div className="section-head"><h2>Ce qu'on joue</h2></div>
          <ul className="played">{categories.map((c) => <li key={c.id} className={`f-${c.flavor}`}><EventArt category={c.id} /><div><h3>{c.label}</h3><p>{c.blurb}</p></div></li>)}</ul></section>
        <section className="biz-strip"><div><h2>Un coup de main ?</h2><p>Animer une table, tenir l'accueil, prêter un jeu : toutes les aides comptent.</p></div><Button to="/contact?sujet=benevole" kind="light" size="lg">Devenir bénévole</Button></section>
      </div>
    </>
  )
}
