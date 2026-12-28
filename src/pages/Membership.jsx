import PlanCard from '../components/PlanCard'
import { Button, PageHead } from '../components/ui'
import { useTitle } from '../lib/hooks'
import { plans } from '../config/site'

const questions = [
  ['Comment se passe le paiement ?', "Le site ne garde aucune donnée bancaire. Tu paies sur la page sécurisée de notre partenaire, puis l'équipe active ta formule."],
  ['Quand ma formule est-elle active ?', "Dès que l'équipe a confirmé ton paiement. Le badge et la date de fin apparaissent alors sur ton profil."],
  ['Je peux arrêter quand je veux ?', "Oui. Écris-nous et on s'en occupe. Ta formule reste active jusqu'à la date affichée sur ton profil."],
]

export default function Membership() {
  useTitle('Adhésion')
  return (
    <>
      <PageHead title="Choisis ta taille" flavor="litchi"><p>Les événements restent ouverts à tout le monde. L'adhésion aide l'asso à acheter des jeux, louer des salles et en organiser plus.</p></PageHead>
      <div className="wrap page">
        <div className="plans">{plans.map((p) => <PlanCard key={p.id} plan={p} />)}</div>
        <section className="faq section">
          <h2>Bon à savoir</h2>
          <div>{questions.map(([q, a]) => <details key={q}><summary>{q}<span aria-hidden="true">+</span></summary><p>{a}</p></details>)}
            <p className="faq-more">Une autre question ? <Button to="/contact" kind="ghost" size="sm">Nous écrire</Button></p></div>
        </section>
      </div>
    </>
  )
}
