import { defaultAvatar, faces, flavors, toppings } from '../config/catalog'
import { img } from '../lib/images'

// Un personnage en bois par membre. Les 48 combinaisons sont rangées dans une seule image.
export default function Avatar({ avatar, size = 48, full = false, className = '' }) {
  const { flavor, face, topping } = { ...defaultAvatar, ...avatar }
  // Un profil créé avec un autre design garde sa couleur et reçoit la coiffe par défaut.
  const x = Math.max(0, faces.indexOf(face))
  const y = Math.max(0, flavors.indexOf(flavor))
  const bg = toppings.includes(topping) ? topping : toppings[0]
  return (
    <span className={`avatar ${full ? 'avatar-full' : `bg-${bg}`} ${className}`} aria-hidden="true"
      style={{ width: size, height: full ? size * 1.6 : size, backgroundImage: `url("${img(full ? 'avatars' : 'avatars-tete')}")`, backgroundPosition: `${(x * 100) / (faces.length - 1)}% ${(y * 100) / (flavors.length - 1)}%` }} />
  )
}
