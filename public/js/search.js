/**
 * Search Service for MBOA PLACE
 * Provides full-text search, filtering, and autocomplete suggestions
 */

import { getSupabase } from '../config/supabase.js';

class SearchService {
  constructor() {
    this.supabase = null;
    this.cache = {
      recent: [],
      suggestions: {}
    };
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Full-text search on ads
   */
  async searchAds(query, filters = {}) {
    try {
      if (!query || query.trim().length === 0) {
        return { success: true, results: [] };
      }

      let sqlQuery = this.supabase
        .from('ads')
        .select(`
          *,
          categories(id, name, slug),
          profiles!ads_user_id_fkey(id, full_name, avatar_url, rating)
        `)
        .eq('status', 'active');

      // Search in title and description
      sqlQuery = sqlQuery.or(
        `title.ilike.%${query}%,description.ilike.%${query}%`
      );

      // Apply filters
      if (filters.categoryId) {
        sqlQuery = sqlQuery.eq('category_id', filters.categoryId);
      }

      if (filters.location) {
        sqlQuery = sqlQuery.ilike('location', `%${filters.location}%`);
      }

      if (filters.minPrice !== null && filters.minPrice !== undefined) {
        sqlQuery = sqlQuery.gte('price', filters.minPrice);
      }

      if (filters.maxPrice !== null && filters.maxPrice !== undefined) {
        sqlQuery = sqlQuery.lte('price', filters.maxPrice);
      }

      if (filters.condition) {
        sqlQuery = sqlQuery.eq('condition', filters.condition);
      }

      // Sorting
      const orderBy = filters.sortBy || 'created_at';
      const ascending = filters.sortOrder === 'asc' ? true : false;
      sqlQuery = sqlQuery.order(orderBy, { ascending });

      // Pagination
      const page = filters.page || 1;
      const limit = filters.limit || 20;
      const offset = (page - 1) * limit;
      sqlQuery = sqlQuery.range(offset, offset + limit - 1);

      const { data, error, count } = await sqlQuery;

      if (error) throw error;

      return {
        success: true,
        results: data || [],
        total: count,
        page,
        totalPages: Math.ceil((count || 0) / limit)
      };
    } catch (error) {
      console.error('Search error:', error);
      return {
        success: false,
        error,
        results: [],
        total: 0
      };
    }
  }

  /**
   * Get autocomplete suggestions
   */
  async getAutocompleteSuggestions(query) {
    try {
      if (!query || query.trim().length < 2) {
        return { success: true, suggestions: [] };
      }

      // Check cache first
      const cacheKey = query.toLowerCase();
      if (this.cache.suggestions[cacheKey]) {
        return {
          success: true,
          suggestions: this.cache.suggestions[cacheKey]
        };
      }

      const { data, error } = await this.supabase
        .from('ads')
        .select('title, description')
        .eq('status', 'active')
        .ilike('title', `%${query}%`)
        .limit(50);

      if (error) throw error;

      // Extract unique titles as suggestions
      const suggestions = [...new Set((data || []).map(d => d.title))]
        .filter(title => title && title.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 10);

      // Cache suggestions
      this.cache.suggestions[cacheKey] = suggestions;

      return { success: true, suggestions };
    } catch (error) {
      console.error('Autocomplete error:', error);
      return { success: false, error, suggestions: [] };
    }
  }

  /**
   * Get popular search terms
   */
  async getPopularSearches() {
    try {
      const { data, error } = await this.supabase
        .from('ads')
        .select('title, created_at')
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(100);

      if (error) throw error;

      // Count frequency and get top terms
      const frequency = {};
      (data || []).forEach(ad => {
        const words = ad.title.toLowerCase().split(' ').filter(w => w.length > 3);
        words.forEach(word => {
          frequency[word] = (frequency[word] || 0) + 1;
        });
      });

      const popular = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([term]) => term);

      return { success: true, searches: popular };
    } catch (error) {
      console.error('Popular searches error:', error);
      return { success: false, error, searches: [] };
    }
  }

  /**
   * Get related products (similar category/price)
   */
  async getRelatedAds(adId) {
    try {
      // First get the reference ad
      const { data: refAd, error: refError } = await this.supabase
        .from('ads')
        .select('category_id, price')
        .eq('id', adId)
        .single();

      if (refError) throw refError;

      // Get similar ads
      const { data, error } = await this.supabase
        .from('ads')
        .select(`
          *,
          categories(id, name, slug)
        `)
        .eq('status', 'active')
        .eq('category_id', refAd.category_id)
        .neq('id', adId)
        .gte('price', refAd.price * 0.7)
        .lte('price', refAd.price * 1.3)
        .limit(6);

      if (error) throw error;

      return { success: true, ads: data || [] };
    } catch (error) {
      console.error('Related ads error:', error);
      return { success: false, error, ads: [] };
    }
  }

  /**
   * Advanced filters metadata
   */
  async getFilterMetadata() {
    try {
      const { data: ads, error } = await this.supabase
        .from('ads')
        .select('price, condition, location')
        .eq('status', 'active');

      if (error) throw error;

      const metadata = {
        priceRange: {
          min: 0,
          max: 0
        },
        conditions: new Set(),
        locations: new Set()
      };

      (ads || []).forEach(ad => {
        if (ad.price) {
          metadata.priceRange.max = Math.max(
            metadata.priceRange.max,
            ad.price
          );
        }
        if (ad.condition) {
          metadata.conditions.add(ad.condition);
        }
        if (ad.location) {
          metadata.locations.add(ad.location);
        }
      });

      return {
        success: true,
        metadata: {
          priceRange: metadata.priceRange,
          conditions: Array.from(metadata.conditions),
          locations: Array.from(metadata.locations).slice(0, 20)
        }
      };
    } catch (error) {
      console.error('Filter metadata error:', error);
      return {
        success: false,
        error,
        metadata: {
          priceRange: { min: 0, max: 0 },
          conditions: [],
          locations: []
        }
      };
    }
  }

  /**
   * Save search query (for analytics)
   */
  async logSearch(query, resultCount) {
    try {
      // Could be extended to track searches for analytics
      this.cache.recent.unshift({
        query,
        timestamp: new Date(),
        resultCount
      });

      // Keep only last 10
      this.cache.recent = this.cache.recent.slice(0, 10);

      return { success: true };
    } catch (error) {
      console.error('Log search error:', error);
      return { success: false, error };
    }
  }

  /**
   * Get recent searches for current user
   */
  getRecentSearches() {
    return this.cache.recent;
  }

  /**
   * Clear cache
   */
  clearCache() {
    this.cache = {
      recent: [],
      suggestions: {}
    };
  }
}

export const searchService = new SearchService();
