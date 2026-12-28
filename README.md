# Bubble Up

Site de l'association **Bubble Up**, gaming et jeux de société à Paris 13.

> **Design 2 : le club** (branche `design/2-maquette`). Le design 1, bubble tea, est sur `refonte/v2`. Les deux partagent les mêmes données, les mêmes règles Firestore et les mêmes fonctions : seul l'habillage change. On fusionne dans `main` celui que le client choisit.

## Voir le site tout de suite

```bash
npm install
npm run demo
```

`npm run demo` lance le site avec des données fictives, sans Firebase. Une barre en haut permet de le voir comme visiteur, membre ou équipe. C'est la version à montrer au client.

## Lancer le vrai site

1. Copier `.env.example` en `.env.local` et y mettre les clés Firebase.
2. Publier les règles de sécurité (obligatoire avec la v2) :
   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```
   Sur PowerShell, utiliser `npx.cmd`.
3. `npm run dev`

> Les règles et le site vont ensemble. Avec les règles v2, le chat et le profil de la v1 ne marchent plus, et inversement.

## Ce que fait le site

| Pour | Fonctions |
|---|---|
| Visiteurs | Accueil, programme en liste ou calendrier, page d'événement, adhésion, entreprises, contact, pages légales |
| Membres | Réservation, agenda, profil et personnage en bois, carte de fidélité, chat, binômes et messages privés, export et suppression du compte |
| Équipe | Événements et inscrits, formules des membres, rôles, modération, demandes reçues, idées proposées |

## Modifier sans toucher au code

- `src/config/site.js` : textes clés, formules, prix, liens de paiement, réseaux, mentions légales. Dans `features`, passer une valeur à `false` retire la fonctionnalité du site.
- `src/config/catalog.js` : catégories, jeux suggérés, niveaux.
- `HYPOTHESES.md` : tout ce qui a été supposé et attend l'avis du client.

## Organisation

```text
src/
├── config/      Réglages du site
├── services/    index.js choisit entre firebase.js (vrai) et demo.js (fictif)
├── context/     Utilisateur connecté et son profil
├── lib/         Dates, agenda, affinités, modération
├── components/  Éléments d'interface et illustrations
├── pages/       Une page par fichier
└── styles/      base, components, pages
firestore.rules  Règles de sécurité
```

Les pages n'appellent jamais Firebase directement : elles passent par `api` (`src/services`).

## Les images

Les scènes de `public/img` sont des rendus 3D faits pour le site, chacune de jour et de soir. Leurs sources sont dans `design/maquette` : un petit moteur de rendu en C et la description de la scène en Python. Rien à lancer pour utiliser le site ; c'est utile seulement pour changer le décor.

- `src/components/Club.jsx` : la maquette de l'accueil. Les personnages sont des images découpées, ce qui permet de les animer.
- Les animations s'arrêtent hors de l'écran, et disparaissent si le visiteur a demandé moins de mouvement.

## Équipe et droits

Le propriétaire est défini par son email à deux endroits : `OWNER_EMAIL` dans `src/config/site.js` et `isOwner()` dans `firestore.rules`. Lui seul nomme les admins et la modération, depuis l'espace équipe.

## Mise en ligne

`npm run build` produit `dist/`. La configuration est prête pour Vercel (`vercel.json`), Netlify (`public/_redirects`) et Firebase Hosting (`firebase.json`).

Avant l'ouverture au public :

- [ ] Compléter les informations signalées dans `HYPOTHESES.md`
- [ ] Mettre les variables `VITE_FIREBASE_*` chez l'hébergeur
- [ ] Ajouter le domaine dans Firebase, Authentication, Domaines autorisés
- [ ] Activer App Check (le formulaire de contact est ouvert sans compte)
- [ ] Mettre l'adresse complète de `og.png` dans `index.html`

## Limites connues

- Aucun email automatique (rappels, annulations) : il faudrait des Cloud Functions, donc le forfait Blaze de Firebase.
- L'âge pour « Trouver un binôme » est déclaratif.
- Quand un compte est supprimé, les « oui » ou « non » reçus des autres gardent son identifiant technique, sans nom ni email.

## Crédits

Polices Grandstander et Atkinson Hyperlegible Next, licence OFL (`public/fonts/`). La maquette 3D et les personnages sont originaux, calculés pour ce site.
