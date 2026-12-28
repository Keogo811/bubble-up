import { plans } from '../config/site'
import { isDemo } from '../services'
import { useAuth } from '../context/Auth'
import Avatar from './Avatar'
import Icon from './Icon'
import { Button } from './ui'

const crew = [{ flavor: 'ciel', face: 'casquette' }, { flavor: 'mangue', face: 'chignon' }, { flavor: 'litchi', face: 'lunettes' }]

function price(plan) {
  if (plan.price === 0) return ['Gratuit']
  if (plan.price !== null) return [`${plan.price} €`, plan.period]
  if (isDemo) return [`${plan.samplePrice} €`, `${plan.period} (exemple)`]
  return ['Tarif à venir']
}

// Une ligne par formule, du plus simple au plus engagé.
export default function PlanList() {
  const { user, profile } = useAuth()
  const mine = user ? profile?.plan ?? 'decouverte' : null
  return (
    <ul className="plans">
      {plans.map((plan, i) => {
        const [big, small] = price(plan)
        return (
          <li key={plan.id} className="plan">
            <span className="plan-crew">{crew.slice(0, i + 1).map((a) => <Avatar key={a.face} avatar={a} full size={78} />)}</span>
            <div className="plan-text"><h3>{plan.name}</h3><p>{plan.pitch}</p></div>
            <ul>{plan.perks.map((perk) => <li key={perk}><Icon name="check" />{perk}</li>)}</ul>
            <div className="plan-end">
              <p><b>{big}</b>{small && <small>{small}</small>}</p>
              {mine === plan.id ? <span className="tag tag-mine"><Icon name="check" />Ta formule</span>
                : plan.price === 0 ? (user ? null : <Button to="/connexion?mode=inscription" kind="ghost">Créer mon compte</Button>)
                  : plan.paymentLink ? <Button href={plan.paymentLink}>Choisir</Button>
                    : <Button to={`/contact?sujet=adhesion&formule=${plan.id}`}>Ça m'intéresse</Button>}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
