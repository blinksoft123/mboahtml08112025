# 🏗️ Architecture du projet MBOA PLACE

## 📐 Vue d'ensemble

MBOA PLACE est une application web moderne construite avec une architecture simple mais efficace, séparant clairement les préoccupations et suivant les meilleures pratiques de sécurité.

## 🎯 Principes architecturaux

### 1. Séparation des préoccupations
- **Frontend** : HTML/CSS/JavaScript vanilla avec Tailwind CSS
- **Backend** : Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Build** : Vite pour le bundling et l'optimisation

### 2. Sécurité par défaut
- Variables d'environnement pour les secrets
- Row Level Security (RLS) sur toutes les tables
- Validation côté client ET serveur
- HTTPS obligatoire en production

### 3. Performance
- Code splitting avec Vite
- Lazy loading des images
- CDN pour les assets externes
- Indexes sur les colonnes fréquemment requêtées

## 📂 Structure des dossiers

```
mboahtml/
│
├── public/                    # Fichiers servis statiquement
│   ├── *.html                # Pages HTML
│   ├── styles.css            # Styles globaux
│   └── js/                   # Scripts buildés (générés)
│
├── src/                      # Code source
│   ├── config/              # Configuration
│   │   └── supabase.js      # Client Supabase sécurisé
│   │
│   ├── lib/                 # Bibliothèques principales
│   │   ├── auth.js          # Authentification
│   │   └── dashboard-auth.js # Protection des pages
│   │
│   ├── utils/               # Utilitaires
│   │   └── script.js        # Helpers généraux
│   │
│   ├── services/            # Services API (à venir)
│   │   ├── ads.js           # CRUD annonces
│   │   ├── favorites.js     # Gestion favoris
│   │   └── messaging.js     # Messagerie
│   │
│   └── components/          # Composants réutilisables (à venir)
│       ├── notifications.js
│       └── modal.js
│
├── assets/                   # Assets statiques
│   ├── images/
│   └── fonts/
│
├── supabase/                 # Configuration Supabase
│   ├── config.toml          # Config CLI
│   └── migrations/          # Migrations SQL
│
└── docs/                     # Documentation
```

## 🔄 Flux de données

### Authentification

```
User Action → auth.js → Supabase Auth API → JWT Token → Session Storage
                ↓
           Profile Creation (Trigger)
                ↓
           profiles Table
```

### CRUD Annonces

```
User Action → ads.js → Supabase Client → RLS Policies → Database
                                            ↓
                                       Return Data
                                            ↓
                                       UI Update
```

### Messagerie temps réel

```
User sends message → Supabase Realtime → WebSocket → Other User UI Update
                           ↓
                    messages Table
                           ↓
                  conversation.last_message_at update (Trigger)
```

## 🗄️ Architecture base de données

### Schéma relationnel

```
auth.users (Supabase Auth)
    ↓
profiles (1:1)
    ↓ (1:n)
    ├── ads
    │   ↓ (n:1)
    │   └── categories
    │
    ├── favorites (n:n avec ads)
    │
    ├── conversations
    │   ↓ (1:n)
    │   └── messages
    │
    └── reviews (n:n avec profiles)
```

### Tables détaillées

#### profiles
- **Relation** : 1:1 avec auth.users
- **Purpose** : Informations utilisateur étendues
- **Indexes** : `id` (PK), `phone` (unique)
- **Trigger** : Auto-création lors de signup

#### categories
- **Relation** : Hiérarchique (self-referencing)
- **Purpose** : Organisation des annonces
- **Indexes** : `id` (PK), `slug` (unique)
- **RLS** : Public read-only

#### ads
- **Relation** : n:1 avec profiles, n:1 avec categories
- **Purpose** : Annonces des utilisateurs
- **Indexes** : `id` (PK), `user_id`, `category_id`, `location`, `status`
- **RLS** : Public read (active), Owner CRUD
- **Features** : Géolocalisation, images array, featured ads

#### conversations
- **Relation** : n:1 avec ads, n:1 avec profiles (buyer/seller)
- **Purpose** : Fils de discussion
- **Indexes** : `id` (PK), `buyer_id`, `seller_id`, `ad_id`
- **RLS** : Participants only
- **Trigger** : last_message_at auto-update

#### messages
- **Relation** : n:1 avec conversations
- **Purpose** : Messages individuels
- **Indexes** : `id` (PK), `conversation_id`, `sender_id`
- **RLS** : Conversation participants only
- **Features** : Read status, timestamps

#### favorites
- **Relation** : n:n entre profiles et ads
- **Purpose** : Annonces sauvegardées
- **Indexes** : `id` (PK), `user_id`, `ad_id`
- **RLS** : Owner only
- **Constraint** : Unique (user_id, ad_id)

#### reviews
- **Relation** : n:n entre profiles (reviewer/reviewed)
- **Purpose** : Système de notation
- **Indexes** : `id` (PK), `reviewer_id`, `reviewed_id`, `ad_id`
- **RLS** : Public read, Owner CRUD
- **Trigger** : Auto-calculate user rating

## 🔐 Système de sécurité

### Row Level Security (RLS)

Toutes les tables utilisent RLS pour contrôler l'accès aux données :

```sql
-- Exemple : profiles table
CREATE POLICY "Public profiles are viewable by everyone"
ON profiles FOR SELECT
USING (true);

CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);
```

### Hiérarchie des permissions

```
Public (Non authentifié)
    ↓ Peut lire
    ├── Categories (toutes)
    ├── Ads (actives uniquement)
    ├── Profiles (publics)
    └── Reviews (tous)

Authenticated User
    ↓ Peut lire/écrire
    ├── Own Profile
    ├── Own Ads
    ├── Own Favorites
    ├── Own Messages
    └── Reviews about others

Premium User (à venir)
    ↓ Fonctionnalités avancées
    ├── Featured ads
    ├── Priority in search
    └── Analytics dashboard
```

## 🚀 Build & Déploiement

### Processus de build

```
Source Code (src/) → Build Script (build.js) → Public (public/js/)
                                    ↓
                            Vite Build (production)
                                    ↓
                            Optimized Bundle (dist/)
                                    ↓
                            Deploy to CDN
```

### Pipeline CI/CD (recommandé)

```
Git Push → GitHub Actions
    ↓
Run Tests & Lint
    ↓
Build Project
    ↓
Deploy to Vercel/Netlify
    ↓
Update DNS Records
    ↓
Notify Team
```

## 🔌 Intégrations externes

### Actuellement utilisées

1. **Supabase**
   - Authentication
   - PostgreSQL Database
   - Realtime subscriptions
   - Storage (pour images, à venir)

2. **Google OAuth**
   - Social login
   - User data import

3. **Tailwind CSS**
   - UI framework (via CDN)

4. **Material Symbols**
   - Icon library (via CDN)

### À implémenter

1. **Payment Gateway**
   - Orange Money
   - MTN Mobile Money
   - Stripe (cartes internationales)

2. **Email Service**
   - SendGrid / Resend
   - Email notifications
   - Password reset

3. **SMS Service**
   - Twilio
   - Phone verification
   - Notifications

4. **Maps**
   - Google Maps API
   - Géolocalisation avancée
   - Recherche par zone

5. **Image Optimization**
   - Cloudinary / ImageKit
   - Automatic compression
   - Multiple formats (WebP, AVIF)

6. **Analytics**
   - Google Analytics 4
   - User behavior tracking
   - Conversion tracking

## 📊 Modèle de données étendu

### États et transitions

#### Ad Status Flow
```
draft → pending → active → sold/expired
         ↓
      rejected
```

#### Conversation Flow
```
created → active → archived
```

#### User Verification Flow
```
unverified → pending_verification → verified
```

## 🎨 Architecture frontend

### Pattern : Module Pattern

Chaque fonctionnalité est un module autonome :

```javascript
// auth.js
const AuthModule = (() => {
  // Private
  const login = async (email, password) => { /* ... */ };
  
  // Public API
  return {
    login,
    register,
    logout,
  };
})();
```

### Communication entre modules

```
Event Bus Pattern (à implémenter)
    ↓
Module A → Event → Event Bus → Module B
```

## 📱 Responsive Design

### Breakpoints (Tailwind)

```css
/* Mobile First */
sm: 640px   /* Tablet portrait */
md: 768px   /* Tablet landscape */
lg: 1024px  /* Desktop */
xl: 1280px  /* Large desktop */
2xl: 1536px /* Extra large */
```

### Layout Strategy

```
Mobile (< 640px)  : Single column, hamburger menu
Tablet (640-1024) : 2 columns, expanded menu
Desktop (> 1024)  : 3 columns, full navigation
```

## 🔮 Évolutions futures

### Phase 2 : Fonctionnalités avancées
- [ ] Upload d'images vers Supabase Storage
- [ ] Recherche full-text avec PostgreSQL
- [ ] Notifications push (Web Push API)
- [ ] Mode hors-ligne (Service Workers)
- [ ] Progressive Web App (PWA)

### Phase 3 : Optimisations
- [ ] Server-Side Rendering (SSR) avec Astro/Next
- [ ] Edge functions pour la géolocalisation
- [ ] CDN pour les images
- [ ] Redis cache pour les requêtes fréquentes

### Phase 4 : Business
- [ ] Système de paiement intégré
- [ ] Abonnements premium
- [ ] Dashboard analytics
- [ ] Admin panel
- [ ] API publique pour intégrations

## 📚 Ressources techniques

### Stack technologique

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | HTML5/CSS3/JavaScript | ES2022 |
| CSS Framework | Tailwind CSS | 3.x |
| Build Tool | Vite | 5.x |
| Backend | Supabase | Latest |
| Database | PostgreSQL | 15+ |
| Auth | Supabase Auth | Latest |
| Hosting | Vercel/Netlify | - |

### Standards suivis

- ✅ WCAG 2.1 AA (Accessibilité)
- ✅ OWASP Top 10 (Sécurité)
- ✅ Semantic HTML5
- ✅ REST API principles
- ✅ Git Flow branching model

---

**Dernière mise à jour** : Novembre 2025  
**Mainteneurs** : MBOA PLACE Team
