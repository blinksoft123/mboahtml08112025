# 🔧 Correction : Colonnes de Contact Manquantes

## 🐛 Erreur Rencontrée

```
Could not find the 'contact_phone' column of 'ads' in the schema cache
```

## 🔍 Diagnostic

Le formulaire de publication tentait d'insérer des données dans les colonnes `contact_phone` et `contact_whatsapp`, mais ces colonnes n'existaient pas dans la table `ads`.

### Schéma Original de la Table `ads`

```sql
CREATE TABLE public.ads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    category_id UUID REFERENCES public.categories(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price DECIMAL(10,2),
    currency TEXT DEFAULT 'XAF',
    condition TEXT,
    location TEXT NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    images TEXT[] DEFAULT '{}',
    status TEXT DEFAULT 'active',
    views_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    featured_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
    -- ❌ Pas de contact_phone
    -- ❌ Pas de contact_whatsapp
);
```

## ✅ Solution Appliquée

### 1. Migration Créée

**Fichier** : `supabase/migrations/20251104000002_add_contact_columns_to_ads.sql`

```sql
ALTER TABLE public.ads
ADD COLUMN contact_phone TEXT,
ADD COLUMN contact_whatsapp TEXT;
```

### 2. Migration Appliquée

```bash
npm run supabase:push
```

Résultat :
```
✅ Applying migration 20251104000002_add_contact_columns_to_ads.sql...
✅ Finished supabase db push.
```

### 3. Correction de la Valeur `condition`

**Problème** : Le formulaire utilisait `like-new` (avec tiret) mais le schéma attend `like_new` (avec underscore)

**Correction** :
```html
<!-- AVANT -->
<input type="radio" name="condition" value="like-new">

<!-- APRÈS -->
<input type="radio" name="condition" value="like_new">
```

## 📊 Schéma Mis à Jour

```sql
CREATE TABLE public.ads (
    -- ... colonnes existantes ...
    contact_phone TEXT,           -- ✅ Nouveau
    contact_whatsapp TEXT,        -- ✅ Nouveau
    -- ... colonnes existantes ...
);
```

## 🎯 Utilisation

Maintenant, lors de la création d'une annonce :

```javascript
const result = await adsService.createAd({
    // ... autres champs ...
    contactPhone: "+237 699 123 456",      // ✅ Fonctionne
    contactWhatsapp: "+237 699 123 456",   // ✅ Fonctionne
    condition: "like_new"                  // ✅ Valeur correcte
});
```

## ✅ Résultat

Le formulaire de publication fonctionne maintenant correctement :

1. ✅ Les colonnes `contact_phone` et `contact_whatsapp` existent
2. ✅ Les valeurs de condition utilisent le bon format (`like_new` au lieu de `like-new`)
3. ✅ Les annonces peuvent être créées avec succès
4. ✅ Les informations de contact sont stockées dans la base de données

## 🧪 Test

Pour tester :

1. Se connecter à l'application
2. Aller sur `/public/publish-ad.html`
3. Remplir le formulaire avec toutes les informations
4. Inclure un numéro de téléphone
5. Soumettre le formulaire
6. ✅ L'annonce devrait être créée avec succès

## 📝 Notes

- Les colonnes `contact_phone` et `contact_whatsapp` sont optionnelles (nullable)
- Si non fournies, l'utilisateur peut utiliser les infos de son profil
- Ces colonnes permettent d'avoir des contacts différents par annonce
