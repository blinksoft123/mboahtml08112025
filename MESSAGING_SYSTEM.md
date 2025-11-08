# Système de Messagerie en Temps Réel

Ce document décrit l'implémentation du système de messagerie en temps réel pour MBOA PLACE.

## Vue d'ensemble

Le système de messagerie permet aux acheteurs et vendeurs de communiquer en temps réel à propos des annonces. Il utilise Supabase Realtime pour la synchronisation instantanée des messages.

## Architecture

### Base de données

Les tables suivantes sont utilisées :

- **conversations** : Représente une conversation entre un acheteur et un vendeur pour une annonce
- **messages** : Contient tous les messages d'une conversation

### Migration Supabase

**Fichier** : `supabase/migrations/20251104000000_enable_realtime_messaging.sql`

La migration active les fonctionnalités suivantes :
- Publication Realtime sur les tables `conversations` et `messages`
- Fonction `get_unread_messages_count()` pour compter les messages non lus
- Fonction `mark_conversation_messages_read()` pour marquer les messages comme lus
- Fonction `get_user_conversations()` pour récupérer toutes les conversations d'un utilisateur avec métadonnées

### Appliquer la migration

```bash
npm run supabase:push
```

Ou en local :
```bash
npm run supabase:reset
```

## Composants

### 1. Service de messagerie (`src/lib/messaging.js`)

Service principal qui gère toutes les opérations de messagerie :

**Fonctionnalités** :
- Création/récupération de conversations
- Envoi de messages
- Réception de messages en temps réel
- Marquage des messages comme lus
- Compteur de messages non lus
- Gestion des abonnements Realtime

**Utilisation** :

```javascript
import { messagingService } from '../lib/messaging.js';

// Initialiser le service
messagingService.init();

// Créer ou récupérer une conversation
const conversation = await messagingService.getOrCreateConversation(adId, sellerId);

// Envoyer un message
await messagingService.sendMessage(conversationId, "Bonjour!");

// S'abonner aux nouveaux messages
const unsubscribe = messagingService.subscribeToConversation(
  conversationId,
  (message) => console.log('Nouveau message:', message)
);

// Se désabonner
unsubscribe();
```

### 2. Composant de chat (`src/components/chat.js`)

Gère l'interface utilisateur de chat sur la page messages.html :

**Fonctionnalités** :
- Affichage de la liste des conversations
- Recherche dans les conversations
- Affichage des messages en temps réel
- Envoi de messages
- Marquage automatique comme lu
- Notifications sonores (optionnel)

### 3. Badge de messages non lus (`src/components/unread-messages-badge.js`)

Affiche le nombre de messages non lus dans la navigation :

**Fonctionnalités** :
- Mise à jour automatique du compteur
- Affichage dans la navigation
- Actualisation toutes les 30 secondes
- Écoute des événements temps réel

**Intégration** :

Ajoutez ce script à vos pages HTML (sauf messages.html) :

```html
<script type="module" src="../src/components/unread-messages-badge.js"></script>
```

### 4. Interface utilisateur (`pages/messages.html`)

Page dédiée à la messagerie avec :
- Liste des conversations à gauche
- Zone de chat à droite
- Recherche de conversations
- Affichage des avatars
- Horodatage des messages
- Responsive design

### 5. Styles CSS (`assets/css/messaging.css`)

Styles pour l'interface de messagerie :
- Design moderne et épuré
- Layout en deux colonnes
- Bulles de messages (style chat)
- Badges de notifications
- Responsive (mobile-first)

## Intégration

### 1. Ajouter le lien dans la navigation

Modifiez vos pages HTML pour inclure le lien vers la messagerie :

```html
<nav class="navbar">
  <div class="nav-links">
    <a href="./messages.html">Messages</a>
    <!-- autres liens -->
  </div>
</nav>
```

### 2. Ajouter le badge de messages non lus

Dans toutes les pages (sauf messages.html), ajoutez :

```html
<!-- Avant la fermeture du body -->
<script type="module" src="../src/components/unread-messages-badge.js"></script>
```

### 3. Créer un bouton "Contacter le vendeur"

Sur les pages d'annonces, ajoutez :

```html
<button id="contactSellerBtn" data-ad-id="xxx" data-seller-id="yyy">
  <i class="fas fa-envelope"></i> Contacter le vendeur
</button>

<script type="module">
import { messagingService } from '../src/lib/messaging.js';

document.getElementById('contactSellerBtn').addEventListener('click', async (e) => {
  const adId = e.currentTarget.dataset.adId;
  const sellerId = e.currentTarget.dataset.sellerId;
  
  try {
    const conversation = await messagingService.getOrCreateConversation(adId, sellerId);
    window.location.href = `./messages.html?conversation=${conversation.id}`;
  } catch (error) {
    console.error('Erreur:', error);
    alert('Vous devez être connecté pour envoyer un message');
  }
});
</script>
```

## Fonctionnalités temps réel

### Abonnements Realtime

Le système utilise Supabase Realtime pour :

1. **Nouveaux messages** : Les utilisateurs reçoivent instantanément les nouveaux messages
2. **Mise à jour des conversations** : La liste des conversations se met à jour automatiquement
3. **Compteur de messages non lus** : Se met à jour en temps réel

### Gestion de la connexion

Le service gère automatiquement :
- Les reconnexions en cas de perte de connexion
- Le nettoyage des abonnements
- La prévention des doublons de messages

## Sécurité

### Row Level Security (RLS)

Les politiques RLS existantes protègent les données :
- Les utilisateurs ne peuvent voir que leurs propres conversations
- Les messages ne peuvent être envoyés que dans les conversations où l'utilisateur est participant
- Les messages ne peuvent être lus que par les participants de la conversation

### Validation

- Les messages sont limités à 1000 caractères
- Les messages vides sont rejetés
- L'authentification est requise pour toutes les opérations

## Performance

### Optimisations

1. **Pagination** : Les messages sont limités aux 50 derniers par défaut
2. **Indexes** : Créés sur les colonnes fréquemment requêtées
3. **Fonctions SQL** : Utilisées pour des requêtes complexes côté serveur
4. **Mise en cache** : Les conversations sont mises en cache localement

### Polling

Le badge de messages non lus actualise toutes les 30 secondes en plus des mises à jour temps réel pour garantir la cohérence.

## Responsive Design

L'interface s'adapte automatiquement aux différentes tailles d'écran :

- **Desktop** : Layout deux colonnes
- **Tablette** : Layout adaptatif
- **Mobile** : Vue unique avec navigation entre liste et chat

## Accessibilité

- Attributs ARIA appropriés
- Navigation au clavier
- Contraste suffisant
- Focus visible

## Tests

### Tests manuels recommandés

1. Envoyer un message entre deux utilisateurs
2. Vérifier la réception en temps réel
3. Tester le compteur de messages non lus
4. Tester sur mobile
5. Tester la reconnexion après perte de connexion

### Commandes utiles

```bash
# Voir les logs Supabase
npm run supabase:status

# Réinitialiser la base de données
npm run supabase:reset
```

## Dépannage

### Les messages ne s'affichent pas en temps réel

1. Vérifier que la migration Realtime est appliquée
2. Vérifier la connexion Supabase dans la console
3. Vérifier les erreurs dans la console du navigateur

### Le compteur de messages non lus ne se met pas à jour

1. Vérifier que le script `unread-messages-badge.js` est chargé
2. Vérifier que l'utilisateur est authentifié
3. Vérifier les permissions RLS

### Erreurs de connexion

1. Vérifier les variables d'environnement `.env`
2. Vérifier que Supabase est démarré (local)
3. Vérifier la connectivité réseau

## Évolutions futures

Fonctionnalités potentielles :
- Notifications push
- Messages vocaux
- Partage de fichiers/images
- Indicateurs "en train d'écrire..."
- Réactions aux messages
- Recherche dans les messages
- Archivage de conversations
- Messages temporaires

## Support

Pour toute question ou problème, consultez :
- Documentation Supabase Realtime : https://supabase.com/docs/guides/realtime
- Supabase Discord : https://discord.supabase.com
