/**
 * Storage Service
 * Handles file uploads to Supabase Storage
 */

import { getSupabase } from '../config/supabase.js';

class StorageService {
  constructor() {
    this.supabase = getSupabase();
    this.AVATARS_BUCKET = 'avatars';
    this.ADS_BUCKET = 'ads-images';
    this.MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
    this.ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  }

  /**
   * Validate image file
   */
  validateImage(file) {
    if (!file) {
      return { valid: false, error: 'Aucun fichier sélectionné' };
    }

    if (!this.ALLOWED_TYPES.includes(file.type)) {
      return { 
        valid: false, 
        error: 'Format non supporté. Utilisez JPG, PNG ou WebP' 
      };
    }

    if (file.size > this.MAX_FILE_SIZE) {
      return { 
        valid: false, 
        error: 'Le fichier est trop volumineux (max 5MB)' 
      };
    }

    return { valid: true };
  }

  /**
   * Generate unique filename
   */
  generateFileName(originalName, userId) {
    const timestamp = Date.now();
    const extension = originalName.split('.').pop();
    return `${userId}_${timestamp}.${extension}`;
  }

  /**
   * Upload avatar image
   */
  async uploadAvatar(file, userId) {
    try {
      // Validate file
      const validation = this.validateImage(file);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      // Generate unique filename
      const fileName = this.generateFileName(file.name, userId);
      const filePath = `${userId}/${fileName}`;

      // Upload to Supabase Storage
      const { data, error } = await this.supabase.storage
        .from(this.AVATARS_BUCKET)
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('Upload error:', error);
        return { success: false, error: error.message };
      }

      // Get public URL
      const { data: { publicUrl } } = this.supabase.storage
        .from(this.AVATARS_BUCKET)
        .getPublicUrl(filePath);

      return { 
        success: true, 
        url: publicUrl,
        path: filePath 
      };

    } catch (error) {
      console.error('Error uploading avatar:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Upload ad images (multiple)
   */
  async uploadAdImages(files, userId) {
    try {
      if (!files || files.length === 0) {
        return { success: false, error: 'Aucun fichier sélectionné' };
      }

      if (files.length > 5) {
        return { success: false, error: 'Maximum 5 images autorisées' };
      }

      const uploadPromises = [];
      const urls = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];

        // Validate each file
        const validation = this.validateImage(file);
        if (!validation.valid) {
          return { success: false, error: `Image ${i + 1}: ${validation.error}` };
        }

        // Generate unique filename
        const fileName = this.generateFileName(file.name, userId);
        const filePath = `${userId}/${fileName}`;

        // Upload file
        const uploadPromise = this.supabase.storage
          .from(this.ADS_BUCKET)
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          })
          .then(({ data, error }) => {
            if (error) throw error;

            // Get public URL
            const { data: { publicUrl } } = this.supabase.storage
              .from(this.ADS_BUCKET)
              .getPublicUrl(filePath);

            return publicUrl;
          });

        uploadPromises.push(uploadPromise);
      }

      // Wait for all uploads
      const results = await Promise.all(uploadPromises);
      
      return { 
        success: true, 
        urls: results 
      };

    } catch (error) {
      console.error('Error uploading ad images:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete avatar
   */
  async deleteAvatar(filePath) {
    try {
      const { error } = await this.supabase.storage
        .from(this.AVATARS_BUCKET)
        .remove([filePath]);

      if (error) {
        console.error('Delete error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };

    } catch (error) {
      console.error('Error deleting avatar:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Delete ad images
   */
  async deleteAdImages(filePaths) {
    try {
      const { error } = await this.supabase.storage
        .from(this.ADS_BUCKET)
        .remove(filePaths);

      if (error) {
        console.error('Delete error:', error);
        return { success: false, error: error.message };
      }

      return { success: true };

    } catch (error) {
      console.error('Error deleting ad images:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Compress image before upload (client-side)
   */
  async compressImage(file, maxWidth = 1200, quality = 0.85) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // Calculate new dimensions
          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              resolve(new File([blob], file.name, {
                type: 'image/jpeg',
                lastModified: Date.now(),
              }));
            },
            'image/jpeg',
            quality
          );
        };

        img.onerror = reject;
      };

      reader.onerror = reject;
    });
  }
}

export const storageService = new StorageService();
