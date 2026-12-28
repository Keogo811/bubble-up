import { isDemo } from '../services'
import { useAuth } from '../context/Auth'
import Icon from './Icon'
import { Button } from './ui'

function price(plan) {
  if (plan.price === 0) return { big: 'Gratuit' }
  if (plan.price !== null) return { big: `${plan.price} €`, small: plan.period }
  if (isDemo) return { big: `${plan.samplePrice} €`, small: `${plan.period}, prix d'exemple` }
  return { big: 'Tarif à venir' }
}

// La taille du gobelet dit tout de suite quelle formule on regarde.
export function CupSize({ size, scale = 1 }) {
  const h = { S: 84, M: 108, L: 134 }[size] ?? 84
  const pearls = { S: 3, M: 5, L: 8 }[size] ?? 3
  return (
    <svg className="cup-size" viewBox="0 0 120 170" width={120 * scale} height={170 * scale} aria-hidden="true">
      <path d={`M66 ${166 - h}l8-${Math.min(30, 160 - h)}`} stroke="var(--primary)" strokeWidth="9" strokeLinecap="round" />
      <path d={`M22 ${166 - h}h76l-9 ${h - 8}a9 9 0 0 1-9 8H40a9 9 0 0 1-9-8Z`} fill="var(--f)" />
      <rect x="15" y={156 - h} width="90" height="15" rx="7.5" fill="var(--ink)" />
      {Array.from({ length: pearls }, (_, i) => <circle key={i} cx={44 + (i % 3) * 16 + (Math.floor(i / 3) % 2) * 6} cy={155 - Math.floor(i / 3) * 14} r="7" fill="var(--ink)" />)}
      <text x="60" y={184 - h + 14} textAnchor="middle" fontFamily="var(--display)" fontSize="27" fill="var(--ink)">{size}</text>
    </svg>
  )
}

const flavorOf = { S: 'ciel', M: 'mangue', L: 'litchi' }

export default function PlanCard({ plan }) {
  const { user, profile } = useAuth()
  const { big, small } = price(plan)
  const current = Boolean(user) && (profile?.plan ?? 'decouverte') === plan.id
  return (
    <article className={`plan f-${flavorOf[plan.size] ?? 'mangue'} ${plan.highlighted ? 'is-high' : ''}`}>
      <CupSize size={plan.size} />
      <h3>{plan.name}</h3>
      <p>{plan.pitch}</p>
      <p className="plan-price"><b>{big}</b>{small && <small>{small}</small>}</p>
      <ul>{plan.perks.map((perk) => <li key={perk}><Icon name="check" />{perk}</li>)}</ul>
      {current ? <p className="plan-current"><Icon name="check" />Ta formule actuelle</p>
        : plan.price === 0 ? (user ? null : <Button to="/connexion?mode=inscription" kind="ghost">Créer mon compte</Button>)
          : plan.paymentLink ? <Button href={plan.paymentLink}>Prendre {plan.name}</Button>
            : <Button to={`/contact?sujet=adhesion&formule=${plan.id}`} kind={plan.highlighted ? 'primary' : 'ghost'}>Ça m'intéresse</Button>}
    </article>
  )
}
