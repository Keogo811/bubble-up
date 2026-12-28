import { Link } from 'react-router-dom'
import { PageHead } from '../components/ui'
import { site } from '../config/site'
import { formatDate } from '../lib/dates'
import { useTitle } from '../lib/hooks'

const { legal } = site
const Info = ({ value, name }) => value ?? <mark className="todo-mark">{name} à compléter</mark>

function Charter() {
  return (
    <>
      <p>Bubble Up, c'est des gens très différents autour des mêmes jeux. Ces règles valent aux événements comme sur le site.</p>
      <h2>Ce qu'on attend de toi</h2>
      <ul><li>Accueille les nouveaux et explique les règles sans soupirer.</li><li>Gagne avec élégance, perds avec humour.</li><li>Prends soin du matériel : il est à tout le monde.</li><li>Préviens si tu ne peux pas venir, quelqu'un attend peut-être ta place.</li></ul>
      <h2>Ce qu'on n'accepte pas</h2>
      <ul><li>Les insultes, le harcèlement et les propos racistes, sexistes, homophobes, transphobes ou validistes.</li><li>Les messages insistants après un refus ou une absence de réponse.</li><li>Le partage de photos ou d'informations sur quelqu'un sans son accord.</li><li>La publicité et le démarchage.</li></ul>
      <h2>Si quelque chose ne va pas</h2>
      <p>Pendant un événement, parle à une personne de l'équipe. Sur le chat, utilise le drapeau à côté du message : l'équipe le verra. Pour le reste, <Link to="/contact">écris-nous</Link>.</p>
      <p>Selon la gravité, l'équipe peut supprimer un message, retirer la parole ou exclure la personne. En cas de danger immédiat, appelle le 17 ou le 112.</p>
      <h2>Trouver un binôme</h2>
      <p>Cette partie du site est réservée aux personnes majeures. Elle sert à trouver quelqu'un avec qui jouer. Pour une première partie, retrouvez-vous à un événement de l'association ou dans un lieu public.</p>
    </>
  )
}

function Notices() {
  return (
    <>
      <h2>Éditeur du site</h2>
      <p>Association <Info value={legal.associationName} name="nom officiel" />, régie par la loi du 1er juillet 1901.<br />Numéro RNA : <Info value={legal.rna} name="numéro" /><br />Siège social : <Info value={legal.headOffice} name="adresse" /><br />Contact : <Info value={legal.contactEmail} name="email" /></p>
      <h2>Direction de la publication</h2><p><Info value={legal.publisher} name="nom" /></p>
      <h2>Hébergement</h2><p><Info value={legal.host} name="nom, adresse et téléphone de l'hébergeur" /></p>
      <h2>Contenus</h2><p>Les illustrations de ce site sont originales. Les noms de jeux cités appartiennent à leurs éditeurs, qui ne sont pas liés à l'association.</p>
    </>
  )
}

function Privacy() {
  return (
    <>
      <p>On garde le minimum pour faire tourner l'association. Rien n'est vendu, et le site n'utilise ni publicité ni mesure d'audience.</p>
      <h2>Qui est responsable</h2><p>L'association <Info value={legal.associationName} name="nom officiel" />. Pour toute question sur tes données : <Info value={legal.contactEmail} name="email" />.</p>
      <h2>Ce qu'on enregistre</h2>
      <div className="table"><table>
        <thead><tr><th>Donnée</th><th>Pourquoi</th><th>Qui la voit</th></tr></thead>
        <tbody>
          <tr><td>Email</td><td>Te connecter et te répondre</td><td>Toi et les admins</td></tr>
          <tr><td>Pseudo, personnage, jeux, disponibilités</td><td>Ton profil</td><td>L'équipe, et les membres si tu actives « Trouver un binôme »</td></tr>
          <tr><td>Inscriptions aux événements</td><td>Compter les places, préparer la soirée</td><td>Toi et l'équipe</td></tr>
          <tr><td>Messages du chat</td><td>Discuter</td><td>Les membres connectés</td></tr>
          <tr><td>Messages privés</td><td>Discuter avec un binôme</td><td>Vous deux. L'administrateur technique peut y accéder si la loi l'exige</td></tr>
          <tr><td>Demandes de contact</td><td>Te répondre</td><td>Les admins</td></tr>
        </tbody>
      </table></div>
      <h2>Sur quelle base</h2><p>Ton compte et tes inscriptions servent à te fournir le service que tu demandes. Apparaître dans « Trouver un binôme » repose sur ton consentement, que tu peux retirer dans ton profil. La modération repose sur l'intérêt légitime de l'association à protéger ses membres.</p>
      <h2>Combien de temps</h2><p>Tes données sont gardées tant que ton compte existe. Quand tu le supprimes, ton profil, tes inscriptions et tes messages sont effacés aussitôt. Durée de conservation des demandes de contact et des comptes inactifs : <Info name="durées" /></p>
      <h2>Où</h2><p>Les données sont stockées par Google Firebase, notre prestataire technique. Région de stockage : <Info name="région" /> Certaines opérations peuvent impliquer un transfert hors de l'Union européenne, encadré par les garanties prévues par le RGPD.</p>
      <h2>Tes droits</h2><p>Tu peux consulter, corriger, télécharger et supprimer tes données toi-même, depuis <Link to="/profil">ton profil</Link>. Tu peux aussi nous écrire, ou adresser une réclamation à la <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">CNIL</a>.</p>
      <h2>Mineurs</h2><p>En France, il faut avoir 15 ans pour s'inscrire seul. Avant, l'accord d'un parent est nécessaire. « Trouver un binôme » est réservé aux personnes majeures.</p>
      <h2>Cookies</h2><p>Aucun cookie publicitaire ni de suivi. Le site garde seulement ta connexion dans ton navigateur, ce qui est nécessaire à son fonctionnement.</p>
    </>
  )
}

const pages = {
  charte: ['Charte de la communauté', 'menthe', Charter],
  mentions: ['Mentions légales', 'abricot', Notices],
  confidentialite: ['Tes données', 'ciel', Privacy],
}

export default function Legal({ page }) {
  const [title, flavor, Body] = pages[page]
  useTitle(title)
  return (
    <>
      <PageHead title={title} flavor={flavor} />
      <div className="wrap page narrow prose legal"><Body /><p className="muted">Mis à jour : {formatDate(legal.updatedAt).toLowerCase()}.</p></div>
    </>
  )
}
