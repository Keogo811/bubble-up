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
      <PageHead title="Vos équipes méritent mieux qu'un bowling" flavor="taro"><p>{"Séminaire, afterwork ou arbre de Noël : nous venons avec les jeux, le matériel et l'animation."}</p></PageHead>
      <div className="wrap page">
        <div className="offers">{offers.map((o) => <article key={o.title}><EventArt category={o.art} /><h2>{o.title}</h2><p>{o.text}</p></article>)}</div>
        <section className="biz-form">
          <div><h2>Parlez-nous de votre projet</h2><p>Dites-nous combien vous êtes et ce que vous imaginez. Nous revenons vers vous avec une proposition et un devis.</p></div>
          <RequestForm type="entreprise" business submitLabel="Demander un devis" />
        </section>
      </div>
    </>
  )
}
