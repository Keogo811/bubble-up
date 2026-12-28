import { useSearchParams } from 'react-router-dom'
import RequestForm from '../components/RequestForm'
import { PageHead } from '../components/ui'
import { plans, site } from '../config/site'
import { useTitle } from '../lib/hooks'

export default function Contact() {
  useTitle('Contact')
  const [params] = useSearchParams()
  const subject = params.get('sujet')
  const plan = plans.find((p) => p.id === params.get('formule'))
  const message = subject === 'adhesion' ? `Bonjour, je voudrais prendre la formule ${plan?.name ?? ''}.`.replace(' .', '.') : subject === 'benevole' ? "Bonjour, j'aimerais donner un coup de main à l'association." : ''
  return (
    <>
      <PageHead title="Nous écrire" scene="chat-jour" flavor="rose"><p>Une question, une idée, un souci pendant une soirée : écris-nous.</p></PageHead>
      <div className="wrap page narrow">
        <RequestForm key={message} type={subject === 'adhesion' ? 'adhesion' : 'contact'} initialMessage={message} />
        {(site.email || site.address) && <p className="center">{site.email && <a href={`mailto:${site.email}`}>{site.email}</a>} {site.address}</p>}
      </div>
    </>
  )
}
