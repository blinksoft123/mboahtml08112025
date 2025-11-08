/**
 * Profiles Service
 * Manages user profiles with Supabase
 */

import { getSupabase } from '../config/supabase.js';

class ProfilesService {
  constructor() {
    this.supabase = null;
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get current user profile
   */
  async getCurrentProfile() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      return { success: true, profile: data };
    } catch (error) {
      console.error('Error fetching current profile:', error);
      return { success: false, error, profile: null };
    }
  }

  /**
   * Get profile by ID
   */
  async getProfileById(userId) {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) throw error;

      return { success: true, profile: data };
    } catch (error) {
      console.error('Error fetching profile:', error);
      return { success: false, error, profile: null };
    }
  }

  /**
   * Update current user profile
   */
  async updateProfile(updates) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const allowedFields = ['full_name', 'phone', 'address', 'bio', 'avatar_url'];
      const filteredUpdates = {};
      
      Object.keys(updates).forEach(key => {
        if (allowedFields.includes(key)) {
          filteredUpdates[key] = updates[key];
        }
      });

      const { data, error } = await this.supabase
        .from('profiles')
        .update(filteredUpdates)
        .eq('id', user.id)
        .select()
        .single();

      if (error) throw error;

      return { success: true, profile: data };
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error };
    }
  }

  /**
   * Upload avatar
   */
  async uploadAvatar(file) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      // Upload file
      const { error: uploadError } = await this.supabase.storage
        .from('avatars')
        .upload(filePath, file, {
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = this.supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile with new avatar URL
      const { error: updateError } = await this.supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      return { success: true, url: publicUrl };
    } catch (error) {
      console.error('Error uploading avatar:', error);
      return { success: false, error };
    }
  }

  /**
   * Get user statistics
   */
  async getUserStats(userId) {
    try {
      // Get ads count
      const { count: adsCount } = await this.supabase
        .from('ads')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'active');

      // Get reviews count
      const { count: reviewsCount } = await this.supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true })
        .eq('reviewed_id', userId);

      // Get profile with rating
      const { data: profile } = await this.supabase
        .from('profiles')
        .select('rating')
        .eq('id', userId)
        .single();

      return {
        success: true,
        stats: {
          adsCount: adsCount || 0,
          reviewsCount: reviewsCount || 0,
          rating: profile?.rating || 0
        }
      };
    } catch (error) {
      console.error('Error fetching user stats:', error);
      return {
        success: false,
        error,
        stats: { adsCount: 0, reviewsCount: 0, rating: 0 }
      };
    }
  }
}

// Export singleton instance
export const profilesService = new ProfilesService();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    profilesService.init();
  });
}
