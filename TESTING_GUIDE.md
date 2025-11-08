# 🧪 Guide de Tests End-to-End - MBOA PLACE

**Date**: 8 Novembre 2025  
**Objectif**: Valider tous les flows critiques en production

---

## ✅ Checklist de Tests

### 1. Authentification Complète

#### 1.1 Inscription Email/Password
- [ ] Aller sur `/register.html`
- [ ] Remplir: Email, Mot de passe (8+ chars), Nom complet
- [ ] Soumettre
- [ ] ✅ Redirection vers `/login.html`
- [ ] ✅ Message de succès affiché
- [ ] ✅ Email reçu (check inbox)
- [ ] ✅ Compte créé dans Supabase Auth

**Test Case**:
```
Email: test.user@example.com
Password: TestPass123!
Nom: Test User
Expected: Inscription réussie, email de confirmation
```

#### 1.2 Connexion Email/Password
- [ ] Aller sur `/login.html`
- [ ] Entrer email + password (du compte créé)
- [ ] Soumettre
- [ ] ✅ Redirection vers `/dashboard.html`
- [ ] ✅ Profil utilisateur affiché
- [ ] ✅ Session persistée (refresh page = toujours connecté)

#### 1.3 Google OAuth (si configuré)
- [ ] Aller sur `/login.html`
- [ ] Cliquer "Connexion Google"
- [ ] ✅ Redirection vers Google
- [ ] ✅ Retour à dashboard après autorisation
- [ ] ✅ Profil créé automatiquement

#### 1.4 Déconnexion
- [ ] Être connecté
- [ ] Cliquer bouton déconnexion (dashboard)
- [ ] ✅ Redirection vers `/home.html`
- [ ] ✅ Session supprimée (refresh = login requis)

#### 1.5 Sécurité & RLS
- [ ] Sans auth, accès `/dashboard.html` → ❌ Redirect login
- [ ] Sans auth, accès `/mes-annonces.html` → ❌ Redirect login
- [ ] Utilisateur A ne voit pas données utilisateur B

---

### 2. Gestion d'Annonces + Upload Images

#### 2.1 Publication Annonce (5 images)
- [ ] Aller sur `/publish-ad.html` (connecté)
- [ ] Remplir formulaire:
  - Titre: "Annonce Test"
  - Description: "Description test avec détails"
  - Prix: 50000
  - Catégorie: Électronique
  - Condition: Bon état
  - Location: Yaoundé
- [ ] Upload 5 images (drag & drop)
- [ ] ✅ Vérifier preview images
- [ ] ✅ Compression appliquée
- [ ] Soumettre
- [ ] ✅ Annonce créée
- [ ] ✅ Redirection `/mes-annonces.html`
- [ ] ✅ Annonce visible dans la liste

**Images à tester**:
- JPG (2MB)
- PNG (1.5MB)
- WebP (1MB)
- Test limit 5MB (doit échouer)
- Test format invalide (doit échouer)

#### 2.2 Affichage Détails Annonce
- [ ] Cliquer sur annonce depuis `/home.html` ou `/listings.html`
- [ ] ✅ Redirection `/ad-detail.html?id=...`
- [ ] ✅ Affichage complet:
  - Titre, description, prix
  - Galerie images
  - Infos vendeur
  - Bouton favori
  - Bouton "Contacter"
  - Catégorie et localisation

#### 2.3 Modification Annonce
- [ ] Aller `/mes-annonces.html`
- [ ] Cliquer annonce → détails
- [ ] Cliquer "Modifier"
- [ ] Changer titre/description/prix
- [ ] ✅ Modifications sauvegardées
- [ ] ✅ Données à jour

#### 2.4 Suppression Annonce
- [ ] Aller `/mes-annonces.html`
- [ ] Cliquer "Supprimer" sur annonce
- [ ] ✅ Confirmation popup
- [ ] ✅ Annonce supprimée
- [ ] ✅ N'apparaît plus dans la liste

#### 2.5 Filtrage Annonces
- [ ] Aller `/listings.html`
- [ ] Filtrer par:
  - [ ] Catégorie → résultats filtrés
  - [ ] Prix min/max → résultats valides
  - [ ] Localisation → résultats corrects
  - [ ] État → filtre appliqué
- [ ] Tri:
  - [ ] Plus récentes ✅
  - [ ] Prix croissant ✅
  - [ ] Prix décroissant ✅
- [ ] Pagination:
  - [ ] Boutons prev/next fonctionnent
  - [ ] Numéros de page cliquables
  - [ ] Scroll to top au changement page

#### 2.6 Recherche Globale
- [ ] Aller n'importe quelle page
- [ ] Chercher "électronique"
- [ ] ✅ Autocomplete affiche suggestions
- [ ] ✅ Cliquer suggestion → `/listings.html?search=...`
- [ ] ✅ Résultats filtrés correctement

---

### 3. Messagerie Temps Réel

#### 3.1 Créer Conversation
- [ ] User A: Aller sur profil User B (ou annonce)
- [ ] User A: Cliquer "Contacter"
- [ ] ✅ Modal/form message
- [ ] User A: Envoyer message
- [ ] ✅ Message envoyé
- [ ] User B: Recevoir notification (badge)
- [ ] ✅ Conversation créée

#### 3.2 Messagerie Temps Réel
- [ ] User A: Ouvrir `/messaging.html`
- [ ] ✅ Conversations listées
- [ ] User A: Cliquer conversation
- [ ] ✅ Historique messages visible
- [ ] User B (autre navigateur/onglet):
  - [ ] Ouvrir `/messaging.html`
  - [ ] ✅ Voir nouvelle conversation
  - [ ] Ouvrir conversation
  - [ ] ✅ Voir message de User A en temps réel
- [ ] User B: Répondre
- [ ] ✅ User A reçoit réponse (temps réel)

#### 3.3 Badge Messages Non-Lus
- [ ] User A envoie message à User B
- [ ] ✅ Badge numéro visible sur User B dashboard
- [ ] User B ouvre messagerie
- [ ] ✅ Badge disparaît
- [ ] ✅ Messages marqués lus

#### 3.4 Notification Nouvelle Messagerie (Phase 2.3)
- [ ] User A: Envoyer message à User B
- [ ] ✅ User B reçoit notification in-app
- [ ] ✅ Email envoyé (check logs) si préférence activée

---

### 4. Favoris

#### 4.1 Ajouter Favori
- [ ] Aller `/listings.html`
- [ ] Cliquer icône cœur sur annonce
- [ ] ✅ Cœur devient rouge
- [ ] ✅ Compteur favori+1 visible
- [ ] Aller `/mes-favoris.html`
- [ ] ✅ Annonce dans la liste

#### 4.2 Retirer Favori
- [ ] Aller `/mes-favoris.html`
- [ ] Cliquer cœur rouge sur annonce
- [ ] ✅ Cœur devient blanc
- [ ] ✅ Annonce supprimée de la liste
- [ ] ✅ Compteur favori-1

#### 4.3 Synchronisation Favoris
- [ ] User A: Ajouter annonce en favori
- [ ] User A: Aller `/dashboard.html`
- [ ] ✅ Compteur "Mes favoris: X"
- [ ] Aller `/mes-favoris.html`
- [ ] ✅ Annonce visible
- [ ] User A: Aller `/listings.html`
- [ ] ✅ Icône cœur reste rouge pour annonce

---

### 5. Profil Utilisateur & Édition

#### 5.1 Voir/Éditer Profil
- [ ] Connecté, aller `/edit-profile.html`
- [ ] ✅ Formulaire pré-rempli avec données
- [ ] Modifier:
  - [ ] Nom complet
  - [ ] Bio/description
  - [ ] Téléphone
  - [ ] Localisation
- [ ] Upload avatar
  - [ ] Drag & drop image
  - [ ] ✅ Preview affichée
  - [ ] ✅ Compression appliquée
- [ ] Soumettre
- [ ] ✅ Profil mis à jour
- [ ] ✅ Avatar visible partout

#### 5.2 Profil Publique (Phase 2.1)
- [ ] Aller profil User A
- [ ] ✅ Affichage:
  - [ ] Avatar + nom
  - [ ] Bio
  - [ ] Localisation
  - [ ] Membre depuis
  - [ ] Notation moyenne
- [ ] ✅ Annonces publiées
- [ ] ✅ Avis/commentaires (Phase 2.2)
- [ ] ✅ Bouton "Contacter"
  - [ ] Cliquer
  - [ ] ✅ Ouvre messagerie avec ce user

---

### 6. Système d'Avis (Phase 2.2 - Future)

#### 6.1 Laisser Avis
- [ ] User A: Aller profil User B
- [ ] ✅ Bouton "Laisser un avis"
- [ ] Cliquer → modal
- [ ] ✅ Sélectionner 1-5 étoiles
- [ ] ✅ Écrire commentaire
- [ ] Soumettre
- [ ] ✅ Avis créé

#### 6.2 Afficher Avis
- [ ] Profil User B: Voir avis
- [ ] ✅ Nom User A
- [ ] ✅ Étoiles + commentaire
- [ ] ✅ Date
- [ ] ✅ Moyenne affichée (ex: 4.5/5)

---

### 7. Recherche & Découverte

#### 7.1 Page Accueil (Home)
- [ ] Aller `/home.html`
- [ ] ✅ Hero section
- [ ] ✅ Carousel catégories
- [ ] ✅ "Annonces récentes" (8 annonces min)
- [ ] ✅ Section "Comment ça marche"
- [ ] ✅ CTA boutons

#### 7.2 Recherche Avancée
- [ ] Aller `/listings.html`
- [ ] Utiliser filtres:
  - [ ] Catégorie multi-select
  - [ ] Prix range slider
  - [ ] Location autocomplete
  - [ ] Condition radio buttons
- [ ] Résultats filtrés correctement
- [ ] Bouton "Réinitialiser" efface tous filtres

---

### 8. Sécurité & RLS Supabase

#### 8.1 Isolation Données
- [ ] User A: Créer 3 annonces
- [ ] User B: Connecté
- [ ] ✅ User B peut voir annonces User A (public)
- [ ] ✅ User B NE peut PAS supprimer annonces User A
- [ ] ✅ User B NE peut PAS modifier annonces User A
- [ ] User A: Voir ses annonces
- [ ] ✅ User A peut modifier/supprimer siennes

#### 8.2 Messages Privés
- [ ] User A: Envoyer message à User B
- [ ] User C: Pas d'accès à cette conversation
- [ ] ✅ User C voit err/403 si tentative accès

#### 8.3 Images Privées
- [ ] Avatar User A: Accessible publiquement
- [ ] Images annonces: Accessible selon statut annonce

---

## 📝 Rapport de Test

### Template à Compléter:

```markdown
## Rapport de Test - [Date]

### Testeur: [Nom]
### Navigateur: [Chrome/Firefox/Safari]
### Plateforme: [Desktop/Mobile]

### Résultats:
- ✅ Authentification: PASS
- ✅ Annonces: PASS
- ✅ Upload images: PASS
- ✅ Messagerie: PASS
- ✅ Favoris: PASS
- ⚠️ Profil: PARTIAL (bug sur avatar)
- ❌ Recherche: FAIL (autocomplete ne s'affiche pas)

### Bugs Trouvés:
1. [Severity] Description - URL reproduction
2. [Severity] Description - URL reproduction

### Recommandations:
1. Point à améliorer
2. Point à améliorer

### Signature:
Date: ___
Testeur: ___
Status: ___
```

---

## 🐛 Bugs à Logger

**Template**:
```
Title: [Brève description]
Severity: 🔴 CRITICAL | 🟡 MEDIUM | 🟢 LOW
Component: [auth|ads|messaging|profile|etc]
Steps:
1. Action 1
2. Action 2
Expected: ...
Actual: ...
Browser/Device: [Chrome, Firefox, Mobile Safari]
Screenshot/Video: [URL]
```

---

## ✨ Checklist Finale

- [ ] Tous les flows testés ✅
- [ ] Aucun bug critique 🔴
- [ ] Performance acceptable (Lighthouse > 80)
- [ ] RLS Supabase validé
- [ ] Images uploadées et visibles
- [ ] Messagerie temps réel fonctionnelle
- [ ] Ready for beta launch 🚀

---

**Durée estimée**: 2-3 heures complètes  
**Fréquence**: À chaque déploiement  
**Responsable**: QA Team
