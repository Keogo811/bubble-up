// ─────────────────────────────────────────────────────────────────────────────
//  Réglages du site Bubble Up
//
//  Tout ce que le client peut vouloir changer est ici : textes clés, formules,
//  liens de paiement, sections affichées. Aucun composant à toucher.
//  Les valeurs marquées « À CONFIRMER » sont des hypothèses (voir HYPOTHESES.md).
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: 'Bubble Up',
  tagline: "L'association gaming et jeux de société du 13e",
  city: 'Paris 13e',
  // À CONFIRMER : laisser null tant que l'information n'est pas connue.
  // Un champ null est masqué sur le site (ou signalé dans les pages légales).
  email: null,
  address: null,
  socials: {
    instagram: null,
    discord: null,
    tiktok: null,
  },
  legal: {
    // Obligatoires avant la mise en ligne publique.
    associationName: null,
    rna: null,
    headOffice: null,
    publisher: null, // directeur ou directrice de la publication
    contactEmail: null,
    host: null, // nom, adresse et téléphone de l'hébergeur
    updatedAt: '2026-12-28',
  },
}

// Compte propriétaire : le même email est écrit dans firestore.rules.
export const OWNER_EMAIL = 'hkingkeoman@gmail.com'

// Passer une valeur à false retire la fonctionnalité du menu, des pages et des liens.
export const features = {
  membership: true, // page Adhésion et badges de formule
  duo: true, // « Trouve ton binôme » et messages privés
  chat: true, // chat global
  proposals: true, // les membres peuvent proposer un événement
  business: true, // page Entreprises
}

// Chiffres repris de la première version du site. À CONFIRMER.
export const stats = [
  { value: '150+', label: 'membres' },
  { value: '12', label: 'événements par mois' },
]

// Les trois formules. Noms, prix et avantages : À CONFIRMER.
// price: null affiche « Tarif à venir ». samplePrice ne sert qu'en démonstration.
// paymentLink: lien Stripe, HelloAsso… Tant qu'il est null, le bouton mène au contact.
export const plans = [
  {
    id: 'decouverte',
    size: 'S',
    name: 'Découverte',
    pitch: 'Pour venir voir, sans engagement.',
    price: 0,
    samplePrice: 0,
    period: null,
    paymentLink: null,
    perks: ['Inscription aux événements ouverts à tous', 'Chat de la communauté', 'Profil et carte de fidélité'],
  },
  {
    id: 'habitue',
    size: 'M',
    name: 'Habitué',
    pitch: 'Pour celles et ceux qui reviennent chaque semaine.',
    price: null,
    samplePrice: 5,
    period: 'par mois',
    paymentLink: null,
    highlighted: true,
    perks: ['Tout ce que contient Découverte', 'Priorité sur les événements à places limitées', 'Badge Habitué sur le profil'],
  },
  {
    id: 'pilier',
    size: 'L',
    name: 'Pilier',
    pitch: "Pour soutenir l'asso et la faire grandir.",
    price: null,
    samplePrice: 12,
    period: 'par mois',
    paymentLink: null,
    perks: ['Tout ce que contient Habitué', "Une voix dans le choix des prochains événements", 'Badge Pilier sur le profil'],
  },
]

export const faq = [
  {
    q: 'Je viens seul et je ne connais personne. Ça se passe comment ?',
    a: "C'est le cas de beaucoup de monde la première fois. Présente-toi à l'accueil en arrivant : on te trouve une table et on t'explique les règles.",
  },
  {
    q: 'Il faut savoir jouer ?',
    a: "Non. Chaque événement indique son niveau, et la plupart sont ouverts aux débutants. Si tu ne connais pas un jeu, quelqu'un à table te l'apprendra.",
  },
  {
    q: 'Est-ce que je dois apporter mon matériel ?',
    a: "Regarde la description de l'événement : c'est écrit quand il faut apporter quelque chose. Sinon, viens les mains vides.",
  },
  {
    q: 'Je peux annuler mon inscription ?',
    a: "Oui, en un clic depuis la page de l'événement ou ton profil. Fais-le dès que tu sais : ta place se libère pour quelqu'un d'autre.",
  },
]
