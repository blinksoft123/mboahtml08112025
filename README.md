# 🏪 MBOA PLACE

> La place des Africains d'ici et d'ailleurs - Marketplace moderne pour le Cameroun

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org)

## 📖 Description

MBOA PLACE est une plateforme de marketplace moderne conçue pour connecter acheteurs et vendeurs au Cameroun. Le projet offre une expérience utilisateur fluide avec un système d'authentification robuste, des annonces géolocalisées, et une messagerie intégrée.

### ✨ Fonctionnalités principales

- 🔐 **Authentification complète** : Email/password + OAuth (Google, Facebook)
- 📱 **Design responsive** : Interface optimisée pour mobile, tablette et desktop
- 🗺️ **Géolocalisation** : Recherche d'annonces par localisation
- ⭐ **Système de favoris** : Sauvegarde des annonces préférées
- 💬 **Messagerie intégrée** : Communication directe entre acheteurs et vendeurs
- ⭐ **Avis et notations** : Système de réputation des utilisateurs
- 🏆 **Comptes premium** : Fonctionnalités avancées pour les vendeurs
- 🔍 **Recherche avancée** : Filtres par catégorie, prix, localisation
- 📸 **Galerie d'images** : Upload multiple pour les annonces
- 🔔 **Notifications** : Alertes en temps réel

## 🚀 Démarrage rapide

### Prérequis

- Node.js >= 18.0.0
- npm >= 9.0.0
- Compte Supabase (gratuit)

### Installation

1. **Cloner le projet**
   ```bash
   git clone <repository-url>
   cd mboahtml
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**
   ```bash
   cp .env.example .env
   ```
   
   Puis éditez `.env` avec vos clés Supabase :
   ```env
   VITE_SUPABASE_URL=votre_url_supabase
   VITE_SUPABASE_ANON_KEY=votre_clé_anon
   ```

4. **Déployer la base de données**
   ```bash
   npm run supabase:push
   ```

5. **Lancer le serveur de développement**
   ```bash
   npm run serve
   ```

Le site sera accessible sur `http://localhost:5500`

## 📁 Structure du projet

```
mboahtml/
├── .env                      # Variables d'environnement (non commité)
├── .env.example              # Template des variables d'environnement
├── .gitignore                # Fichiers ignorés par Git
├── .eslintrc.json            # Configuration ESLint
├── .prettierrc.json          # Configuration Prettier
├── package.json              # Dépendances et scripts
├── vite.config.js            # Configuration Vite
├── build.js                  # Script de build personnalisé
│
├── public/                   # Fichiers publics (HTML, CSS)
│   ├── *.html               # Pages du site
│   ├── styles.css           # Styles globaux
│   └── js/                  # Scripts générés (build)
│       ├── auth.js
│       ├── dashboard-auth.js
│       └── supabase-config.js
│
├── src/                      # Code source
│   ├── config/              # Configuration
│   │   └── supabase.js      # Configuration Supabase sécurisée
│   ├── lib/                 # Bibliothèques principales
│   │   ├── auth.js          # Gestion authentification
│   │   └── dashboard-auth.js # Protection des pages dashboard
│   ├── utils/               # Utilitaires
│   │   └── script.js        # Scripts helpers
│   ├── services/            # Services API
│   └── components/          # Composants réutilisables
│
├── assets/                   # Assets statiques
│   ├── images/              # Images
│   └── fonts/               # Polices personnalisées
│
├── supabase/                 # Configuration Supabase
│   ├── config.toml          # Configuration CLI
│   └── migrations/          # Migrations SQL
│       └── 20251103205731_create_initial_schema.sql
│
└── docs/                     # Documentation
    ├── SUPABASE_SETUP.md    # Guide Supabase
    ├── DASHBOARD_INTEGRATION.md
    └── UPDATE_OAUTH_URLS.md
```

## 🛠️ Scripts disponibles

```bash
# Développement
npm run dev          # Démarre Vite dev server avec build auto
npm run serve        # Démarre http-server simple (port 5500)
npm run build:js     # Build les fichiers JS uniquement

# Build & Preview
npm run build        # Build pour production
npm run preview      # Preview du build de production

# Qualité de code
npm run lint         # Vérifie le code avec ESLint
npm run lint:fix     # Corrige automatiquement les erreurs ESLint
npm run format       # Formate le code avec Prettier

# Supabase
npm run supabase:start   # Démarre instance locale Supabase
npm run supabase:stop    # Arrête instance locale
npm run supabase:status  # Affiche le statut
npm run supabase:push    # Déploie les migrations vers le cloud
npm run supabase:pull    # Récupère le schéma depuis le cloud
npm run supabase:types   # Génère les types TypeScript
```

## 🗄️ Base de données

### Tables principales

| Table | Description |
|-------|-------------|
| `profiles` | Profils utilisateurs (extension de auth.users) |
| `categories` | Catégories d'annonces (hiérarchiques) |
| `ads` | Annonces publiées |
| `conversations` | Fils de discussion entre users |
| `messages` | Messages dans les conversations |
| `favorites` | Annonces sauvegardées par users |
| `reviews` | Avis et notations entre users |

### Sécurité (RLS)

Toutes les tables ont des **Row Level Security (RLS)** policies activées :
- Les utilisateurs ne peuvent modifier que leurs propres données
- Lecture publique pour les annonces actives
- Accès privé pour les conversations et messages

## 🔐 Authentification

### Providers configurés

- ✅ **Email/Password** : Inscription classique avec vérification
- ✅ **Google OAuth** : Connexion sociale
- ⏳ **Facebook OAuth** : Prêt mais non activé

### Configuration OAuth

Pour configurer Google OAuth :

1. Créer un projet sur [Google Cloud Console](https://console.cloud.google.com)
2. Activer Google+ API
3. Créer des OAuth 2.0 credentials
4. Ajouter les authorized redirect URIs :
   ```
   https://[PROJECT_REF].supabase.co/auth/v1/callback
   ```
5. Configurer dans Supabase Dashboard → Authentication → Providers

Voir `docs/UPDATE_OAUTH_URLS.md` pour les détails.

## 🎨 Design & UI

- **Framework CSS** : Tailwind CSS (via CDN)
- **Icons** : Material Symbols Outlined
- **Fonts** : Inter (body), Poppins (headings)
- **Couleurs** :
  - Primary: `#006B50` (vert)
  - Secondary: `#FF7A00` (orange)

## 🚢 Déploiement

### Déploiement sur Vercel

1. Connecter votre repo GitHub à Vercel
2. Configurer les variables d'environnement :
   ```
   VITE_SUPABASE_URL=...
   VITE_SUPABASE_ANON_KEY=...
   ```
3. Build command : `npm run build`
4. Output directory : `dist`
5. Déployer !

### Déploiement sur Netlify

1. Connecter votre repo
2. Build command : `npm run build`
3. Publish directory : `dist`
4. Ajouter les environment variables dans Settings

### Configuration des redirects OAuth

Après déploiement, mettre à jour les redirect URLs dans :
- Supabase Dashboard → Authentication → URL Configuration
- Google Cloud Console → Credentials → Authorized redirect URIs

## 🤝 Contribution

Les contributions sont les bienvenues ! Voir [CONTRIBUTING.md](CONTRIBUTING.md) pour les guidelines.

### Workflow

1. Fork le projet
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

### Standards de code

- **ESLint** : Respecter les règles définies dans `.eslintrc.json`
- **Prettier** : Formater avec `npm run format`
- **Commits** : Utiliser des messages descriptifs
- **Tests** : Tester manuellement toutes les fonctionnalités

## 📝 Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## 👥 Équipe

**MBOA PLACE Team**
- Plateforme : [mboa-place.com](https://mboa-place.com) *(à venir)*
- Support : support@mboa-place.com *(à venir)*

## 📚 Ressources

- [Documentation Supabase](https://supabase.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [Vite](https://vitejs.dev/guide/)
- [Material Symbols](https://fonts.google.com/icons)

---

Made with ❤️ for Cameroon 🇨🇲
