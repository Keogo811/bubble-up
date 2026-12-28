import { addDays } from '../lib/dates'

// Personnes, événements et messages inventés, pour la démonstration uniquement.
const person = (id, username, flavor, face, topping, games, bio, extra = {}) => ({
  id, username, avatar: { flavor, face, topping }, games, bio, adult: true, discoverable: true, createdAt: Date.now() - 40 * 864e5, ...extra,
})
const nextWeekday = (day, weeks = 0) => { const now = new Date(); return addDays(((day - now.getDay() + 7) % 7 || 7) + weeks * 7) }

export function createDemoData() {
  const min = (n) => Date.now() - n * 6e4
  const events = [
    { id: 'kart', title: 'Tournoi Mario Kart, coupe du 13e', category: 'jeux-video', date: nextWeekday(5), time: '19:00', endTime: '22:30', capacity: 32, registeredCount: 27, level: 'tous',
      description: "Quatre écrans, des poules de quatre joueurs, puis une finale devant tout le monde.\n\nManettes fournies. Tu peux apporter la tienne si tu as tes habitudes.\n\nArrive un quart d'heure avant pour les tirages au sort." },
    { id: 'societe', title: 'Soirée jeux de société', category: 'societe', date: nextWeekday(3), time: '18:30', endTime: '23:00', capacity: 40, registeredCount: 18, level: 'debutant',
      description: "Une trentaine de boîtes sur les étagères, du jeu de cinq minutes à la partie de deux heures.\n\nVenir seul est une bonne idée : on compose les tables à l'arrivée et on explique toutes les règles." },
    { id: 'jdr', title: 'Initiation au jeu de rôle', category: 'jdr', date: nextWeekday(6), time: '14:00', endTime: '18:00', capacity: 10, registeredCount: 10, level: 'debutant',
      description: "Deux tables de cinq, une histoire complète en une après-midi. Personnages prêts à jouer, dés prêtés.\n\nAucune expérience demandée." },
    { id: 'peinture', title: 'Atelier peinture de figurines', category: 'figurines', date: nextWeekday(0), time: '15:00', endTime: '18:00', capacity: 14, registeredCount: 6, level: 'tous',
      description: "Pinceaux, peintures et figurines d'essai sur place. On commence par les bases : sous-couche, aplats, lavis.\n\nApporte tes propres figurines si tu en as en cours." },
    { id: 'bubbletea', title: 'Balade bubble tea dans le 13e', category: 'sortie', date: nextWeekday(6, 1), time: '15:30', endTime: '18:00', capacity: 20, registeredCount: 9, level: 'tous',
      description: "Trois adresses, un vote à main levée, et des jeux de cartes dans le parc s'il fait beau.\n\nChacun paie ses boissons." },
    { id: 'smash', title: 'Smash Bros, soirée libre', category: 'jeux-video', date: nextWeekday(5, 1), time: '19:00', endTime: '23:00', capacity: 24, registeredCount: 11, level: 'confirme',
      description: "Setups en accès libre et un petit tournoi à 21h pour ceux qui veulent." },
    { id: 'mahjong', title: 'Apprendre le mah-jong', category: 'societe', date: nextWeekday(0, 1), time: '14:30', endTime: '17:30', capacity: 16, registeredCount: 5, level: 'debutant',
      description: "Les tuiles, les combinaisons, une première partie complète. À la fin, tu peux jouer avec les habitués du quartier." },
    { id: 'passe1', title: "Grande soirée de l'automne", category: 'societe', date: addDays(-16), time: '18:00', capacity: 60, registeredCount: 52, level: 'tous', description: 'Tournois express, buffet partagé et tombola.' },
    { id: 'passe2', title: 'Tournoi Tekken', category: 'jeux-video', date: addDays(-30), time: '19:00', capacity: 24, registeredCount: 22, level: 'tous', description: 'Double élimination, casteurs bénévoles au micro.' },
  ].map((e) => ({ location: 'Local Bubble Up', cancelled: false, createdAt: min(9000), ...e }))

  return {
    session: null,
    accounts: [{ uid: 'demo-membre', email: 'camille@exemple.fr' }, { uid: 'demo-admin', email: 'admin@exemple.fr', owner: true }],
    profiles: [
      person('demo-membre', 'Camille', 'litchi', 'aucun', 'ciel', ['Mario Kart', 'Skyjo', 'Zelda'], 'Je découvre les jeux de société, et je ne lâche jamais la première place à Mario Kart.', { availability: ['Soirs de semaine', 'Samedi'], lookingFor: ['Venir à un événement', 'Jouer en ligne'], plan: 'habitue', planUntil: addDays(120) }),
      person('demo-admin', "L'équipe", 'mangue', 'couronne', 'soleil', ['Catan'], "Compte de l'équipe Bubble Up.", { discoverable: false, plan: 'pilier' }),
      person('p1', 'Ludo_Sip', 'mangue', 'casquette', 'menthe', ['Mario Kart', 'Among Us', 'Skyjo'], 'Partant pour tout ce qui se joue à plus de quatre.', { availability: ['Soirs de semaine', 'Samedi'], lookingFor: ['Venir à un événement'], likesBack: true, plan: 'pilier' }),
      person('p2', 'Jeanne', 'menthe', 'chignon', 'rose', ['Warhammer', 'League of Legends', 'Dixit'], "Je peins plus de figurines que je n'en joue. Je cherche quelqu'un pour changer ça.", { availability: ['Dimanche'], lookingFor: ['Apprendre un jeu'] }),
      person('p3', 'Marc', 'ciel', 'casque', 'ciel', ['Zelda', 'Smash Bros', 'Mario Kart'], 'Main Kirby, sans honte.', { availability: ['Soirs de semaine'], lookingFor: ['Équipe de tournoi', 'Jouer en ligne'], likesBack: true, plan: 'habitue' }),
      person('p4', 'Sarah', 'peche', 'bonnet', 'abricot', ['Mario Kart', 'Animal Crossing', 'Skyjo'], 'Je cherche des gens patients pour apprendre les jeux de stratégie.', { availability: ['Samedi', 'Dimanche'], lookingFor: ['Venir à un événement', 'Jouer en ligne'], likesBack: true }),
      person('p5', 'Tran', 'taro', 'lunettes', 'soleil', ['Mah-jong', 'Street Fighter', 'Échecs'], "J'ai appris le mah-jong avec ma grand-mère. Elle gagne encore.", { availability: ['Mercredi après-midi', 'Samedi'], lookingFor: ['Apprendre un jeu'] }),
      person('p6', 'Inès', 'litchi', 'sorcier', 'rose', ['Donjons & Dragons', 'Zelda', 'Codenames'], 'Barde de niveau 7 à la recherche de sa table.', { availability: ['Soirs de semaine'], lookingFor: ['Partie de jeu de rôle'], likesBack: true }),
    ],
    events,
    registrations: [
      { id: 'r1', eventId: 'societe', uid: 'demo-membre', username: 'Camille' }, { id: 'r2', eventId: 'passe1', uid: 'demo-membre', username: 'Camille' }, { id: 'r3', eventId: 'passe2', uid: 'demo-membre', username: 'Camille' },
      { id: 'r4', eventId: 'societe', uid: 'p1', username: 'Ludo_Sip' }, { id: 'r5', eventId: 'societe', uid: 'p4', username: 'Sarah' }, { id: 'r6', eventId: 'kart', uid: 'p3', username: 'Marc' }, { id: 'r7', eventId: 'kart', uid: 'p1', username: 'Ludo_Sip' },
    ].map((r) => ({ createdAt: min(4000), ...r })),
    messages: [
      { id: 'm1', userId: 'p1', userName: 'Ludo_Sip', flavor: 'mangue', text: 'Qui vient mercredi ? Je ramène Skyjo.', createdAt: min(95) },
      { id: 'm2', userId: 'p4', userName: 'Sarah', flavor: 'peche', text: 'Moi ! Et une amie qui ne connaît aucune règle', createdAt: min(88) },
      { id: 'm3', userId: 'p5', userName: 'Tran', flavor: 'taro', text: "Parfait, on fera une table découverte. J'ai mes tuiles de mah-jong si ça tente quelqu'un.", createdAt: min(61) },
      { id: 'm4', userId: 'p3', userName: 'Marc', flavor: 'ciel', text: 'Il reste cinq places pour le tournoi Mario Kart, dépêchez-vous', createdAt: min(12) },
    ],
    matches: [], privateMessages: [], likes: [],
    roles: [{ id: 'p1', role: 'moderator' }], bans: [],
    proposals: [{ id: 'pr1', uid: 'p5', username: 'Tran', title: 'Tournoi de mah-jong du Nouvel An lunaire', category: 'societe', description: 'Seize joueurs, quatre tables, et un repas partagé ensuite. Je peux prêter deux jeux complets.', createdAt: min(700) }],
    reports: [{ id: 're1', by: 'p4', messageId: 'mx', text: 'Message signalé, pour l’exemple', authorId: 'p9', authorName: 'Inconnu', reason: 'Spam ou publicité', createdAt: min(300) }],
    requests: [{ id: 'rq1', type: 'entreprise', name: 'Nadia (exemple)', email: 'nadia@exemple.fr', company: 'Studio Exemple', people: '25', message: 'Nous cherchons une animation jeux de société pour notre séminaire de mars.', done: false, createdAt: min(1500) }],
  }
}
