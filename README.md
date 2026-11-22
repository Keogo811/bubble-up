# Bubble Up 🥤 - Plateforme Web Officielle

Application web officielle de l'association **Bubble Up**, dédiée au gaming et aux activités ludiques dans le 13ème arrondissement de Paris. 

Ce projet a pour but de fédérer la communauté, de présenter les événements de l'association, et de permettre aux membres d'interagir via un chat et un mini-jeu de rencontre.

## 🚀 Fonctionnalités Actuelles (MVP)

- **Page d'accueil publique** : Présentation de l'association, statistiques et liste des prochains événements.
- **Détail des événements** : Page dédiée pour chaque événement avec toutes les informations.
- **Authentification** : Inscription et connexion sécurisées par email et mot de passe (Firebase Auth).
- **Profil Utilisateur** : Personnalisation du profil (Pseudo, jeux préférés, motivations).
- **Espace Administrateur** : Interface privée pour créer et gérer les événements (accès restreint par email).
- **Jeu Swipe (MVP)** : Interface de matching type "Tinder" basée sur les jeux en commun (profils factices pour l'instant).
- **Chat Global Temps Réel** : Messagerie instantanée accessible depuis toutes les pages (Firebase Firestore).
- **Design Animé** : Interface moderne avec effets "Bubble Summer", orbes de lumière animées et emojis flottants.

## 🛠 Stack Technique

- **Frontend** : React (avec Vite) + React Router pour la navigation.
- **Backend / Base de données** : Firebase (Firestore pour les données et le chat temps réel).
- **Authentification** : Firebase Auth (Email/Password).
- **Style** : CSS natif (Vanilla CSS) avec variables pour le thème et animations personnalisées.
- **Hébergement** : Prévu pour être déployé sur une plateforme gratuite (Vercel, Netlify ou Firebase Hosting).

## ⚙️ Installation Locale

Pour faire tourner le projet sur votre machine :

1. **Cloner le dépôt** :
   ```bash
   git clone https://github.com/Keogo811/bubble-up.git
   cd bubble-up
   ```

2. **Installer les dépendances** :
   ```bash
   npm install
   ```

3. **Configurer Firebase (Variables d'environnement)** :
   Créez un fichier `.env.local` à la racine du projet et ajoutez-y vos clés Firebase (fournies dans la console Firebase de votre projet) :
   ```env
   VITE_FIREBASE_API_KEY="votre_api_key"
   VITE_FIREBASE_AUTH_DOMAIN="votre_auth_domain"
   VITE_FIREBASE_PROJECT_ID="votre_project_id"
   VITE_FIREBASE_STORAGE_BUCKET="votre_storage_bucket"
   VITE_FIREBASE_MESSAGING_SENDER_ID="votre_sender_id"
   VITE_FIREBASE_APP_ID="votre_app_id"
   ```

4. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```
   Le site sera accessible sur `http://localhost:5173`.

## 🔒 Accès Administrateur

Pour accéder à l'espace Admin (création d'événements), vous devez :
1. Modifier la constante `ADMIN_EMAIL` dans le fichier `src/App.jsx` et `src/Admin.jsx`.
2. Remplacer `"test@test.com"` par votre adresse email réelle.
3. Se connecter sur le site avec ce compte.

## 📁 Structure du Projet

```text
bubble-up/
├── public/                 # Fichiers statiques
├── src/
│   ├── Admin.jsx           # Page de création d'événements (Admin)
│   ├── App.jsx             # Composant principal et routage
│   ├── App.css             # Styles principaux
│   ├── Auth.jsx            # Page de connexion / inscription
│   ├── Chat.jsx            # Composant du chat global flottant
│   ├── EventDetails.jsx    # Page de détail d'un événement
│   ├── Profile.jsx         # Page de profil utilisateur
│   ├── Swipe.jsx           # Page du jeu de matching
│   ├── firebase.js         # Configuration de Firebase
│   ├── index.css           # Styles globaux, thème et animations de fond
│   └── main.jsx            # Point d'entrée React
├── .env.local              # Clés Firebase (ignoré par Git)
├── package.json            # Dépendances et scripts
└── README.md               # Ce fichier
```

## 🗺 Feuille de Route (Prochaines étapes)

- [ ] Intégrer le vrai système de matching dans le Swipe (avec les vrais utilisateurs).
- [ ] Ajouter la gestion des abonnements (redirection vers les liens de paiement du client).
- [ ] Afficher les badges d'abonnement sur les profils utilisateurs.
- [ ] Mettre en place la modération du chat (rôles, filtres).
- [ ] Ajouter les mentions légales et la politique de confidentialité (RGPD).
- [ ] Système d'inscription aux événements en un clic.

## 📝 Notes de développement

- Le projet suit une méthodologie agile par **Arcs** (petites étapes testables).
- Un commit Git est effectué à chaque fin d'Arc validé.
- Les règles de sécurité Firebase (Firestore) sont actuellement en mode "Test" et devront être verrouillées avant la mise en production.

---
*Projet développé pour l'association Bubble Up (Paris 13e).*
   git commit -m "Ajout du fichier README complet"
   git push
   ```
