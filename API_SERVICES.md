# API Services Documentation

Cette documentation décrit tous les services disponibles pour interagir avec Supabase.

## 📦 Architecture

Tous les services sont dans `/src/lib/` et utilisent le client Supabase centralisé dans `/src/config/supabase.js`.

## 🚀 Import des Services

```javascript
// Import tous les services
import {
  adsService,
  categoriesService,
  favoritesService,
  reviewsService,
  profilesService,
  messagingService
} from '../src/lib/index.js';

// Ou import individuel
import { adsService } from '../src/lib/ads.js';
```

## 📋 Services Disponibles

### 1. AdsService - Gestion des Annonces

#### Obtenir toutes les annonces
```javascript
const { ads, total, totalPages } = await adsService.getAds({
  page: 1,
  limit: 12,
  categoryId: 'uuid-category',  // optionnel
  search: 'iPhone',              // optionnel
  location: 'Douala'             // optionnel
});
```

#### Obtenir une annonce par ID
```javascript
const { ad } = await adsService.getAdById('uuid-ad');
```

#### Obtenir les annonces d'un utilisateur
```javascript
const { ads } = await adsService.getUserAds('uuid-user');
```

#### Créer une annonce
```javascript
const { ad } = await adsService.createAd({
  title: 'iPhone 12 Pro',
  description: 'Excellent état...',
  price: 450000,
  currency: 'XAF',
  categoryId: 'uuid-category',
  condition: 'excellent',
  location: 'Douala',
  latitude: 4.0511,
  longitude: 9.7679,
  images: ['url1', 'url2'],
  contactPhone: '+237...',
  contactWhatsapp: '+237...'
});
```

#### Modifier une annonce
```javascript
const { ad } = await adsService.updateAd('uuid-ad', {
  title: 'Nouveau titre',
  price: 400000
});
```

#### Supprimer une annonce
```javascript
await adsService.deleteAd('uuid-ad');
```

#### Marquer comme vendu
```javascript
await adsService.markAsSold('uuid-ad');
```

#### Annonces en vedette
```javascript
const { ads } = await adsService.getFeaturedAds(6);
```

#### Annonces récentes
```javascript
const { ads } = await adsService.getRecentAds(8);
```

---

### 2. CategoriesService - Gestion des Catégories

#### Obtenir toutes les catégories
```javascript
const { categories } = await categoriesService.getCategories();
```

#### Obtenir une catégorie par ID
```javascript
const { category } = await categoriesService.getCategoryById('uuid');
```

#### Obtenir une catégorie par slug
```javascript
const { category } = await categoriesService.getCategoryBySlug('electronique');
```

---

### 3. FavoritesService - Gestion des Favoris

#### Obtenir les favoris de l'utilisateur
```javascript
const { favorites } = await favoritesService.getUserFavorites();
```

#### Ajouter aux favoris
```javascript
await favoritesService.addFavorite('uuid-ad');
```

#### Retirer des favoris
```javascript
await favoritesService.removeFavorite('uuid-ad');
```

#### Vérifier si favori
```javascript
const { isFavorited } = await favoritesService.isFavorited('uuid-ad');
```

#### Toggle favori
```javascript
await favoritesService.toggleFavorite('uuid-ad');
```

---

### 4. ReviewsService - Gestion des Avis

#### Obtenir les avis d'un utilisateur
```javascript
const { reviews } = await reviewsService.getUserReviews('uuid-user');
```

#### Avis écrits par un utilisateur
```javascript
const { reviews } = await reviewsService.getReviewsByUser('uuid-user');
```

#### Créer un avis
```javascript
const { review } = await reviewsService.createReview({
  reviewedId: 'uuid-user-reviewed',
  adId: 'uuid-ad',
  rating: 5,
  comment: 'Excellent vendeur !'
});
```

#### Modifier un avis
```javascript
await reviewsService.updateReview('uuid-review', {
  rating: 4,
  comment: 'Bon vendeur'
});
```

#### Supprimer un avis
```javascript
await reviewsService.deleteReview('uuid-review');
```

#### Vérifier si peut évaluer
```javascript
const { canReview } = await reviewsService.canReview('uuid-user', 'uuid-ad');
```

---

### 5. ProfilesService - Gestion des Profils

#### Obtenir le profil actuel
```javascript
const { profile } = await profilesService.getCurrentProfile();
```

#### Obtenir un profil par ID
```javascript
const { profile } = await profilesService.getProfileById('uuid-user');
```

#### Mettre à jour le profil
```javascript
await profilesService.updateProfile({
  full_name: 'Jean Dupont',
  phone: '+237...',
  address: 'Douala, Cameroun',
  bio: 'Vendeur professionnel'
});
```

#### Upload avatar
```javascript
const { url } = await profilesService.uploadAvatar(fileObject);
```

#### Statistiques utilisateur
```javascript
const { stats } = await profilesService.getUserStats('uuid-user');
// stats = { adsCount, reviewsCount, rating }
```

---

### 6. MessagingService - Messagerie Temps Réel

#### Créer/Obtenir conversation
```javascript
const conversation = await messagingService.getOrCreateConversation(
  'uuid-ad',
  'uuid-seller'
);
```

#### Obtenir toutes les conversations
```javascript
const conversations = await messagingService.getUserConversations();
```

#### Obtenir les messages d'une conversation
```javascript
const messages = await messagingService.getConversationMessages('uuid-conversation');
```

#### Envoyer un message
```javascript
await messagingService.sendMessage('uuid-conversation', 'Bonjour!');
```

#### Marquer comme lu
```javascript
await messagingService.markConversationAsRead('uuid-conversation');
```

#### Compteur de messages non lus
```javascript
const count = await messagingService.getUnreadCount();
```

#### S'abonner aux messages (temps réel)
```javascript
const unsubscribe = messagingService.subscribeToConversation(
  'uuid-conversation',
  (message) => {
    console.log('Nouveau message:', message);
  }
);

// Pour se désabonner
unsubscribe();
```

---

## 🔐 Authentification

L'authentification est gérée dans `/src/lib/auth.js`.

### Utilisation dans les pages HTML

```html
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script type="module" src="/src/lib/auth.js"></script>

<script>
// Les fonctions sont disponibles via window.auth
window.auth.getCurrentUser().then(({ user }) => {
  if (user) {
    console.log('Utilisateur connecté:', user);
  }
});
</script>
```

---

## 🎯 Exemples d'Utilisation Complète

### Afficher les annonces sur la page d'accueil

```javascript
import { adsService, categoriesService } from './src/lib/index.js';

async function loadHomePage() {
  // Charger les annonces récentes
  const { ads } = await adsService.getRecentAds(8);
  
  // Charger les catégories
  const { categories } = await categoriesService.getCategories();
  
  // Afficher dans le DOM
  displayAds(ads);
  displayCategories(categories);
}
```

### Page de détail d'annonce

```javascript
import { adsService, favoritesService } from './src/lib/index.js';

async function loadAdDetail(adId) {
  // Charger l'annonce
  const { ad } = await adsService.getAdById(adId);
  
  // Vérifier si favori
  const { isFavorited } = await favoritesService.isFavorited(adId);
  
  // Afficher
  displayAd(ad, isFavorited);
}

// Toggle favori
async function toggleFavorite(adId) {
  const result = await favoritesService.toggleFavorite(adId);
  if (result.success) {
    // Mettre à jour l'UI
    updateFavoriteButton();
  }
}
```

### Dashboard utilisateur

```javascript
import { profilesService, adsService } from './src/lib/index.js';

async function loadDashboard() {
  // Charger le profil
  const { profile } = await profilesService.getCurrentProfile();
  
  // Charger les annonces de l'utilisateur
  const { ads } = await adsService.getUserAds(profile.id);
  
  // Charger les stats
  const { stats } = await profilesService.getUserStats(profile.id);
  
  displayDashboard(profile, ads, stats);
}
```

---

## ⚠️ Gestion des Erreurs

Tous les services retournent un objet avec `success`:

```javascript
const result = await adsService.getAds();

if (result.success) {
  const { ads } = result;
  // Traiter les annonces
} else {
  console.error('Erreur:', result.error);
  // Afficher un message d'erreur
}
```

---

## 🔄 Données Temps Réel

Pour écouter les changements en temps réel :

```javascript
// Messages
messagingService.subscribeToConversation(conversationId, (message) => {
  console.log('Nouveau message:', message);
});

// Pour d'autres tables, utiliser directement Supabase
import { getSupabase } from './src/config/supabase.js';

const supabase = getSupabase();

supabase
  .channel('ads-changes')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'ads'
  }, (payload) => {
    console.log('Changement:', payload);
  })
  .subscribe();
```

---

## 📝 Notes Importantes

1. **Tous les services s'initialisent automatiquement** au chargement de la page
2. **L'authentification est requise** pour la plupart des opérations
3. **Les erreurs sont loggées** dans la console automatiquement
4. **Le cache est utilisé** pour les catégories pour améliorer les performances
5. **Row Level Security (RLS)** est activé sur toutes les tables

---

## 🐛 Debugging

Pour activer les logs détaillés :

```javascript
// Dans la console du navigateur
localStorage.setItem('supabase.debug', 'true');
```

Pour voir l'état de l'authentification :

```javascript
import { getSupabase } from './src/config/supabase.js';

getSupabase().auth.onAuthStateChange((event, session) => {
  console.log('Auth event:', event, session);
});
```
