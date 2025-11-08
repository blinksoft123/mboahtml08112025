/**
 * Reviews Service
 * Manages user reviews with Supabase
 */

import { getSupabase } from '../config/supabase.js';

class ReviewsService {
  constructor() {
    this.supabase = null;
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get reviews for a user
   */
  async getUserReviews(userId) {
    try {
      const { data, error } = await this.supabase
        .from('reviews')
        .select(`
          *,
          reviewer:profiles!reviews_reviewer_id_fkey(id, full_name, avatar_url),
          ad:ads!reviews_ad_id_fkey(id, title)
        `)
        .eq('reviewed_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, reviews: data || [] };
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return { success: false, error, reviews: [] };
    }
  }

  /**
   * Get reviews written by a user
   */
  async getReviewsByUser(userId) {
    try {
      const { data, error } = await this.supabase
        .from('reviews')
        .select(`
          *,
          reviewed:profiles!reviews_reviewed_id_fkey(id, full_name, avatar_url),
          ad:ads!reviews_ad_id_fkey(id, title)
        `)
        .eq('reviewer_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, reviews: data || [] };
    } catch (error) {
      console.error('Error fetching reviews by user:', error);
      return { success: false, error, reviews: [] };
    }
  }

  /**
   * Create a review
   */
  async createReview({ reviewedId, adId, rating, comment }) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      // Validate rating
      if (rating < 1 || rating > 5) {
        throw new Error('Rating must be between 1 and 5');
      }

      const { data, error } = await this.supabase
        .from('reviews')
        .insert({
          reviewer_id: user.id,
          reviewed_id: reviewedId,
          ad_id: adId,
          rating: rating,
          comment: comment || null
        })
        .select(`
          *,
          reviewer:profiles!reviews_reviewer_id_fkey(id, full_name, avatar_url)
        `)
        .single();

      if (error) throw error;

      return { success: true, review: data };
    } catch (error) {
      console.error('Error creating review:', error);
      return { success: false, error };
    }
  }

  /**
   * Update a review
   */
  async updateReview(reviewId, { rating, comment }) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const updates = {};
      if (rating !== undefined) {
        if (rating < 1 || rating > 5) {
          throw new Error('Rating must be between 1 and 5');
        }
        updates.rating = rating;
      }
      if (comment !== undefined) {
        updates.comment = comment;
      }

      const { data, error } = await this.supabase
        .from('reviews')
        .update(updates)
        .eq('id', reviewId)
        .eq('reviewer_id', user.id)
        .select()
        .single();

      if (error) throw error;

      return { success: true, review: data };
    } catch (error) {
      console.error('Error updating review:', error);
      return { success: false, error };
    }
  }

  /**
   * Delete a review
   */
  async deleteReview(reviewId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) throw new Error('User not authenticated');

      const { error } = await this.supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId)
        .eq('reviewer_id', user.id);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Error deleting review:', error);
      return { success: false, error };
    }
  }

  /**
   * Check if user can review another user for a specific ad
   */
  async canReview(reviewedId, adId) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      if (!user) return { success: true, canReview: false };

      // Check if review already exists
      const { data, error } = await this.supabase
        .from('reviews')
        .select('id')
        .eq('reviewer_id', user.id)
        .eq('reviewed_id', reviewedId)
        .eq('ad_id', adId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      return { success: true, canReview: !data };
    } catch (error) {
      console.error('Error checking review permission:', error);
      return { success: false, error, canReview: false };
    }
  }
}

// Export singleton instance
export const reviewsService = new ReviewsService();

// Auto-initialize
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    reviewsService.init();
  });
}
