import EventArt from '../components/EventArt'
import RequestForm from '../components/RequestForm'
import { PageHead } from '../components/ui'
import { useTitle } from '../lib/hooks'

const offers = [
  { art: 'jeux-video', title: 'Tournoi express', text: 'Des équipes mélangées, des parties courtes, une finale commentée devant tout le monde.' },
  { art: 'societe', title: 'Soirée plateaux', text: 'Une table par ambiance et un animateur qui explique. Même les plus sceptiques finissent par rester.' },
  { art: 'jdr', title: 'Enquête grandeur nature', text: 'Une histoire à résoudre ensemble, où chaque service détient une partie des indices.' },
]

export default function Business() {
  useTitle('Entreprises')
  return (
    <>
      <PageHead title="Une soirée jeux pour votre équipe" scene="entreprise-jour" flavor="soleil"><p>{"Séminaire, afterwork ou arbre de Noël : nous venons avec les jeux, le matériel et l'animation."}</p></PageHead>
      <div className="wrap page">
        <section className="values">{offers.map((o, i) => <div key={o.title}><EventArt category={o.art} time={i % 2 ? '15:00' : '20:00'} /><div><h2>{o.title}</h2><p>{o.text}</p></div></div>)}</section>
        <section className="biz-form">
          <div><h2>Parlez-nous de votre projet</h2><p>Dites-nous combien vous êtes et ce que vous imaginez. Nous revenons vers vous avec une proposition et un devis.</p></div>
          <RequestForm type="entreprise" business submitLabel="Demander un devis" />
        </section>
      </div>
    </>
  )
}
