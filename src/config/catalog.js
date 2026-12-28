// Catégories d'événements : couleur (flavor) et image du même nom dans public/img.
export const categories = [
  { id: 'jeux-video', label: 'Jeux vidéo', flavor: 'ciel', icon: 'gamepad', blurb: 'Un canapé, des manettes, des tournois où l’on rit beaucoup.' },
  { id: 'societe', label: 'Jeux de société', flavor: 'menthe', icon: 'dice', blurb: 'De la partie de dix minutes à la grande soirée stratégie.' },
  { id: 'jdr', label: 'Jeu de rôle', flavor: 'taro', icon: 'd20', blurb: 'On te prête un personnage, des dés, et l’histoire commence.' },
  { id: 'figurines', label: 'Figurines', flavor: 'peche', icon: 'brush', blurb: 'Peindre, monter, jouer. Les pinceaux sont sur la table.' },
  { id: 'sortie', label: 'Sorties', flavor: 'litchi', icon: 'pin', blurb: 'Salons, balades et bubble tea dans le quartier.' },
]

export const categoryById = (id) => categories.find((c) => c.id === id) ?? { id: 'autre', label: 'Événement', flavor: 'mangue', icon: 'cup', blurb: '' }

export const levels = [
  { id: 'tous', label: 'Tous niveaux' },
  { id: 'debutant', label: 'Débutants bienvenus' },
  { id: 'confirme', label: 'Confirmés' },
]
export const levelLabel = (id) => levels.find((l) => l.id === id)?.label ?? 'Tous niveaux'

// Suggestions pour le profil. Chacun peut aussi ajouter ses propres jeux.
export const gameSuggestions = [
  'Mario Kart', 'Smash Bros', 'League of Legends', 'Valorant', 'Zelda', 'Animal Crossing', 'Among Us', 'Minecraft',
  'Street Fighter', 'Tekken', 'Pokémon', 'Rocket League', 'Catan', 'Dixit', 'Skyjo', 'Codenames', '7 Wonders',
  'Loups-Garous', 'Magic', 'Mah-jong', 'Échecs', 'Donjons & Dragons', 'Warhammer', 'Warhammer 40,000',
]

export const lookingFor = ['Jouer en ligne', 'Venir à un événement', 'Équipe de tournoi', 'Partie de jeu de rôle', 'Apprendre un jeu']
export const availability = ['Soirs de semaine', 'Mercredi après-midi', 'Samedi', 'Dimanche', 'En ligne, tard le soir']

// Le personnage de chaque membre : couleur du vêtement, coiffe (faces), fond (toppings).
// Les noms des champs sont communs à tous les designs, pour partager les mêmes données.
export const flavors = ['mangue', 'litchi', 'menthe', 'ciel', 'taro', 'peche']
export const faces = ['aucun', 'casquette', 'bonnet', 'casque', 'sorcier', 'couronne', 'chignon', 'lunettes']
export const toppings = ['abricot', 'ciel', 'menthe', 'rose', 'soleil', 'nuit']
export const defaultAvatar = { flavor: 'mangue', face: 'aucun', topping: 'abricot' }

export const LIMITS = { username: 24, bio: 300, game: 40, games: 12, message: 500, eventTitle: 100, eventDescription: 4000 }
