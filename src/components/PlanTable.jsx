import { plans } from '../config/site'
import { isDemo } from '../services'
import { useAuth } from '../context/Auth'
import { Button } from './ui'

const isLink = (perk) => perk.startsWith('Tout ce que contient')
// Chaque formule contient les précédentes : une ligne par avantage, une colonne par formule.
const perks = plans.flatMap((p, i) => p.perks.filter((perk) => !isLink(perk)).map((perk) => ({ perk, from: i })))

function price(plan) {
  if (plan.price === 0) return ['0 €']
  if (plan.price !== null) return [`${plan.price} €`, plan.period]
  if (isDemo) return [`${plan.samplePrice} €`, `${plan.period}, prix d'exemple`]
  return ['?', 'tarif à venir']
}

export default function PlanTable() {
  const { user, profile } = useAuth()
  const mine = user ? profile?.plan ?? 'decouverte' : null
  const action = (plan) => {
    if (mine === plan.id) return <b className="mine">Ta formule</b>
    if (plan.price === 0) return user ? null : <Button to="/connexion?mode=inscription" kind="ghost" size="sm">S'inscrire</Button>
    if (plan.paymentLink) return <Button href={plan.paymentLink} size="sm">Prendre</Button>
    return <Button to={`/contact?sujet=adhesion&formule=${plan.id}`} size="sm">Choisir</Button>
  }
  return (
    <table className="plans">
      <thead><tr><td />{plans.map((p) => { const [big, small] = price(p); return <th key={p.id} scope="col"><span>{p.name}</span><b>{big}</b>{small && <small>{small}</small>}</th> })}</tr></thead>
      <tbody>{perks.map(({ perk, from }) => <tr key={perk}><th scope="row">{perk}</th>{plans.map((p, i) => <td key={p.id}><i className={i >= from ? 'is-in' : ''} /><span className="sr-only">{i >= from ? 'Oui' : 'Non'}</span></td>)}</tr>)}</tbody>
      <tfoot><tr><td />{plans.map((p) => <td key={p.id}>{action(p)}</td>)}</tr></tfoot>
    </table>
  )
}
