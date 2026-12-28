// Catégories d'événements : chacune a sa couleur de papier (flavor) et sa planche technique.
export const categories = [
  { id: 'jeux-video', label: 'Jeux vidéo', flavor: 'ciel', icon: 'gamepad', blurb: 'Tournois, soirées canapé, consoles rétro' },
  { id: 'societe', label: 'Jeux de société', flavor: 'menthe', icon: 'dice', blurb: 'Ambiance, stratégie, jeux de cartes' },
  { id: 'jdr', label: 'Jeu de rôle', flavor: 'taro', icon: 'd20', blurb: 'One-shots pour débuter, campagnes suivies' },
  { id: 'figurines', label: 'Figurines', flavor: 'peche', icon: 'brush', blurb: 'Warhammer, peinture, parties libres' },
  { id: 'sortie', label: 'Sorties', flavor: 'litchi', icon: 'pin', blurb: 'Salons, bubble tea, balades dans le 13e' },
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

// Le pion de chaque membre : couleur, emblème (faces), motif (toppings).
// Les noms des champs sont communs à tous les designs, pour partager les mêmes données.
export const flavors = ['mangue', 'litchi', 'menthe', 'ciel', 'taro', 'peche']
export const faces = ['theiere', 'canard', 'escargot', 'champignon', 'comete', 'cle', 'gobelet', 'pieuvre']
export const toppings = ['uni', 'bande', 'coin', 'damier', 'cadre', 'rayures']
export const defaultAvatar = { flavor: 'mangue', face: 'theiere', topping: 'uni' }

export const LIMITS = { username: 24, bio: 300, game: 40, games: 12, message: 500, eventTitle: 100, eventDescription: 4000 }
