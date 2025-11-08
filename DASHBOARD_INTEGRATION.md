# Guide d'intégration Dashboard Authentication

Ce guide explique comment protéger les pages du dashboard et afficher les informations utilisateur.

## 📦 Fichiers créés

- `pages/js/dashboard-auth.js` - Script de protection et affichage du profil utilisateur

## 🔒 Protéger une page dashboard

Pour protéger n'importe quelle page du dashboard, ajoutez ces lignes **avant la balise `</body>`** :

```html
<!-- Supabase JS -->
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>

<!-- Dashboard Authentication -->
<script src="js/dashboard-auth.js"></script>
```

Le script vérifiera automatiquement si l'utilisateur est connecté. Si non, il sera redirigé vers `login.html`.

## 📝 Exemple d'intégration

### Pour dashboard.html, mes-annonces.html, mes-favoris.html, etc.

```html
<!DOCTYPE html>
<html lang="fr">
<head>
    <!-- Votre head existant -->
</head>
<body>
    <!-- Votre contenu existant -->
    
    <!-- Ajoutez ces lignes avant </body> -->
    <script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
    <script src="js/dashboard-auth.js"></script>
</body>
</html>
```

## 👤 Afficher les informations utilisateur

Le script `dashboard-auth.js` recherche automatiquement des attributs `data-*` dans votre HTML pour mettre à jour les informations utilisateur.

### Attributs disponibles

| Attribut | Description | Exemple |
|----------|-------------|---------|
| `data-user-name` | Affiche le nom complet | `<span data-user-name></span>` |
| `data-user-email` | Affiche l'email | `<span data-user-email></span>` |
| `data-user-avatar` | Affiche l'avatar (img) | `<img data-user-avatar />` |
| `data-user-rating` | Affiche la note | `<span data-user-rating></span>` |
| `data-user-reviews` | Affiche le nombre d'avis | `<span data-user-reviews></span>` |
| `data-verified-badge` | Badge vérifié (caché par défaut) | `<span data-verified-badge class="hidden"></span>` |
| `data-premium-badge` | Badge premium (caché par défaut) | `<span data-premium-badge class="hidden"></span>` |
| `data-auth="logout"` | Bouton de déconnexion | `<button data-auth="logout"></button>` |

### Exemple : Sidebar avec profil utilisateur

```html
<div class="flex items-center gap-3 mb-6">
    <img data-user-avatar 
         class="w-12 h-12 rounded-full object-cover" 
         alt="Avatar">
    <div>
        <h3 class="font-semibold" data-user-name>Chargement...</h3>
        <p class="text-sm text-gray-500" data-user-email>email@example.com</p>
    </div>
</div>
```

### Exemple : Badge vérifié

```html
<div class="flex items-center gap-2">
    <span data-user-name>Nom Utilisateur</span>
    <span data-verified-badge 
          class="hidden bg-blue-500 text-white text-xs px-2 py-1 rounded">
        ✓ Vérifié
    </span>
    <span data-premium-badge 
          class="hidden bg-yellow-500 text-white text-xs px-2 py-1 rounded">
        ⭐ Premium
    </span>
</div>
```

### Exemple : Bouton de déconnexion

```html
<button data-auth="logout" 
        class="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg">
    <span class="material-symbols-outlined">logout</span>
    <span>Déconnexion</span>
</button>
```

## 🎨 Exemple complet : Dashboard Sidebar

```html
<aside class="w-64 bg-white shadow-lg h-screen p-6">
    <!-- User Profile -->
    <div class="border-b pb-4 mb-4">
        <div class="flex items-center gap-3">
            <img data-user-avatar 
                 class="w-16 h-16 rounded-full object-cover border-2 border-primary" 
                 alt="Avatar">
            <div>
                <h3 class="font-bold text-lg flex items-center gap-2">
                    <span data-user-name>Chargement...</span>
                    <span data-verified-badge 
                          class="hidden text-blue-500 text-sm">✓</span>
                </h3>
                <p class="text-sm text-gray-500" data-user-email></p>
                <div class="flex items-center gap-1 mt-1">
                    <span class="text-yellow-500">⭐</span>
                    <span class="text-sm font-semibold" data-user-rating>0.00</span>
                    <span class="text-sm text-gray-500">
                        (<span data-user-reviews>0</span> avis)
                    </span>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Navigation -->
    <nav class="space-y-2">
        <a href="dashboard.html" class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100">
            <span class="material-symbols-outlined">dashboard</span>
            <span>Tableau de bord</span>
        </a>
        <a href="mes-annonces.html" class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-100">
            <span class="material-symbols-outlined">sell</span>
            <span>Mes annonces</span>
        </a>
        <!-- Plus de liens... -->
    </nav>
    
    <!-- Logout Button -->
    <button data-auth="logout" 
            class="w-full mt-8 flex items-center justify-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg border border-red-200">
        <span class="material-symbols-outlined">logout</span>
        <span>Déconnexion</span>
    </button>
</aside>
```

## 📱 Pages à protéger

Ajoutez le script à toutes ces pages :

- ✅ `dashboard.html`
- ✅ `mes-annonces.html`
- ✅ `mes-favoris.html`
- ✅ `mes-avis.html`
- ✅ `messaging.html`
- ✅ `profile.html`
- ✅ `parametres.html`
- ✅ `publish-ad.html`

## 🔧 Fonctions JavaScript disponibles

Si vous avez besoin d'utiliser les données utilisateur dans votre propre code JavaScript :

```javascript
// Accéder aux données utilisateur
const user = window.dashboardAuth.currentUser;
const profile = window.dashboardAuth.currentProfile;

// Formater une date
const formattedDate = window.dashboardAuth.formatDate('2024-01-01');
// Résultat: "1 janvier 2024"

// Formater un prix
const formattedPrice = window.dashboardAuth.formatPrice(50000, 'XAF');
// Résultat: "50 000 XAF"

// Déconnecter manuellement
await window.dashboardAuth.logout();

// Accéder à Supabase directement
const { data, error } = await window.dashboardAuth.supabase
  .from('ads')
  .select('*')
  .eq('user_id', user.id);
```

## 🚀 Étapes suivantes

1. Ajoutez le script à toutes les pages dashboard
2. Ajoutez les attributs `data-*` où vous voulez afficher les infos utilisateur
3. Testez la protection en essayant d'accéder sans être connecté
4. Testez le bouton de déconnexion

## ⚠️ Important

- Le script redirige automatiquement vers `login.html` si non connecté
- Les avatars utilisent https://ui-avatars.com comme fallback
- Les badges vérifié/premium sont cachés par défaut (classe `hidden`)
- La déconnexion redirige vers `home.html`

## 🐛 Troubleshooting

**Problème** : Redirection en boucle vers login
- **Solution** : Vérifiez que Supabase est bien chargé avant `dashboard-auth.js`

**Problème** : Avatar ne s'affiche pas
- **Solution** : Vérifiez que l'élément a l'attribut `data-user-avatar` et est une balise `<img>`

**Problème** : Nom d'utilisateur ne s'affiche pas
- **Solution** : Vérifiez la console pour les erreurs. Le profil sera créé automatiquement au premier login.
