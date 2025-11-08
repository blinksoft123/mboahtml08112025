# Upload d'Images - Documentation

## Vue d'ensemble

Système d'upload d'images pour les avatars de profil et les photos d'annonces, utilisant Supabase Storage.

## Architecture

### Services

1. **storageService** (`src/lib/storage.js`)
   - Upload/suppression d'avatars
   - Upload/suppression d'images d'annonces
   - Validation des fichiers
   - Compression d'images

2. **ImageUploader** (`src/components/image-uploader.js`)
   - Composant UI réutilisable
   - Glisser-déposer
   - Prévisualisations
   - Validation côté client

## Storage Buckets Supabase

### Buckets créés
- **avatars**: Photos de profil
- **ads-images**: Images d'annonces

### Configuration
- Taille max: 5MB par fichier
- Formats: JPEG, JPG, PNG, WebP
- Accès: Public (lecture), Privé (écriture - authentifié)

### Structure des dossiers
```
avatars/
  ├── {user_id}/
  │   ├── {user_id}_{timestamp}.jpg
  │   └── ...

ads-images/
  ├── {user_id}/
  │   ├── {user_id}_{timestamp}_1.jpg
  │   ├── {user_id}_{timestamp}_2.jpg
  │   └── ...
```

## Utilisation

### 1. Upload d'Avatar (Profil)

```javascript
import { storageService } from '../src/lib/storage.js';
import { profilesService } from '../src/lib/profiles.js';

// Dans votre page profile.html
const avatarInput = document.getElementById('avatarInput');

avatarInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  // Afficher un loader
  showLoading();

  try {
    // 1. Optionnel: Compresser l'image
    const compressed = await storageService.compressImage(file, 400, 0.8);

    // 2. Upload
    const { success, url, error } = await storageService.uploadAvatar(
      compressed,
      currentUser.id
    );

    if (!success) {
      alert('Erreur: ' + error);
      return;
    }

    // 3. Mettre à jour le profil
    await profilesService.updateProfile({
      avatar_url: url
    });

    // 4. Mettre à jour l'UI
    document.getElementById('avatarPreview').src = url;
    alert('Avatar mis à jour!');

  } catch (error) {
    console.error(error);
    alert('Erreur lors de l\'upload');
  } finally {
    hideLoading();
  }
});
```

### 2. Upload d'Images d'Annonce

```javascript
import { ImageUploader } from '../src/components/image-uploader.js';
import { storageService } from '../src/lib/storage.js';
import { adsService } from '../src/lib/ads.js';

// Initialiser le composant
const uploader = new ImageUploader({
  containerId: 'ad-images-uploader',
  maxFiles: 5,
  multiple: true,
  onFilesSelected: (files) => {
    console.log('Files selected:', files.length);
  }
});

// Lors de la soumission du formulaire
document.getElementById('publishForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const files = uploader.getFiles();
  
  if (files.length === 0) {
    alert('Ajoutez au moins une image');
    return;
  }

  showLoading();

  try {
    // 1. Upload des images
    const { success, urls, error } = await storageService.uploadAdImages(
      files,
      currentUser.id
    );

    if (!success) {
      alert('Erreur: ' + error);
      return;
    }

    // 2. Créer l'annonce avec les URLs des images
    const adData = {
      title: document.getElementById('title').value,
      description: document.getElementById('description').value,
      price: document.getElementById('price').value,
      category_id: document.getElementById('category').value,
      location: document.getElementById('location').value,
      condition: document.getElementById('condition').value,
      images: urls // URLs des images
    };

    const result = await adsService.createAd(adData);

    if (result.success) {
      alert('Annonce publiée!');
      window.location.href = `/ad-detail.html?id=${result.ad.id}`;
    }

  } catch (error) {
    console.error(error);
    alert('Erreur lors de la publication');
  } finally {
    hideLoading();
  }
});
```

### 3. Modification d'Images Existantes

```javascript
// Charger les images existantes
const existingImages = ad.images || [];

// Afficher les images existantes
uploader.setExistingImages(existingImages);

// Gérer la suppression
uploader.onRemove = async (url, index) => {
  // Marquer pour suppression
  imagesToDelete.push(url);
};

// Lors de la sauvegarde
const newFiles = uploader.getFiles();
let finalImages = [...existingImages];

// Supprimer les images marquées
finalImages = finalImages.filter(img => !imagesToDelete.includes(img));

// Ajouter les nouvelles
if (newFiles.length > 0) {
  const { success, urls } = await storageService.uploadAdImages(newFiles, user.id);
  if (success) {
    finalImages = [...finalImages, ...urls];
  }
}

// Mettre à jour l'annonce
await adsService.updateAd(adId, { images: finalImages });
```

## HTML - Exemple complet

### Avatar sur page de profil

```html
<div class="avatar-upload-section">
  <h3>Photo de profil</h3>
  
  <div class="flex items-center gap-4">
    <img id="avatarPreview" 
         src="https://via.placeholder.com/150" 
         alt="Avatar" 
         class="w-32 h-32 rounded-full object-cover border-4 border-gray-200">
    
    <div>
      <input type="file" 
             id="avatarInput" 
             accept="image/jpeg,image/jpg,image/png,image/webp" 
             class="hidden">
      
      <button type="button" 
              onclick="document.getElementById('avatarInput').click()"
              class="bg-primary text-white px-4 py-2 rounded-lg">
        Changer la photo
      </button>
      
      <p class="text-sm text-gray-500 mt-2">
        JPG, PNG ou WebP (max 5MB)
      </p>
    </div>
  </div>
</div>

<script type="module">
  import { storageService, profilesService } from '../src/lib/index.js';
  
  // Implémenter l'upload (voir exemple ci-dessus)
</script>
```

### Images d'annonce sur formulaire de publication

```html
<form id="publishForm">
  <div class="form-group">
    <label>Images de l'annonce *</label>
    <div id="ad-images-uploader"></div>
  </div>
  
  <!-- Autres champs -->
  
  <button type="submit" class="btn-submit">
    Publier l'annonce
  </button>
</form>

<script type="module">
  import { ImageUploader } from '../src/components/image-uploader.js';
  import { storageService, adsService } from '../src/lib/index.js';
  
  // Initialiser l'uploader
  const uploader = new ImageUploader({
    containerId: 'ad-images-uploader',
    maxFiles: 5,
    multiple: true
  });
  
  // Implémenter la soumission (voir exemple ci-dessus)
</script>
```

## Migration Supabase

Pour créer les buckets et policies :

```bash
npm run supabase:push
```

Cela appliquera la migration `20251104000003_create_storage_buckets.sql`.

## Fonctionnalités

### Validation
- ✅ Formats: JPEG, JPG, PNG, WebP
- ✅ Taille max: 5MB par fichier
- ✅ Nombre max: 5 images pour annonces, 1 pour avatar
- ✅ Validation côté client ET serveur

### UI/UX
- ✅ Glisser-déposer
- ✅ Prévisualisation immédiate
- ✅ Suppression d'image
- ✅ Indicateur de progression
- ✅ Messages d'erreur clairs

### Performance
- ✅ Compression d'images avant upload
- ✅ Upload parallèle (annonces)
- ✅ URLs publiques mises en cache

### Sécurité
- ✅ RLS policies Supabase
- ✅ Seul le propriétaire peut upload/supprimer
- ✅ Fichiers organisés par user_id
- ✅ Validation de type MIME

## Dépannage

### Erreur "Bucket not found"
1. Vérifier que la migration a été appliquée: `npm run supabase:push`
2. Vérifier dans le dashboard Supabase > Storage que les buckets existent

### Erreur "Row Level Security policy violation"
1. Vérifier que l'utilisateur est authentifié
2. Vérifier que les policies sont appliquées
3. Vérifier que le nom du dossier = user_id

### Images ne s'affichent pas
1. Vérifier que les buckets sont publics
2. Vérifier l'URL retournée (doit être complète avec https://)
3. Vérifier les CORS si hébergement custom

## Améliorations Futures

- [ ] Recadrage d'image avant upload
- [ ] Rotation d'image
- [ ] Filtres et effets
- [ ] Upload depuis URL
- [ ] Optimisation automatique WebP
- [ ] Watermark automatique
- [ ] Détection de contenu inapproprié
