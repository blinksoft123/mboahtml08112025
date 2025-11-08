# 🤝 Guide de contribution

Merci de votre intérêt pour contribuer à MBOA PLACE ! Ce document fournit les lignes directrices pour contribuer au projet.

## 📋 Table des matières

- [Code de conduite](#code-de-conduite)
- [Comment contribuer](#comment-contribuer)
- [Standards de développement](#standards-de-développement)
- [Processus de Pull Request](#processus-de-pull-request)
- [Signaler des bugs](#signaler-des-bugs)
- [Proposer des fonctionnalités](#proposer-des-fonctionnalités)

## 🤗 Code de conduite

### Notre engagement

Nous nous engageons à faire de la participation à ce projet une expérience sans harcèlement pour tous, quels que soient :
- L'âge
- La taille corporelle
- Le handicap
- L'origine ethnique
- L'identité et l'expression de genre
- Le niveau d'expérience
- La nationalité
- L'apparence personnelle
- La race
- La religion
- L'identité et l'orientation sexuelles

### Standards

Exemples de comportements qui contribuent à créer un environnement positif :
- ✅ Utiliser un langage accueillant et inclusif
- ✅ Respecter les points de vue et expériences différents
- ✅ Accepter gracieusement les critiques constructives
- ✅ Se concentrer sur ce qui est le mieux pour la communauté
- ✅ Faire preuve d'empathie envers les autres membres

Exemples de comportements inacceptables :
- ❌ Langage ou images à caractère sexuel
- ❌ Trolling, commentaires insultants/dérogatoires
- ❌ Harcèlement public ou privé
- ❌ Publication d'informations privées sans permission
- ❌ Autres conduites inappropriées dans un cadre professionnel

## 🚀 Comment contribuer

### 1. Configurer l'environnement de développement

```bash
# Fork et cloner le repo
git clone https://github.com/VOTRE_USERNAME/mboa-place.git
cd mboa-place

# Installer les dépendances
npm install

# Copier et configurer .env
cp .env.example .env
# Éditer .env avec vos clés

# Démarrer le serveur de dev
npm run serve
```

### 2. Créer une branche

Utilisez une convention de nommage claire :

```bash
# Pour une nouvelle fonctionnalité
git checkout -b feature/nom-de-la-fonctionnalite

# Pour corriger un bug
git checkout -b fix/description-du-bug

# Pour de la documentation
git checkout -b docs/sujet-de-la-doc

# Pour du refactoring
git checkout -b refactor/zone-refactoree
```

### 3. Faire vos modifications

- Écrivez du code propre et lisible
- Suivez les standards de code (voir ci-dessous)
- Testez vos modifications localement
- Commentez votre code si nécessaire

### 4. Commiter vos changements

Utilisez des messages de commit descriptifs :

```bash
# Format : <type>: <description courte>

git commit -m "feat: ajoute système de filtres par prix"
git commit -m "fix: corrige l'affichage des avatars sur mobile"
git commit -m "docs: met à jour le guide d'installation"
git commit -m "refactor: simplifie la logique d'authentification"
git commit -m "style: améliore le responsive de la navbar"
```

Types de commits :
- `feat`: Nouvelle fonctionnalité
- `fix`: Correction de bug
- `docs`: Documentation
- `style`: Changements de style/UI
- `refactor`: Refactoring de code
- `test`: Ajout/modification de tests
- `chore`: Tâches de maintenance

## 📏 Standards de développement

### JavaScript

- **ES6+** : Utiliser les fonctionnalités modernes
- **Const/Let** : Pas de `var`
- **Arrow functions** : Préférer les arrow functions
- **Async/Await** : Préférer à `.then()`
- **Destructuring** : Utiliser quand approprié
- **Template literals** : Pour la concaténation de strings

```javascript
// ✅ Bon
const getUserProfile = async (userId) => {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
};

// ❌ Mauvais
var getUserProfile = function(userId) {
  return supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
    .then(function(response) {
      return response.data;
    });
};
```

### HTML

- **Sémantique** : Utiliser les balises HTML5 appropriées
- **Accessibilité** : Ajouter les attributs ARIA si nécessaire
- **Attributs alt** : Pour toutes les images
- **Indentation** : 2 espaces

```html
<!-- ✅ Bon -->
<article class="ad-card" role="article">
  <img src="image.jpg" alt="Description de l'image" />
  <h2>Titre de l'annonce</h2>
  <button aria-label="Ajouter aux favoris">
    <span class="material-symbols-outlined">favorite</span>
  </button>
</article>

<!-- ❌ Mauvais -->
<div class="ad-card">
  <img src="image.jpg" />
  <div>Titre de l'annonce</div>
  <div onclick="addFavorite()">
    <span class="material-symbols-outlined">favorite</span>
  </div>
</div>
```

### CSS / Tailwind

- **Mobile-first** : Commencer par le design mobile
- **Classes utilitaires** : Préférer Tailwind aux styles custom
- **Responsive** : Tester sur plusieurs tailles d'écran
- **Dark mode ready** : Anticiper le support du mode sombre

```html
<!-- ✅ Bon : Mobile-first, responsive -->
<div class="flex flex-col sm:flex-row gap-4 p-4 md:p-6 lg:p-8">
  <div class="w-full sm:w-1/2 lg:w-1/3">
    <!-- Contenu -->
  </div>
</div>

<!-- ❌ Mauvais : Desktop-first -->
<div class="w-1/3 p-8">
  <!-- Contenu -->
</div>
```

### Supabase / Base de données

- **Policies RLS** : Toujours activer Row Level Security
- **Indexes** : Ajouter des index sur les colonnes recherchées
- **Triggers** : Documenter les triggers complexes
- **Migrations** : Toujours tester avant de push

```sql
-- ✅ Bon : Policy RLS restrictive
CREATE POLICY "Users can update own profile"
ON profiles FOR UPDATE
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ❌ Mauvais : Trop permissif
CREATE POLICY "Anyone can update profiles"
ON profiles FOR UPDATE
USING (true);
```

### Sécurité

- ⚠️ **Ne jamais commiter** `.env` ou secrets
- ✅ Utiliser des variables d'environnement
- ✅ Valider les inputs utilisateur
- ✅ Sanitizer les données affichées
- ✅ Utiliser HTTPS en production
- ✅ Implémenter CSRF protection si nécessaire

## 📥 Processus de Pull Request

### Avant de soumettre

- [ ] Le code suit les standards du projet
- [ ] Tous les tests passent localement
- [ ] `npm run lint` ne retourne aucune erreur
- [ ] La fonctionnalité a été testée manuellement
- [ ] La documentation est à jour si nécessaire
- [ ] Les commits sont bien organisés et descriptifs

### Soumettre la PR

1. **Push** votre branche :
   ```bash
   git push origin feature/votre-fonctionnalite
   ```

2. **Créer la Pull Request** sur GitHub

3. **Remplir le template** de PR avec :
   - Description claire des changements
   - Type de changement (feature/fix/docs/etc.)
   - Screenshots si applicable
   - Issues liées (si applicable)

4. **Attendre la review** :
   - Répondre aux commentaires
   - Faire les modifications demandées
   - Maintenir la branche à jour avec `main`

### Template de Pull Request

```markdown
## Description
Brève description de ce que fait cette PR.

## Type de changement
- [ ] Bug fix (non-breaking change qui corrige un problème)
- [ ] New feature (non-breaking change qui ajoute une fonctionnalité)
- [ ] Breaking change (fix ou feature qui casserait la fonctionnalité existante)
- [ ] Documentation update

## Comment ça a été testé ?
Décrivez les tests effectués pour vérifier vos changements.

## Screenshots (si applicable)
Ajoutez des screenshots pour montrer les changements visuels.

## Checklist
- [ ] Mon code suit le style du projet
- [ ] J'ai effectué une auto-review de mon code
- [ ] J'ai commenté mon code, particulièrement dans les zones complexes
- [ ] J'ai mis à jour la documentation
- [ ] Mes changements ne génèrent pas de nouveaux warnings
- [ ] J'ai testé sur mobile et desktop
```

## 🐛 Signaler des bugs

### Avant de créer un rapport de bug

1. **Vérifier** les issues existantes
2. **Reproduire** le bug sur la dernière version
3. **Collecter** les informations nécessaires

### Template de rapport de bug

```markdown
**Décrivez le bug**
Description claire et concise du problème.

**Pour reproduire**
Étapes pour reproduire le comportement :
1. Aller sur '...'
2. Cliquer sur '...'
3. Scroller jusqu'à '...'
4. Voir l'erreur

**Comportement attendu**
Description de ce qui devrait se passer.

**Screenshots**
Si applicable, ajoutez des screenshots.

**Environnement**
- OS: [ex: Windows 10, macOS 12]
- Navigateur: [ex: Chrome 120, Firefox 121]
- Version: [ex: 1.0.0]

**Contexte additionnel**
Toute autre information pertinente.
```

## 💡 Proposer des fonctionnalités

### Template de proposition

```markdown
**La fonctionnalité résout-elle un problème ?**
Description claire du problème. Ex: Je suis frustré quand [...]

**Décrivez la solution souhaitée**
Description claire de ce que vous voulez qu'il se passe.

**Décrivez les alternatives considérées**
Alternatives que vous avez envisagées.

**Contexte additionnel**
Tout autre contexte ou screenshots pertinents.
```

## 📞 Questions ?

Si vous avez des questions :
- Ouvrir une **Discussion** sur GitHub
- Contacter l'équipe : support@mboa-place.com *(à venir)*

## 🙏 Remerciements

Merci à tous nos contributeurs ! 🎉

---

**Happy coding!** 🚀
