/**
 * Categories Service
 * Manages ad categories with Supabase
 */

import { getSupabase } from '../config/supabase.js';

class CategoriesService {
  constructor() {
    this.supabase = null;
    this.cachedCategories = null;
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get all categories
   */
  async getCategories() {
    try {
      // Return cached if available
      if (this.cachedCategories) {
        return { success: true, categories: this.cachedCategories };
      }

      const { data, error } = await this.supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;

      // Cache the results
      this.cachedCategories = data || [];

      return { success: true, categories: this.cachedCategories };
    } catch (error) {
      console.error('Error fetching categories:', error);
      return { success: false, error, categories: [] };
    }
  }

  /**
   * Get category by ID
   */
  async getCategoryById(categoryId) {
    try {
      const { data, error } = await this.supabase
        .from('categories')
        .select('*')
        .eq('id', categoryId)
        .single();

      if (error) throw error;

      return { success: true, category: data };
    } catch (error) {
      console.error('Error fetching category:', error);
      return { success: false, error, category: null };
    }
  }

  /**
   * Get category by slug
   */
  async getCategoryBySlug(slug) {
    try {
      const { data, error } = await this.supabase
        .from('categories')
        .select('*')
        .eq('slug', slug)
        .single();

      if (error) throw error;

      return { success: true, category: data };
    } catch (error) {
      console.error('Error fetching category:', error);
      return { success: false, error, category: null };
    }
  }

  /**
   * Get categories with ad count
   */
  async getCategoriesWithCount() {
    try {
      const { data, error } = await this.supabase
        .rpc('get_categories_with_count');

      if (error) {
        // Fallback to regular categories if function doesn't exist
        return this.getCategories();
      }

      return { success: true, categories: data || [] };
    } catch (error) {
      console.error('Error fetching categories with count:', error);
      // Fallback
      return this.getCategories();
    }
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cachedCategories = null;
  }
}

// Export singleton instance
export const categoriesService = new CategoriesService();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    categoriesService.init();
  });
}
