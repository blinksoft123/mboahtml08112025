# Guide de Déploiement Supabase - MBOA PLACE

Ce guide vous explique comment déployer la base de données sur Supabase.

## Prérequis

- Un compte Supabase (gratuit sur https://supabase.com)
- Node.js installé

## Étape 1 : Créer un projet Supabase

1. Allez sur https://supabase.com et connectez-vous
2. Cliquez sur "New Project"
3. Remplissez les informations :
   - **Name** : `mboa-place`
   - **Database Password** : Choisissez un mot de passe fort (notez-le)
   - **Region** : Choisissez la région la plus proche (ex: `eu-central-1` pour l'Europe)
4. Cliquez sur "Create new project" et attendez ~2 minutes

## Étape 2 : Lier le projet local à Supabase

```powershell
# Se connecter à Supabase
npx supabase login

# Lier le projet local au projet Supabase
npx supabase link --project-ref YOUR_PROJECT_REF
```

**Où trouver votre PROJECT_REF ?**
- Allez dans votre projet Supabase
- Settings → General → Reference ID

## Étape 3 : Pousser les migrations

```powershell
# Pousser les migrations vers Supabase
npx supabase db push
```

Cette commande va créer toutes les tables, indexes, triggers et politiques RLS.

## Étape 4 : Configurer l'authentification

### A. Email/Password (déjà activé par défaut)

Dans Supabase Dashboard :
1. **Authentication** → **Providers** → **Email**
2. Vérifiez que "Enable Email provider" est coché
3. Configurez l'URL de confirmation :
   - Site URL : `http://localhost:5500` (local) ou votre domaine (prod)
   - Redirect URLs : `http://localhost:5500/dashboard.html`

### B. Google OAuth

1. **Créer un projet Google Cloud** :
   - Allez sur https://console.cloud.google.com
   - Créez un nouveau projet "MBOA PLACE"
   
2. **Activer Google+ API** :
   - Dans le menu, allez à "APIs & Services" → "Library"
   - Cherchez "Google+ API" et activez-la

3. **Créer des identifiants OAuth 2.0** :
   - "APIs & Services" → "Credentials" → "Create Credentials" → "OAuth client ID"
   - Type : Web application
   - Name : `MBOA PLACE`
   - Authorized JavaScript origins : `https://YOUR_PROJECT_REF.supabase.co`
   - Authorized redirect URIs : `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`
   - Copiez le **Client ID** et **Client Secret**

4. **Configurer dans Supabase** :
   - Supabase Dashboard → **Authentication** → **Providers** → **Google**
   - Activez Google
   - Collez Client ID et Client Secret
   - Sauvegardez

### C. Facebook OAuth

1. **Créer une application Facebook** :
   - Allez sur https://developers.facebook.com
   - "My Apps" → "Create App" → "Consumer"
   - App Name : `MBOA PLACE`

2. **Ajouter Facebook Login** :
   - Dans le dashboard, ajoutez le produit "Facebook Login"
   - Settings → Basic
   - Copiez l'**App ID** et **App Secret**

3. **Configurer les URLs** :
   - Facebook Login → Settings
   - Valid OAuth Redirect URIs : `https://YOUR_PROJECT_REF.supabase.co/auth/v1/callback`

4. **Configurer dans Supabase** :
   - Supabase Dashboard → **Authentication** → **Providers** → **Facebook**
   - Activez Facebook
   - Collez App ID et App Secret
   - Sauvegardez

## Étape 5 : Récupérer les clés d'API

Dans Supabase Dashboard :
1. **Settings** → **API**
2. Notez ces valeurs :
   - **Project URL** : `https://YOUR_PROJECT_REF.supabase.co`
   - **anon public** : Clé publique pour le frontend
   - **service_role** : Clé secrète (NE JAMAIS exposer côté client)

## Étape 6 : Créer le fichier de configuration

Créez `.env` à la racine du projet :

```env
# Supabase
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here

# OAuth URLs (pour le frontend)
VITE_SITE_URL=http://localhost:5500
```

**⚠️ IMPORTANT** : Ajoutez `.env` à votre `.gitignore` pour ne pas pousser vos secrets !

## Étape 7 : Tester la base de données

```powershell
# Vérifier que les tables sont créées
npx supabase db dump --schema public
```

Vous devriez voir les 7 tables :
- ✅ profiles
- ✅ categories (avec 12 catégories pré-insérées)
- ✅ ads
- ✅ conversations
- ✅ messages
- ✅ favorites
- ✅ reviews

## Étape 8 : Tester l'authentification

Allez dans Supabase Dashboard → **Authentication** → **Users**

Vous pouvez créer un utilisateur test manuellement ou via votre application.

## Structure de la base de données

### Tables principales

1. **profiles** : Profils utilisateurs (étendu de auth.users)
2. **categories** : 12 catégories d'annonces
3. **ads** : Annonces publiées
4. **conversations** : Conversations entre acheteurs et vendeurs
5. **messages** : Messages dans les conversations
6. **favorites** : Favoris des utilisateurs
7. **reviews** : Avis et notes des utilisateurs

### Fonctionnalités automatiques

✅ **Row Level Security (RLS)** : Sécurité au niveau des lignes activée
✅ **Triggers** : Auto-création de profil, mise à jour des timestamps, ratings
✅ **Indexes** : Optimisation des requêtes
✅ **Politiques** : Contrôle d'accès granulaire

## Commandes utiles

```powershell
# Voir l'état des migrations
npx supabase migration list

# Créer une nouvelle migration
npx supabase migration new nom_migration

# Réinitialiser la base de données locale
npx supabase db reset

# Vérifier les différences entre local et distant
npx supabase db diff

# Générer les types TypeScript
npx supabase gen types typescript --local > types/supabase.ts
```

## Prochaines étapes

1. ✅ Installer Supabase JS dans le frontend
2. ✅ Implémenter l'authentification (login.html, register.html)
3. ✅ Connecter les pages au backend Supabase
4. ✅ Déployer sur Vercel/Netlify

## Support

- Documentation Supabase : https://supabase.com/docs
- Discord Supabase : https://discord.supabase.com

## Checklist de déploiement

- [ ] Projet Supabase créé
- [ ] Migrations poussées (`npx supabase db push`)
- [ ] Email auth configuré
- [ ] Google OAuth configuré (optionnel)
- [ ] Facebook OAuth configuré (optionnel)
- [ ] Variables d'environnement ajoutées
- [ ] Utilisateur test créé
- [ ] Annonce test créée
- [ ] Frontend connecté à Supabase
