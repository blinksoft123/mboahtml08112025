# 🚀 GUIDE DE DÉVELOPPEMENT - MBOA PLACE

**Date de création** : 3 Novembre 2025  
**Version** : 1.0  
**Statut** : Production Ready Frontend

---

## 📑 TABLE DES MATIÈRES

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture Frontend](#architecture-frontend)
3. [Intégration Backend](#intégration-backend)
4. [Schema Base de Données](#schema-base-de-données)
5. [API Endpoints](#api-endpoints)
6. [Authentification](#authentification)
7. [Déploiement](#déploiement)
8. [Tests](#tests)
9. [Maintenance](#maintenance)
10. [FAQ](#faq)

---

## 📊 VUE D'ENSEMBLE

### État actuel du projet

✅ **Frontend complet** (HTML/CSS/JS)  
⏳ **Backend à développer**  
⏳ **API à créer**  
⏳ **Base de données à configurer**

### Stack technique actuelle

- **Frontend** : HTML5, Tailwind CSS, Vanilla JavaScript
- **Icônes** : Material Symbols
- **Fonts** : Poppins (headings), Inter (body)
- **Déploiement** : Vercel (configuré)

---

## 🏗️ ARCHITECTURE FRONTEND

### Structure des fichiers

```
mboahtml/
└── pages/
    ├── css/
    │   └── styles.css          # Design system global
    ├── js/
    │   └── script.js           # Logique frontend
    ├── home.html               # Page d'accueil
    ├── login.html              # Connexion
    ├── register.html           # Inscription
    ├── listings.html           # Catalogue d'annonces
    ├── ad-detail.html          # Détail d'une annonce
    ├── publish-ad.html         # Publier une annonce
    ├── dashboard.html          # Tableau de bord
    ├── mes-annonces.html       # Gestion des annonces
    ├── mes-favoris.html        # Favoris
    ├── mes-avis.html          # Avis reçus
    ├── messaging.html          # Messagerie
    ├── profile.html            # Profil public
    ├── parametres.html         # Paramètres compte
    └── index.html             # Redirection vers home
```

### Design System

**Couleurs principales** :
```css
--color-primary: #006B50      /* Vert */
--color-secondary: #FF7A00    /* Orange */
--color-background: #FDFBF7   /* Beige clair */
```

**Breakpoints** :
- Mobile : < 640px
- Tablet : 640px - 1024px
- Desktop : > 1024px

---

## 🔌 INTÉGRATION BACKEND

### Options recommandées

#### Option 1 : Firebase (Recommandé pour MVP rapide) ⚡

**Avantages** :
- Pas de serveur à gérer
- Authentification intégrée
- Base de données temps réel
- Hébergement inclus
- Facile à démarrer

**Services Firebase à utiliser** :
```javascript
// Firebase Configuration
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "mboa-place.firebaseapp.com",
  projectId: "mboa-place",
  storageBucket: "mboa-place.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
```

**Installation** :
```bash
npm install firebase
```

#### Option 2 : Node.js + Express + PostgreSQL 🔧

**Avantages** :
- Contrôle total
- Base de données relationnelle
- Évolutif
- Bon pour applications complexes

**Stack complète** :
```javascript
// server.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/ads', require('./routes/ads'));
app.use('/api/users', require('./routes/users'));
app.use('/api/messages', require('./routes/messages'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Installation** :
```bash
npm init -y
npm install express cors helmet morgan pg dotenv bcrypt jsonwebtoken
npm install --save-dev nodemon
```

---

## 🗄️ SCHEMA BASE DE DONNÉES

### Tables principales

#### 1. Users (Utilisateurs)
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    avatar_url TEXT,
    bio TEXT,
    location VARCHAR(255),
    is_verified BOOLEAN DEFAULT FALSE,
    is_premium BOOLEAN DEFAULT FALSE,
    rating DECIMAL(2,1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 2. Ads (Annonces)
```sql
CREATE TABLE ads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    subcategory VARCHAR(100),
    price DECIMAL(12,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'XAF',
    condition VARCHAR(50), -- 'new', 'used'
    location VARCHAR(255) NOT NULL,
    images TEXT[], -- Array d'URLs
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'sold', 'archived'
    views_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP
);

CREATE INDEX idx_ads_category ON ads(category);
CREATE INDEX idx_ads_user_id ON ads(user_id);
CREATE INDEX idx_ads_status ON ads(status);
```

#### 3. Messages
```sql
CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ad_id UUID REFERENCES ads(id) ON DELETE SET NULL,
    user1_id UUID REFERENCES users(id) ON DELETE CASCADE,
    user2_id UUID REFERENCES users(id) ON DELETE CASCADE,
    last_message TEXT,
    last_message_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
```

#### 4. Reviews (Avis)
```sql
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    reviewer_id UUID REFERENCES users(id) ON DELETE CASCADE,
    reviewed_user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    ad_id UUID REFERENCES ads(id) ON DELETE SET NULL,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_reviewed_user ON reviews(reviewed_user_id);
```

#### 5. Favorites (Favoris)
```sql
CREATE TABLE favorites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    ad_id UUID REFERENCES ads(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, ad_id)
);
```

### Firestore Schema (Alternative)

```javascript
// Structure des collections Firestore
{
  users: {
    [userId]: {
      email: string,
      fullName: string,
      phone: string,
      avatarUrl: string,
      bio: string,
      location: string,
      isVerified: boolean,
      isPremium: boolean,
      rating: number,
      createdAt: timestamp,
      updatedAt: timestamp
    }
  },
  
  ads: {
    [adId]: {
      userId: string,
      title: string,
      description: string,
      category: string,
      subcategory: string,
      price: number,
      currency: string,
      condition: string,
      location: string,
      images: array,
      status: string,
      viewsCount: number,
      isFeatured: boolean,
      createdAt: timestamp,
      updatedAt: timestamp,
      expiresAt: timestamp
    }
  },
  
  messages: {
    [conversationId]: {
      adId: string,
      participants: [userId1, userId2],
      lastMessage: string,
      lastMessageAt: timestamp,
      messages: [
        {
          senderId: string,
          content: string,
          isRead: boolean,
          createdAt: timestamp
        }
      ]
    }
  },
  
  reviews: {
    [reviewId]: {
      reviewerId: string,
      reviewedUserId: string,
      adId: string,
      rating: number,
      comment: string,
      createdAt: timestamp
    }
  },
  
  favorites: {
    [userId]: {
      adIds: array
    }
  }
}
```

---

## 🔗 API ENDPOINTS

### Authentication

```javascript
// POST /api/auth/register
{
  "email": "user@example.com",
  "password": "password123",
  "fullName": "Jean Kamga",
  "phone": "+237600000000"
}

// Response
{
  "success": true,
  "data": {
    "userId": "uuid",
    "token": "jwt_token",
    "user": { ...userObject }
  }
}

// POST /api/auth/login
{
  "email": "user@example.com",
  "password": "password123"
}

// POST /api/auth/google
{
  "idToken": "google_id_token"
}

// POST /api/auth/facebook
{
  "accessToken": "facebook_access_token"
}
```

### Ads (Annonces)

```javascript
// GET /api/ads?page=1&limit=20&category=electronics&location=Douala
// Response
{
  "success": true,
  "data": {
    "ads": [...],
    "pagination": {
      "currentPage": 1,
      "totalPages": 10,
      "totalItems": 200
    }
  }
}

// GET /api/ads/:id
// POST /api/ads
// PUT /api/ads/:id
// DELETE /api/ads/:id
```

### Users

```javascript
// GET /api/users/:id
// PUT /api/users/:id
// GET /api/users/:id/ads
// GET /api/users/:id/reviews
```

### Messages

```javascript
// GET /api/conversations
// GET /api/conversations/:id/messages
// POST /api/conversations/:id/messages
// PATCH /api/messages/:id/read
```

### Favorites

```javascript
// GET /api/favorites
// POST /api/favorites
// DELETE /api/favorites/:adId
```

### Reviews

```javascript
// GET /api/users/:id/reviews
// POST /api/reviews
```

---

## 🔐 AUTHENTIFICATION

### JWT Implementation

```javascript
// utils/jwt.js
const jwt = require('jsonwebtoken');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    throw new Error('Invalid token');
  }
};

module.exports = { generateToken, verifyToken };
```

### Middleware d'authentification

```javascript
// middleware/auth.js
const { verifyToken } = require('../utils/jwt');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Token manquant' 
      });
    }
    
    const decoded = verifyToken(token);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    res.status(401).json({ 
      success: false, 
      message: 'Token invalide' 
    });
  }
};

module.exports = authMiddleware;
```

### Google OAuth

```javascript
// Ajouter dans login.html
<script src="https://accounts.google.com/gsi/client" async defer></script>

<script>
function handleCredentialResponse(response) {
  fetch('/api/auth/google', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ idToken: response.credential })
  })
  .then(res => res.json())
  .then(data => {
    if (data.success) {
      localStorage.setItem('token', data.data.token);
      window.location.href = '/pages/dashboard.html';
    }
  });
}
</script>
```

---

## 🚀 DÉPLOIEMENT

### Frontend (Vercel) - Déjà configuré ✅

```bash
# Le projet est déjà configuré pour Vercel
# Fichier .vercel/project.json existe

# Pour déployer:
npm install -g vercel
vercel --prod
```

### Backend Options

#### Option 1 : Heroku
```bash
heroku create mboa-place-api
git push heroku main
heroku addons:create heroku-postgresql:hobby-dev
```

#### Option 2 : Railway
```bash
railway init
railway up
```

#### Option 3 : DigitalOcean App Platform
- Connexion via GitHub
- Sélection du repo
- Configuration automatique

### Variables d'environnement

```bash
# .env
DATABASE_URL=postgresql://...
JWT_SECRET=your_super_secret_key_here
PORT=5000

# Firebase (si utilisé)
FIREBASE_API_KEY=...
FIREBASE_AUTH_DOMAIN=...
FIREBASE_PROJECT_ID=...

# OAuth
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
FACEBOOK_APP_ID=...
FACEBOOK_APP_SECRET=...

# Cloudinary (pour images)
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

---

## 🧪 TESTS

### Tests Frontend

```javascript
// tests/script.test.js
describe('MBOA PLACE Functions', () => {
  test('validateEmail should validate correct email', () => {
    expect(validateEmail('test@example.com')).toBe(true);
  });
  
  test('validatePhone should validate Cameroon phone', () => {
    expect(validatePhone('+237600000000')).toBe(true);
  });
  
  test('formatPrice should format XAF currency', () => {
    expect(formatPrice(150000)).toBe('150 000 XAF');
  });
});
```

### Tests Backend

```javascript
// tests/ads.test.js
const request = require('supertest');
const app = require('../server');

describe('Ads API', () => {
  test('GET /api/ads should return ads list', async () => {
    const response = await request(app).get('/api/ads');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });
  
  test('POST /api/ads should create new ad', async () => {
    const adData = {
      title: 'iPhone 13 Pro',
      description: 'Excellent état',
      price: 450000,
      category: 'electronics'
    };
    
    const response = await request(app)
      .post('/api/ads')
      .set('Authorization', `Bearer ${token}`)
      .send(adData);
      
    expect(response.status).toBe(201);
  });
});
```

---

## 🔧 MAINTENANCE

### Monitoring recommandé

- **Sentry** : Error tracking
- **Google Analytics** : User analytics
- **LogRocket** : Session replay
- **Pingdom** : Uptime monitoring

### Sauvegardes

```bash
# PostgreSQL backup
pg_dump -U username -d mboa_place > backup_$(date +%Y%m%d).sql

# Restore
psql -U username -d mboa_place < backup_20251103.sql
```

### Performance

- Utiliser CDN pour images (Cloudinary, Imgix)
- Cache avec Redis
- Lazy loading des images
- Compression Gzip

---

## ❓ FAQ

### Comment ajouter une nouvelle page ?

1. Créer le fichier HTML dans `/pages`
2. Inclure `css/styles.css` et `js/script.js`
3. Utiliser le design system existant
4. Ajouter la navigation dans la navbar

### Comment gérer l'upload d'images ?

**Avec Cloudinary** :
```javascript
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Upload
const result = await cloudinary.uploader.upload(file.path);
const imageUrl = result.secure_url;
```

### Comment implémenter les notifications push ?

**Avec Firebase Cloud Messaging** :
```javascript
import { getMessaging, getToken } from "firebase/messaging";

const messaging = getMessaging();
const token = await getToken(messaging, { 
  vapidKey: 'YOUR_VAPID_KEY' 
});
```

### Comment gérer les paiements ?

Recommandations pour le Cameroun :
- **MTN Mobile Money**
- **Orange Money**
- **Stripe** (international)
- **PayPal**

---

## 📞 SUPPORT

**Documentation** : Ce fichier  
**Issues** : GitHub Issues  
**Email** : support@mboaplace.com  

---

## 📝 CHECKLIST AVANT PRODUCTION

- [ ] Backend API développé et testé
- [ ] Base de données configurée et migrée
- [ ] Authentification fonctionnelle (Email + OAuth)
- [ ] Upload d'images configuré
- [ ] Variables d'environnement configurées
- [ ] HTTPS activé (SSL)
- [ ] Sauvegardes automatiques configurées
- [ ] Monitoring activé
- [ ] Tests end-to-end passés
- [ ] Performance optimisée (< 3s temps de chargement)
- [ ] SEO configuré (meta tags, sitemap)
- [ ] Conditions générales rédigées
- [ ] Politique de confidentialité rédigée
- [ ] Email de support configuré

---

**Dernière mise à jour** : 3 Novembre 2025  
**Version** : 1.0  
**Auteur** : MBOA PLACE Development Team
