/**
 * Notifications Service
 * Handles both email and in-app notifications
 */

import { getSupabase } from '../config/supabase.js';

class NotificationsService {
  constructor() {
    this.supabase = null;
    this.emailTemplates = {
      newMessage: {
        subject: 'Vous avez un nouveau message de {senderName}',
        template: 'new_message'
      },
      adFavorited: {
        subject: 'Quelqu\'un a aimé votre annonce: {adTitle}',
        template: 'ad_favorited'
      },
      adViewed: {
        subject: 'Votre annonce {adTitle} a été consultée',
        template: 'ad_viewed'
      },
      review: {
        subject: '{reviewerName} a laissé un avis sur vous',
        template: 'review'
      }
    };
  }

  init() {
    this.supabase = getSupabase();
  }

  /**
   * Send email notification via Supabase Auth
   */
  async sendEmailNotification(email, subject, content, template = null) {
    try {
      // Email notifications would typically use a backend service
      // This is a placeholder that shows how to structure it
      console.log(`Email notification: ${subject} to ${email}`);

      // In production, you would call an email service like:
      // - SendGrid
      // - Mailgun
      // - Supabase Edge Functions
      // - AWS SES

      // For now, log it
      return { success: true, message: 'Email queued' };
    } catch (error) {
      console.error('Email notification error:', error);
      return { success: false, error };
    }
  }

  /**
   * Create in-app notification
   */
  async createInAppNotification(userId, notification) {
    try {
      const { data, error } = await this.supabase
        .from('notifications')
        .insert({
          user_id: userId,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          related_id: notification.relatedId || null,
          read: false,
          created_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) throw error;

      return { success: true, notification: data };
    } catch (error) {
      console.error('Create notification error:', error);
      return { success: false, error };
    }
  }

  /**
   * Send notification on new message
   */
  async notifyNewMessage(senderId, recipientId, message, adId = null) {
    try {
      const { data: senderProfile } = await this.supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', senderId)
        .single();

      const { data: recipientProfile } = await this.supabase
        .from('profiles')
        .select('email, notification_preferences')
        .eq('id', recipientId)
        .single();

      if (!recipientProfile) return { success: false };

      // Check preferences
      const prefs = recipientProfile.notification_preferences || {};
      if (!prefs.new_messages) {
        return { success: true, skipped: true };
      }

      // Create in-app notification
      await this.createInAppNotification(recipientId, {
        type: 'message',
        title: `Nouveau message de ${senderProfile?.full_name || 'Un utilisateur'}`,
        message: message.substring(0, 100) + '...',
        relatedId: senderId
      });

      // Send email
      if (prefs.email_new_messages) {
        await this.sendEmailNotification(
          recipientProfile.email,
          `Nouveau message de ${senderProfile?.full_name || 'Un utilisateur'}`,
          message,
          'new_message'
        );
      }

      return { success: true };
    } catch (error) {
      console.error('Notify new message error:', error);
      return { success: false, error };
    }
  }

  /**
   * Send notification when someone favorites an ad
   */
  async notifyAdFavorited(userId, favoritedById, adId, adTitle) {
    try {
      const { data: favoritedBy } = await this.supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', favoritedById)
        .single();

      const { data: userProfile } = await this.supabase
        .from('profiles')
        .select('email, notification_preferences')
        .eq('id', userId)
        .single();

      if (!userProfile) return { success: false };

      const prefs = userProfile.notification_preferences || {};
      if (!prefs.ad_favorited) {
        return { success: true, skipped: true };
      }

      // In-app notification
      await this.createInAppNotification(userId, {
        type: 'ad_favorited',
        title: `Votre annonce a été aimée`,
        message: `${favoritedBy?.full_name || 'Un utilisateur'} a aimé: ${adTitle}`,
        relatedId: adId
      });

      // Email
      if (prefs.email_ad_favorited) {
        await this.sendEmailNotification(
          userProfile.email,
          `Quelqu'un a aimé votre annonce: ${adTitle}`,
          `${favoritedBy?.full_name || 'Un utilisateur'} a marqué votre annonce comme favorite.`,
          'ad_favorited'
        );
      }

      return { success: true };
    } catch (error) {
      console.error('Notify ad favorited error:', error);
      return { success: false, error };
    }
  }

  /**
   * Send notification for new review
   */
  async notifyNewReview(userId, reviewerId, adId, rating, comment) {
    try {
      const { data: reviewer } = await this.supabase
        .from('profiles')
        .select('full_name, email')
        .eq('id', reviewerId)
        .single();

      const { data: userProfile } = await this.supabase
        .from('profiles')
        .select('email, notification_preferences')
        .eq('id', userId)
        .single();

      if (!userProfile) return { success: false };

      const prefs = userProfile.notification_preferences || {};
      if (!prefs.reviews) {
        return { success: true, skipped: true };
      }

      // In-app notification
      await this.createInAppNotification(userId, {
        type: 'review',
        title: `Nouvel avis de ${reviewer?.full_name || 'Un utilisateur'}`,
        message: `${reviewer?.full_name || 'Un utilisateur'} vous a laissé un avis ${rating} étoile(s).`,
        relatedId: reviewerId
      });

      // Email
      if (prefs.email_reviews) {
        await this.sendEmailNotification(
          userProfile.email,
          `${reviewer?.full_name || 'Un utilisateur'} vous a laissé un avis`,
          `Avis: ${rating}/5\n\n${comment}`,
          'review'
        );
      }

      return { success: true };
    } catch (error) {
      console.error('Notify review error:', error);
      return { success: false, error };
    }
  }

  /**
   * Get user notifications (paginated)
   */
  async getNotifications(userId, { page = 1, limit = 20 } = {}) {
    try {
      const offset = (page - 1) * limit;

      const { data, error, count } = await this.supabase
        .from('notifications')
        .select('*', { count: 'exact' })
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (error) throw error;

      return {
        success: true,
        notifications: data || [],
        total: count,
        page,
        totalPages: Math.ceil((count || 0) / limit)
      };
    } catch (error) {
      console.error('Get notifications error:', error);
      return {
        success: false,
        error,
        notifications: [],
        total: 0
      };
    }
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId) {
    try {
      const { count, error } = await this.supabase
        .from('notifications')
        .select('id', { count: 'exact' })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) throw error;

      return { success: true, count: count || 0 };
    } catch (error) {
      console.error('Get unread count error:', error);
      return { success: false, error, count: 0 };
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId) {
    try {
      const { data, error } = await this.supabase
        .from('notifications')
        .update({ read: true })
        .eq('id', notificationId)
        .select()
        .single();

      if (error) throw error;

      return { success: true, notification: data };
    } catch (error) {
      console.error('Mark as read error:', error);
      return { success: false, error };
    }
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId) {
    try {
      const { error } = await this.supabase
        .from('notifications')
        .update({ read: true })
        .eq('user_id', userId)
        .eq('read', false);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Mark all as read error:', error);
      return { success: false, error };
    }
  }

  /**
   * Delete notification
   */
  async deleteNotification(notificationId) {
    try {
      const { error } = await this.supabase
        .from('notifications')
        .delete()
        .eq('id', notificationId);

      if (error) throw error;

      return { success: true };
    } catch (error) {
      console.error('Delete notification error:', error);
      return { success: false, error };
    }
  }

  /**
   * Update notification preferences
   */
  async updatePreferences(userId, preferences) {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .update({
          notification_preferences: preferences
        })
        .eq('id', userId)
        .select()
        .single();

      if (error) throw error;

      return { success: true, profile: data };
    } catch (error) {
      console.error('Update preferences error:', error);
      return { success: false, error };
    }
  }

  /**
   * Get notification preferences
   */
  async getPreferences(userId) {
    try {
      const { data, error } = await this.supabase
        .from('profiles')
        .select('notification_preferences')
        .eq('id', userId)
        .single();

      if (error) throw error;

      const defaults = {
        new_messages: true,
        email_new_messages: false,
        ad_favorited: true,
        email_ad_favorited: false,
        ad_viewed: false,
        email_ad_viewed: false,
        reviews: true,
        email_reviews: false
      };

      return {
        success: true,
        preferences: { ...defaults, ...(data?.notification_preferences || {}) }
      };
    } catch (error) {
      console.error('Get preferences error:', error);
      return {
        success: false,
        error,
        preferences: {}
      };
    }
  }
}

export const notificationsService = new NotificationsService();
