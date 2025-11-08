/**
 * Real-time Messaging Service
 * Handles conversations and messages with Supabase Realtime
 */

import { getSupabase } from '../config/supabase.js';

class MessagingService {
  constructor() {
    this.supabase = null;
    this.conversationSubscription = null;
    this.messageSubscription = null;
    this.listeners = {
      newMessage: [],
      conversationUpdate: [],
      messageRead: [],
      unreadCountUpdate: []
    };
  }

  /**
   * Initialize the messaging service
   */
  init() {
    this.supabase = getSupabase();
  }

  /**
   * Get or create a conversation between buyer and seller for an ad
   */
  async getOrCreateConversation(adId, sellerId) {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    // Check if conversation already exists
    const { data: existingConversation, error: fetchError } = await this.supabase
      .from('conversations')
      .select('*')
      .eq('ad_id', adId)
      .eq('buyer_id', user.id)
      .eq('seller_id', sellerId)
      .single();

    if (existingConversation) {
      return existingConversation;
    }

    // Create new conversation
    const { data: newConversation, error: createError } = await this.supabase
      .from('conversations')
      .insert({
        ad_id: adId,
        buyer_id: user.id,
        seller_id: sellerId
      })
      .select()
      .single();

    if (createError) throw createError;
    return newConversation;
  }

  /**
   * Get all conversations for the current user
   */
  async getUserConversations() {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await this.supabase
      .rpc('get_user_conversations', { user_uuid: user.id });

    if (error) throw error;
    return data || [];
  }

  /**
   * Get messages for a specific conversation
   */
  async getConversationMessages(conversationId, limit = 50) {
    const { data, error } = await this.supabase
      .from('messages')
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true })
      .limit(limit);

    if (error) throw error;
    return data || [];
  }

  /**
   * Send a message in a conversation
   */
  async sendMessage(conversationId, message) {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await this.supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content: message.trim()
      })
      .select(`
        *,
        sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url)
      `)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Mark all messages in a conversation as read
   */
  async markConversationAsRead(conversationId) {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { error } = await this.supabase
      .rpc('mark_conversation_messages_read', {
        conversation_uuid: conversationId,
        user_uuid: user.id
      });

    if (error) throw error;
    
    // Notify listeners
    this._notifyListeners('messageRead', { conversationId });
    await this._updateUnreadCount();
  }

  /**
   * Get unread messages count
   */
  async getUnreadCount() {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) return 0;

    const { data, error } = await this.supabase
      .rpc('get_unread_messages_count', { user_uuid: user.id });

    if (error) {
      console.error('Error getting unread count:', error);
      return 0;
    }
    
    return data || 0;
  }

  /**
   * Subscribe to new messages in a conversation
   */
  subscribeToConversation(conversationId, callback) {
    if (this.messageSubscription) {
      this.supabase.removeChannel(this.messageSubscription);
    }

    this.messageSubscription = this.supabase
      .channel(`messages:${conversationId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        async (payload) => {
          // Fetch complete message with sender info
          const { data } = await this.supabase
            .from('messages')
            .select(`
              *,
              sender:profiles!messages_sender_id_fkey(id, full_name, avatar_url)
            `)
            .eq('id', payload.new.id)
            .single();

          if (data) {
            callback(data);
            this._notifyListeners('newMessage', data);
            await this._updateUnreadCount();
          }
        }
      )
      .subscribe();

    return () => {
      if (this.messageSubscription) {
        this.supabase.removeChannel(this.messageSubscription);
        this.messageSubscription = null;
      }
    };
  }

  /**
   * Subscribe to all user conversations for updates
   */
  subscribeToAllConversations(callback) {
    if (this.conversationSubscription) {
      this.supabase.removeChannel(this.conversationSubscription);
    }

    this.conversationSubscription = this.supabase
      .channel('all_messages')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages'
        },
        async (payload) => {
          callback(payload);
          this._notifyListeners('conversationUpdate', payload);
          await this._updateUnreadCount();
        }
      )
      .subscribe();

    return () => {
      if (this.conversationSubscription) {
        this.supabase.removeChannel(this.conversationSubscription);
        this.conversationSubscription = null;
      }
    };
  }

  /**
   * Add listener for messaging events
   */
  addEventListener(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event].push(callback);
    }
  }

  /**
   * Remove listener
   */
  removeEventListener(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Notify all listeners of an event
   */
  _notifyListeners(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => callback(data));
    }
  }

  /**
   * Update and broadcast unread count
   */
  async _updateUnreadCount() {
    const count = await this.getUnreadCount();
    this._notifyListeners('unreadCountUpdate', count);
  }

  /**
   * Cleanup subscriptions
   */
  cleanup() {
    if (this.messageSubscription) {
      this.supabase.removeChannel(this.messageSubscription);
      this.messageSubscription = null;
    }
    if (this.conversationSubscription) {
      this.supabase.removeChannel(this.conversationSubscription);
      this.conversationSubscription = null;
    }
  }
}

// Export singleton instance
export const messagingService = new MessagingService();

// Auto-initialize when imported
if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', () => {
    messagingService.init();
  });
}
