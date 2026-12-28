import { chapter } from '../components/Header'
import PlanTable from '../components/PlanTable'
import { Button, PageHead } from '../components/ui'
import { useTitle } from '../lib/hooks'

const questions = [
  ['Comment se passe le paiement ?', "Le site ne garde aucune donnée bancaire. Tu paies sur la page sécurisée de notre partenaire, puis l'équipe active ta formule."],
  ['Quand ma formule est-elle active ?', "Dès que l'équipe a confirmé ton paiement. La formule et sa date de fin apparaissent alors sur ta fiche."],
  ['Je peux arrêter quand je veux ?', "Oui. Écris-nous et on s'en occupe. Ta formule reste active jusqu'à la date affichée sur ta fiche."],
]

export default function Membership() {
  useTitle('Adhésion')
  return (
    <>
      <PageHead n={chapter('/adhesion')} title="Adhésion"><p>Les parties restent ouvertes à tout le monde. Adhérer aide l'asso à acheter des jeux, louer des salles et en organiser plus.</p></PageHead>
      <PlanTable />
      <section className="month"><h2>Cas particuliers</h2><dl className="cases">{questions.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}<div><dt>Une autre question ?</dt><dd><Button to="/contact" kind="ghost" size="sm">Nous écrire</Button></dd></div></dl></section>
    </>
  )
}
