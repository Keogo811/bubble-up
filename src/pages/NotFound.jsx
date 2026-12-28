import { Button, Empty } from '../components/ui'
import { useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Page introuvable')
  return <div className="wrap page"><Empty title="Le chat a dû la cacher" action={<Button to="/">Retour à l'accueil</Button>}>Cette page n'existe pas, ou plus.</Empty></div>
}
