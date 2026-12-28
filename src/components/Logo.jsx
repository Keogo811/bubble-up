import Avatar from './Avatar'

// Provisoire, en attendant le logo de l'association.
export default function Logo() {
  return <span className="logo"><Avatar avatar={{ flavor: 'litchi', face: 'casque' }} size={46} /><b>Bubble Up</b></span>
}
