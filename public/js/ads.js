/**
 * Ads Service
 * Manages advertisements with Supabase
 */

import { getSupabase } from '../config/supabase.js';

class AdsService {
  constructor() {
    this.supabase = null;
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get all active ads (no pagination)
   */
  async getAllAds() {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          categories(id, name, slug)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, ads: data || [] };
    } catch (error) {
      console.error('Error fetching all ads:', error);
      return { success: false, error, ads: [] };
    }
  }

  /**
   * Get all active ads with pagination
   */
  async getAds({ page = 1, limit = 12, categoryId = null, search = null, location = null } = {}) {
    try {
      let query = this.supabase
        .from('ads')
        .select(`
          *,
          user:profiles!ads_user_id_fkey(id, full_name, avatar_url, rating),
          category:categories!ads_category_id_fkey(id, name, slug)
        `, { count: 'exact' })
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .range((page - 1) * limit, page * limit - 1);

      // Apply filters
      if (categoryId) {
        query = query.eq('category_id', categoryId);
      }

      if (search) {
        query = query.or(`title.ilike.%${search}%,description.ilike.%${search}%`);
      }

      if (location) {
        query = query.ilike('location', `%${location}%`);
      }

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        success: true,
        ads: data || [],
        total: count,
        page,
        totalPages: Math.ceil(count / limit)
      };
    } catch (error) {
      console.error('Error fetching ads:', error);
      return { success: false, error, ads: [], total: 0 };
    }
  }

  /**
   * Get a single ad by ID
   */
  async getAdById(adId) {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          user:profiles!ads_user_id_fkey(id, full_name, avatar_url, rating, phone, created_at),
          category:categories!ads_category_id_fkey(id, name, slug)
        `)
        .eq('id', adId)
        .single();

      if (error) throw error;

      return { success: true, ad: data };
    } catch (error) {
      console.error('Error fetching ad:', error);
      return { success: false, error, ad: null };
    }
  }

  /**
   * Get user's ads
   */
  async getUserAds(userId) {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          category:categories!ads_category_id_fkey(id, name, slug)
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, ads: data || [] };
    } catch (error) {
      console.error('Error fetching user ads:', error);
      return { success: false, error, ads: [] };
    }
  }

  /**
   * Create a new ad
   */
  async createAd(adData) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { data, error } = await this.supabase
        .from('ads')
        .insert({
          user_id: user.id,
          title: adData.title,
          description: adData.description,
          price: parseFloat(adData.price),
          currency: adData.currency || 'XAF',
          category_id: adData.categoryId,
          condition: adData.condition,
          location: adData.location,
          latitude: adData.latitude || null,
          longitude: adData.longitude || null,
          images: adData.images || [],
          contact_phone: adData.contactPhone,
          contact_whatsapp: adData.contactWhatsapp,
          is_featured: false,
          status: 'active'
        })
        .select()
        .single();

      if (error) throw error;

      return { success: true, ad: data };
    } catch (error) {
      console.error('Error creating ad:', error);
      return { success: false, error };
    }
  }

  /**
   * Update an ad
   */
  async updateAd(adId, updates) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Verify ownership
      const { data: ad } = await this.supabase
        .from('ads')
        .select('user_id')
        .eq('id', adId)
        .single();

      if (ad.user_id !== user.id) {
        throw new Error('Unauthorized');
      }

      const { data, error } = await this.supabase
        .from('ads')
        .update(updates)
        .eq('id', adId)
        .select()
        .single();

      if (error) throw error;

      return { success: true, ad: data };
    } catch (error) {
      console.error('Error updating ad:', error);
      return { success: false, error };
    }
  }

  /**
   * Delete an ad
   */
  async deleteAd(adId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await this.supabase
        .from('ads')
        .delete()
        .eq('id', adId)
        .eq('user_id', user.id);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error deleting ad:', error);
      return { success: false, error };
    }
  }

  /**
   * Mark ad as sold
   */
  async markAsSold(adId) {
    return this.updateAd(adId, { status: 'sold' });
  }

  /**
   * Get featured ads
   */
  async getFeaturedAds(limit = 6) {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          user:profiles!ads_user_id_fkey(id, full_name, avatar_url),
          category:categories!ads_category_id_fkey(id, name, slug)
        `)
        .eq('status', 'active')
        .eq('is_featured', true)
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return { success: true, ads: data || [] };
    } catch (error) {
      console.error('Error fetching featured ads:', error);
      return { success: false, error, ads: [] };
    }
  }

  /**
   * Get recent ads
   */
  async getRecentAds(limit = 8) {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          user:profiles!ads_user_id_fkey(id, full_name, avatar_url),
          category:categories!ads_category_id_fkey(id, name, slug)
        `)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(limit);

      if (error) throw error;

      return { success: true, ads: data || [] };
    } catch (error) {
      console.error('Error fetching recent ads:', error);
      return { success: false, error, ads: [] };
    }
  }

  /**
   * Search ads
   */
  async searchAds(searchTerm, filters = {}) {
    return this.getAds({ ...filters, search: searchTerm });
  }

  /**
   * Get ads by category
   */
  async getAdsByCategory(categoryId, { page = 1, limit = 12 } = {}) {
    return this.getAds({ page, limit, categoryId });
  }
}

// Export singleton instance
export const adsService = new AdsService();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    adsService.init();
  });
}
