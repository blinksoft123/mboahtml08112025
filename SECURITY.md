# 🔐 Politique de sécurité

## Versions supportées

| Version | Supportée          |
| ------- | ------------------ |
| 1.0.x   | ✅ Oui             |
| < 1.0   | ❌ Non             |

## Signaler une vulnérabilité

Si vous découvrez une vulnérabilité de sécurité, **NE PAS** créer une issue publique.

### Procédure de signalement

1. **Email** : Envoyez un email à security@mboa-place.com *(à venir)*
2. **Objet** : "[SECURITY] Description brève"
3. **Contenu** :
   - Description détaillée de la vulnérabilité
   - Étapes pour reproduire
   - Impact potentiel
   - Suggestions de correction (optionnel)

### Délais de réponse

- **Accusé de réception** : Sous 48h
- **Évaluation initiale** : Sous 5 jours
- **Résolution** : Selon la criticité (voir ci-dessous)

### Criticité et délais de résolution

| Niveau | Délai | Exemples |
|--------|-------|----------|
| **Critique** | 24h | Injection SQL, XSS, Auth bypass |
| **Élevée** | 7 jours | CSRF, Information leak |
| **Moyenne** | 30 jours | Configuration weakness |
| **Faible** | 90 jours | Mineures, low-impact |

## Meilleures pratiques de sécurité

### Pour les contributeurs

#### 1. Variables d'environnement

```bash
# ❌ NE JAMAIS faire
const API_KEY = 'sk_live_123456789abcdef';

# ✅ TOUJOURS faire
const API_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

#### 2. Validation des inputs

```javascript
// ❌ Dangereux
const updateProfile = (userId, data) => {
  return supabase.from('profiles').update(data).eq('id', userId);
};

// ✅ Sécurisé
const updateProfile = (userId, data) => {
  // Whitelist des champs autorisés
  const allowedFields = ['full_name', 'bio', 'location'];
  const sanitizedData = {};
  
  allowedFields.forEach(field => {
    if (data[field] !== undefined) {
      sanitizedData[field] = sanitizeInput(data[field]);
    }
  });
  
  return supabase.from('profiles').update(sanitizedData).eq('id', userId);
};
```

#### 3. Authentification

```javascript
// ❌ Pas de vérification
const deleteAd = async (adId) => {
  await supabase.from('ads').delete().eq('id', adId);
};

// ✅ Vérification du propriétaire
const deleteAd = async (adId) => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Not authenticated');
  
  // RLS s'assure que seul le propriétaire peut supprimer
  const { error } = await supabase
    .from('ads')
    .delete()
    .eq('id', adId)
    .eq('user_id', user.id);
  
  if (error) throw error;
};
```

#### 4. XSS Prevention

```javascript
// ❌ Dangereux
element.innerHTML = userInput;

// ✅ Sécurisé
element.textContent = userInput;

// Ou avec sanitization
import DOMPurify from 'dompurify';
element.innerHTML = DOMPurify.sanitize(userInput);
```

#### 5. SQL Injection (via Supabase)

```javascript
// ❌ JAMAIS faire de requête SQL brute sans paramètres
const searchAds = (term) => {
  return supabase.rpc('search_ads_raw', { query: term });
};

// ✅ Utiliser les méthodes Supabase (automatiquement sécurisées)
const searchAds = (term) => {
  return supabase
    .from('ads')
    .select('*')
    .ilike('title', `%${term}%`);
};
```

### Pour les déployeurs

#### 1. Variables d'environnement

```bash
# Production .env (JAMAIS commiter)
VITE_SUPABASE_URL=https://xxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJxxx...
NODE_ENV=production
```

#### 2. HTTPS obligatoire

```javascript
// Redirection HTTP → HTTPS
if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
  location.replace(`https:${location.href.substring(location.protocol.length)}`);
}
```

#### 3. Headers de sécurité

```
X-Frame-Options: DENY
X-Content-Type-Options: nosniff
X-XSS-Protection: 1; mode=block
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=(self)
```

Configuration Netlify/Vercel :

```toml
# netlify.toml
[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

```json
// vercel.json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "X-Frame-Options",
          "value": "DENY"
        },
        {
          "key": "X-Content-Type-Options",
          "value": "nosniff"
        }
      ]
    }
  ]
}
```

## Checklist de sécurité

### Avant chaque déploiement

- [ ] Aucun secret en dur dans le code
- [ ] `.env` dans `.gitignore`
- [ ] HTTPS activé en production
- [ ] Headers de sécurité configurés
- [ ] RLS activé sur toutes les tables Supabase
- [ ] Tests de pénétration basiques effectués
- [ ] Dépendances à jour (`npm audit`)
- [ ] Validation des inputs côté client ET serveur
- [ ] Logs sensibles désactivés en production

### Audit régulier (mensuel)

- [ ] `npm audit fix` pour corriger les vulnérabilités
- [ ] Vérifier les accès à la base de données
- [ ] Réviser les policies RLS
- [ ] Analyser les logs d'erreur
- [ ] Tester les endpoints API
- [ ] Vérifier les certificats SSL
- [ ] Mettre à jour les dépendances

## Outils de sécurité recommandés

### Development

```bash
# Audit des dépendances npm
npm audit

# Fix automatique
npm audit fix

# ESLint pour détecter les patterns dangereux
npm run lint
```

### Testing

1. **OWASP ZAP** : Scanner de vulnérabilités web
2. **Burp Suite** : Test de pénétration
3. **Lighthouse** : Audit de sécurité Chrome DevTools

### Monitoring (Production)

1. **Supabase Dashboard** : Logs et métriques
2. **Sentry** : Error tracking
3. **LogRocket** : Session replay
4. **Google Search Console** : Alertes de sécurité

## Incidents de sécurité passés

Aucun incident à ce jour. Ce projet est nouveau.

## Conformité

### RGPD (GDPR)

- ✅ Consentement explicite pour les cookies
- ✅ Droit à l'oubli (suppression de compte)
- ✅ Export des données personnelles
- ✅ Politique de confidentialité claire
- ✅ Données stockées en Europe (Supabase EU region recommandé)

### Cameroun - Lois locales

- Respecter la loi N°2010/012 sur la cybersécurité
- Protection des données personnelles
- Conformité avec l'ANTIC (Agence Nationale des TIC)

## Ressources

### Documentation
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Supabase Security](https://supabase.com/docs/guides/auth)
- [Web Security Basics](https://developer.mozilla.org/en-US/docs/Web/Security)

### Formation
- [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org/)
- [Web Security Academy](https://portswigger.net/web-security)

## Contact

**Security Team** : security@mboa-place.com *(à venir)*

**PGP Key** : *(à venir)*

---

**Dernière mise à jour** : Novembre 2025
