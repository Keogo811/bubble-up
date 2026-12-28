# Bubble Up v2 : ce qu'on a supposé, ce qu'il faut confirmer

Le site a été construit avant les réponses à `Questions_Client.md`. Chaque ligne est un choix par défaut.
Pour chacune, le client répond : **on garde**, **on change** (en quoi ?) ou **on enlève**.

« Où changer » indique le fichier. Presque tout est dans `src/config/site.js`.

## À fournir absolument avant la mise en ligne

| Information | Où | Aujourd'hui |
|---|---|---|
| Nom officiel, numéro RNA, siège, email, responsable de publication | `site.legal` | Surligné « à compléter » dans les pages légales |
| Hébergeur (nom, adresse, téléphone) | `site.legal.host` | À compléter |
| Durées de conservation, région Firebase | `src/pages/Legal.jsx` | À compléter |
| Adresse du local, email public, réseaux sociaux | `site.address`, `site.email`, `site.socials` | Masqués |

Les textes légaux sont une base de travail. Ils doivent être relus par l'association, idéalement avec un juriste.

## 1. Abonnements

| Supposé | Où changer |
|---|---|
| Trois formules : Découverte (gratuite), Habitué, Pilier, présentées en liste | `plans` |
| Prix inconnus : le vrai site affiche « Tarif à venir ». La démo montre 5 € et 12 €, **inventés**, avec la mention « prix d'exemple » | `price` |
| Avantages de chaque formule, à valider un par un | `perks` |
| Paiement par lien externe (Stripe, HelloAsso). Sans lien, le bouton mène au formulaire de contact | `paymentLink` |
| L'équipe active la formule à la main, avec une date de fin. Pas de renouvellement automatique | Espace équipe, Membres |
| La « priorité sur les places limitées » est annoncée, mais **pas appliquée automatiquement** par le site | à développer ou à retirer |

## 2. Événements

| Supposé | Où changer |
|---|---|
| Seule l'équipe publie. Les membres proposent des idées, transformables en événement en un clic | `features.proposals` |
| Inscription sur le site, places limitées, annulation libre | |
| Pas de liste d'attente ni d'email de rappel (demande un serveur d'envoi) | à développer |
| Pas de photos : une image 3D par catégorie, de jour ou de soir selon l'heure, donc rien à fournir ni à modérer | `src/components/EventArt.jsx` |
| Cinq catégories : jeux vidéo, société, jeu de rôle, figurines, sorties | `src/config/catalog.js` |

## 3. Design (proposition 2, le club)

| Supposé | Où changer |
|---|---|
| Le site montre un lieu : une maquette du club, imaginaire. Si le vrai local est différent, on peut l'adapter ou mettre de vraies photos | `design/maquette`, `public/img` |
| Ambiance de jour ou de soir selon l'heure du visiteur, avec un interrupteur | `src/pages/Home.jsx` |
| Le logo est provisoire | `src/components/Logo.jsx` |
| Polices Grandstander et Atkinson Hyperlegible Next, libres de droits, hébergées sur le site | `public/fonts/` |

## 4. Chat et modération

| Supposé | Où changer |
|---|---|
| Ouvert à tous les membres connectés, pas seulement aux abonnés | `firestore.rules` |
| Petit filtre de mots, signalement, suppression, mise en sourdine | `src/lib/moderation.js` |
| Rôle « Modération » attribuable par le propriétaire du site | Espace équipe, Membres |

## 5. Trouver un binôme

| Supposé | Où changer |
|---|---|
| Vrais membres, classés par jeux, disponibilités et envies en commun | `src/lib/match.js` |
| **Réservé aux majeurs** (déclaratif) et seulement si la personne choisit d'apparaître. Choix de sécurité : des mineurs peuvent fréquenter l'association | à discuter avec le client |
| Quand les deux disent oui, une conversation privée s'ouvre. Chacun peut y mettre fin | |
| Aucun faux profil sur le vrai site | |

## 6. Entreprises

| Supposé | Où changer |
|---|---|
| Une page et une demande de devis. Pas de compte entreprise | `features.business`, `src/pages/Business.jsx` |
| Trois animations proposées en exemple | `offers` |

## 7. Données personnelles

| Supposé | Où changer |
|---|---|
| Chacun peut télécharger ses données et supprimer son compte seul | `src/pages/Profile.jsx` |
| Pas de bandeau cookies : aucun traceur. À revoir si on ajoute une mesure d'audience | |
| Un personnage en bois à personnaliser remplace la photo de profil | `src/components/Avatar.jsx` |

## 8. Contenus

| Supposé | Où changer |
|---|---|
| « 150+ membres » et « 12 événements par mois » repris de la v1, **à vérifier** | `stats` |
| Textes de l'accueil, de L'asso, de la FAQ et de la charte écrits par nous | `src/pages/`, `faq` |
| Carte de fidélité de 10 événements, sans récompense annoncée. Elle compte les inscriptions passées, pas la présence réelle | `src/pages/Profile.jsx` |
