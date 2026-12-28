// L'interface ne connaît que `api`. Deux implémentations ont exactement les mêmes fonctions :
//   - firebase.js : le vrai site
//   - demo.js     : données fictives gardées dans le navigateur, sans compte ni réseau
//
// Le mode démonstration ne s'active que si on le demande : VITE_DEMO=true (npm run demo).
export const isDemo = import.meta.env.VITE_DEMO === 'true'

export let api = null

export async function initApi() {
  const module = isDemo ? await import('./demo') : await import('./firebase')
  api = module.createApi()
}

const messages = {
  'auth/invalid-credential': 'Email ou mot de passe incorrect.',
  'auth/wrong-password': 'Email ou mot de passe incorrect.',
  'auth/user-not-found': 'Email ou mot de passe incorrect.',
  'auth/invalid-email': "Cette adresse email n'est pas valide.",
  'auth/email-already-in-use': 'Un compte existe déjà avec cet email. Connecte-toi.',
  'auth/weak-password': 'Choisis un mot de passe plus long (8 caractères minimum).',
  'auth/too-many-requests': 'Trop de tentatives. Réessaie dans quelques minutes.',
  'auth/network-request-failed': 'Pas de connexion. Vérifie ton réseau puis réessaie.',
  'permission-denied': "Tu n'as pas les droits pour faire ça.",
  unavailable: 'Le service ne répond pas. Vérifie ta connexion puis réessaie.',
  'app/full': 'Il ne reste plus de place pour cet événement.',
  'app/already': 'Tu es déjà inscrit à cet événement.',
  'app/closed': "Les inscriptions à cet événement sont fermées.",
}
export const errorText = (error) => messages[error?.code] ?? "Quelque chose n'a pas marché. Réessaie dans un instant."
