import { Button, Empty } from '../components/ui'
import { useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Page introuvable')
  return <div className="wrap page"><Empty title="Cette page a été bue" action={<Button to="/">Retour à l'accueil</Button>}>Le lien est cassé ou la page n'existe plus.</Empty></div>
}
