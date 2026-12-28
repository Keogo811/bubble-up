import { categories } from '../config/catalog'
import { img, moment } from '../lib/images'

// La photo suit l'heure de la soirée : éclairage de jour l'après-midi, lampes allumées le soir.
export default function EventArt({ category, time, className = '' }) {
  const id = categories.some((c) => c.id === category) ? category : 'societe'
  return <img className={`photo ${className}`} src={img(`${id}-${moment(time)}`)} alt="" width="1100" height="733" loading="lazy" />
}
