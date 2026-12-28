import { Button, Empty } from '../components/ui'
import { useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Page introuvable')
  return <div><Empty title="Page manquante" action={<Button to="/">Retour à l'accueil</Button>}>Vérifie sous la boîte. Sinon, le lien est cassé ou la page n'existe plus.</Empty></div>
}
