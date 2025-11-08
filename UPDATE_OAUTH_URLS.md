# ⚠️ Mise à jour des URLs de redirection OAuth

Les chemins de redirection ont été corrigés pour inclure `/pages/`. Vous devez mettre à jour les URLs dans Supabase et Google Cloud Console.

## 1. Mettre à jour dans Supabase

### A. Site URL
1. Allez sur : https://supabase.com/dashboard/project/hmkcidlhlmdwalgjtwcd/auth/url-configuration
2. **Site URL** : 
   ```
   http://localhost:5500/pages
   ```
   OU si vous utilisez un serveur local :
   ```
   http://127.0.0.1:5500/pages
   ```

### B. Redirect URLs
Dans la section **Redirect URLs**, ajoutez :
```
http://localhost:5500/pages/dashboard.html
http://127.0.0.1:5500/pages/dashboard.html
http://localhost:5500/pages/**
http://127.0.0.1:5500/pages/**
```

## 2. Mettre à jour Google Cloud Console

### Authorized JavaScript origins
1. Allez sur : https://console.cloud.google.com/apis/credentials
2. Cliquez sur votre OAuth 2.0 Client ID
3. Dans **Authorized JavaScript origins**, ajoutez :
   ```
   http://localhost:5500
   http://127.0.0.1:5500
   ```

### Authorized redirect URIs
Dans **Authorized redirect URIs**, vérifiez que vous avez :
```
https://hmkcidlhlmdwalgjtwcd.supabase.co/auth/v1/callback
```

## 3. Test de la redirection

Après avoir fait ces modifications :

1. **Test login email/password** :
   ```
   Allez sur: http://localhost:5500/pages/login.html
   → Connectez-vous
   → Devrait rediriger vers: http://localhost:5500/pages/dashboard.html
   ```

2. **Test Google OAuth** :
   ```
   Allez sur: http://localhost:5500/pages/login.html
   → Cliquez sur "Continuer avec Google"
   → Authentification Google
   → Devrait rediriger vers: http://localhost:5500/pages/dashboard.html
   ```

## 4. Pour la production

Quand vous déployez en production, remplacez :
- `http://localhost:5500` par votre domaine réel (ex: `https://mboaplace.com`)
- `/pages/dashboard.html` par le chemin réel sur votre serveur

### Exemple pour production :
```
Site URL: https://mboaplace.com
Redirect URLs: 
  - https://mboaplace.com/dashboard.html
  - https://mboaplace.com/**
```

## 5. Vérification rapide

Pour vérifier que tout fonctionne :

```javascript
// Ouvrez la console dans pages/login.html et tapez :
console.log(window.location.origin); 
// Devrait afficher : http://localhost:5500 ou http://127.0.0.1:5500
```

## ⚡ Troubleshooting

**Problème** : "redirect_uri_mismatch" lors du login Google
- **Solution** : Vérifiez que les URLs dans Google Cloud Console correspondent exactement à celles utilisées

**Problème** : Redirection vers une page 404 après login
- **Solution** : Vérifiez que `/pages/dashboard.html` existe et que le chemin est correct

**Problème** : "Invalid redirect URL" de Supabase
- **Solution** : Ajoutez l'URL complète dans Supabase Dashboard → Auth → URL Configuration

## 📝 Note importante

Si vous utilisez un serveur local différent (comme Python `http.server`, Node.js `http-server`, ou Live Server), assurez-vous que :
1. Le serveur démarre à la racine du projet `mboahtml/`
2. Les URLs dans Supabase correspondent au port utilisé
3. Les fichiers sont accessibles via `/pages/nom-fichier.html`
