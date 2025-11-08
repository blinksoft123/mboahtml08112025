/**
 * Favorites Service
 * Manages user favorites with Supabase
 */

import { getSupabase } from '../config/supabase.js';

class FavoritesService {
  constructor() {
    this.supabase = null;
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get user's favorites
   */
  async getUserFavorites() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await this.supabase
        .from('favorites')
        .select(`
          *,
          ad:ads!favorites_ad_id_fkey(
            *,
            user:profiles!ads_user_id_fkey(id, full_name, avatar_url),
            category:categories!ads_category_id_fkey(id, name, slug)
          )
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, favorites: data || [] };
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return { success: false, error, favorites: [] };
    }
  }

  /**
   * Add ad to favorites
   */
  async addFavorite(adId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await this.supabase
        .from('favorites')
        .insert({ user_id: user.id, ad_id: adId })
        .select()
        .single();

      if (error) throw error;

      return { success: true, favorite: data };
    } catch (error) {
      console.error('Error adding favorite:', error);
      return { success: false, error };
    }
  }

  /**
   * Remove ad from favorites
   */
  async removeFavorite(adId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await this.supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('ad_id', adId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error removing favorite:', error);
      return { success: false, error };
    }
  }

  /**
   * Check if ad is favorited
   */
  async isFavorited(adId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) return { success: true, isFavorited: false };

      const { data, error } = await this.supabase
        .from('favorites')
        .select('id')
        .eq('user_id', user.id)
        .eq('ad_id', adId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      return { success: true, isFavorited: !!data };
    } catch (error) {
      console.error('Error checking favorite:', error);
      return { success: false, error, isFavorited: false };
    }
  }

  /**
   * Toggle favorite
   */
  async toggleFavorite(adId) {
    const { isFavorited } = await this.isFavorited(adId);
    
    if (isFavorited) {
      return this.removeFavorite(adId);
    } else {
      return this.addFavorite(adId);
    }
  }
}

// Export singleton instance
export const favoritesService = new FavoritesService();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    favoritesService.init();
  });
}
