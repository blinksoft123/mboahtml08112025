/**
 * Advanced Messaging Features
 * Typing indicators, reactions, read receipts, message editing, archiving
 */

import { getSupabase } from '../config/supabase.js';

class AdvancedMessagingService {
    constructor() {
        this.supabase = null;
        this.typingTimeouts = {};
        this.typingListeners = {};
    }

    init() {
        this.supabase = getSupabase();
    }

    /**
     * Send typing indicator
     */
    async sendTypingIndicator(conversationId) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) return;

            // Broadcast typing status
            const channel = this.supabase.channel(`typing:${conversationId}`);
            await channel.send({
                type: 'broadcast',
                event: 'typing',
                payload: {
                    userId: user.id,
                    conversationId: conversationId,
                    isTyping: true,
                    timestamp: new Date().toISOString()
                }
            });

            // Clear previous timeout
            if (this.typingTimeouts[conversationId]) {
                clearTimeout(this.typingTimeouts[conversationId]);
            }

            // Auto-clear after 3 seconds
            this.typingTimeouts[conversationId] = setTimeout(() => {
                channel.send({
                    type: 'broadcast',
                    event: 'typing',
                    payload: {
                        userId: user.id,
                        conversationId: conversationId,
                        isTyping: false
                    }
                });
            }, 3000);
        } catch (error) {
            console.error('Error sending typing indicator:', error);
        }
    }

    /**
     * Subscribe to typing indicators
     */
    subscribeToTypingIndicators(conversationId, callback) {
        const channel = this.supabase.channel(`typing:${conversationId}`);
        
        this.typingListeners[conversationId] = channel.on('broadcast', { event: 'typing' }, (payload) => {
            callback(payload.payload);
        }).subscribe();

        return () => {
            if (this.typingListeners[conversationId]) {
                this.supabase.removeChannel(this.typingListeners[conversationId]);
                delete this.typingListeners[conversationId];
            }
        };
    }

    /**
     * Add reaction to a message
     */
    async addReaction(messageId, emoji) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Get existing reactions
            const { data: message } = await this.supabase
                .from('messages')
                .select('reactions')
                .eq('id', messageId)
                .single();

            const reactions = message?.reactions || {};
            if (!reactions[emoji]) {
                reactions[emoji] = [];
            }

            // Add user to reaction if not already there
            if (!reactions[emoji].includes(user.id)) {
                reactions[emoji].push(user.id);
            }

            // Update message with reactions
            const { data, error } = await this.supabase
                .from('messages')
                .update({ reactions })
                .eq('id', messageId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, reactions: data.reactions };
        } catch (error) {
            console.error('Error adding reaction:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Remove reaction from message
     */
    async removeReaction(messageId, emoji) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Get existing reactions
            const { data: message } = await this.supabase
                .from('messages')
                .select('reactions')
                .eq('id', messageId)
                .single();

            const reactions = message?.reactions || {};
            if (reactions[emoji]) {
                reactions[emoji] = reactions[emoji].filter(id => id !== user.id);
                if (reactions[emoji].length === 0) {
                    delete reactions[emoji];
                }
            }

            // Update message
            const { data, error } = await this.supabase
                .from('messages')
                .update({ reactions })
                .eq('id', messageId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, reactions: data.reactions };
        } catch (error) {
            console.error('Error removing reaction:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Edit message
     */
    async editMessage(messageId, newContent) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Verify message owner
            const { data: message } = await this.supabase
                .from('messages')
                .select('sender_id')
                .eq('id', messageId)
                .single();

            if (message.sender_id !== user.id) {
                throw new Error('You can only edit your own messages');
            }

            // Edit message (only within 5 minutes)
            const createdAt = new Date(message.created_at);
            const now = new Date();
            if (now - createdAt > 5 * 60 * 1000) {
                throw new Error('Messages can only be edited within 5 minutes');
            }

            const { data, error } = await this.supabase
                .from('messages')
                .update({
                    content: newContent,
                    is_edited: true,
                    edited_at: new Date().toISOString()
                })
                .eq('id', messageId)
                .select()
                .single();

            if (error) throw error;
            return { success: true, message: data };
        } catch (error) {
            console.error('Error editing message:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Delete message (soft delete for 1 hour, then hard delete)
     */
    async deleteMessage(messageId) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Verify message owner
            const { data: message } = await this.supabase
                .from('messages')
                .select('sender_id')
                .eq('id', messageId)
                .single();

            if (message.sender_id !== user.id) {
                throw new Error('You can only delete your own messages');
            }

            // Soft delete
            const { data, error } = await this.supabase
                .from('messages')
                .update({
                    content: '[Message deleted]',
                    is_deleted: true,
                    deleted_at: new Date().toISOString()
                })
                .eq('id', messageId)
                .select()
                .single();

            if (error) throw error;

            // Schedule hard delete after 1 hour
            setTimeout(async () => {
                await this.supabase
                    .from('messages')
                    .delete()
                    .eq('id', messageId);
            }, 60 * 60 * 1000);

            return { success: true };
        } catch (error) {
            console.error('Error deleting message:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Mark message as read with timestamp
     */
    async markMessageAsRead(messageId) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Insert read receipt
            const { error } = await this.supabase
                .from('message_read_receipts')
                .insert({
                    message_id: messageId,
                    user_id: user.id,
                    read_at: new Date().toISOString()
                })
                .on('*', (payload) => {
                    // Optional: broadcast read receipt to other users
                });

            if (error && !error.message.includes('duplicate')) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error marking message as read:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get read receipts for a message
     */
    async getReadReceipts(messageId) {
        try {
            this.init();

            const { data, error } = await this.supabase
                .from('message_read_receipts')
                .select('user_id, read_at, profiles(id, full_name, avatar_url)')
                .eq('message_id', messageId)
                .order('read_at', { ascending: true });

            if (error) throw error;
            return { success: true, receipts: data || [] };
        } catch (error) {
            console.error('Error getting read receipts:', error);
            return { success: false, receipts: [], error: error.message };
        }
    }

    /**
     * Archive conversation
     */
    async archiveConversation(conversationId) {
        try {
            this.init();

            const { error } = await this.supabase
                .from('conversations')
                .update({ is_archived: true })
                .eq('id', conversationId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error archiving conversation:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Unarchive conversation
     */
    async unarchiveConversation(conversationId) {
        try {
            this.init();

            const { error } = await this.supabase
                .from('conversations')
                .update({ is_archived: false })
                .eq('id', conversationId);

            if (error) throw error;
            return { success: true };
        } catch (error) {
            console.error('Error unarchiving conversation:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Get archived conversations
     */
    async getArchivedConversations() {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            const { data, error } = await this.supabase
                .from('conversations')
                .select('*')
                .or(`buyer_id.eq.${user.id},seller_id.eq.${user.id}`)
                .eq('is_archived', true)
                .order('updated_at', { ascending: false });

            if (error) throw error;
            return { success: true, conversations: data || [] };
        } catch (error) {
            console.error('Error getting archived conversations:', error);
            return { success: false, conversations: [], error: error.message };
        }
    }

    /**
     * Share file/image in conversation
     */
    async shareFile(conversationId, file) {
        try {
            this.init();
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) throw new Error('User not authenticated');

            // Upload file to storage
            const fileName = `${conversationId}/${Date.now()}_${file.name}`;
            const { data: uploadData, error: uploadError } = await this.supabase
                .storage
                .from('message-files')
                .upload(fileName, file);

            if (uploadError) throw uploadError;

            // Get public URL
            const { data: urlData } = this.supabase
                .storage
                .from('message-files')
                .getPublicUrl(fileName);

            // Create message with file
            const { data: message, error: messageError } = await this.supabase
                .from('messages')
                .insert({
                    conversation_id: conversationId,
                    sender_id: user.id,
                    content: `[File shared: ${file.name}]`,
                    file_url: urlData.publicUrl,
                    file_type: file.type,
                    file_size: file.size
                })
                .select()
                .single();

            if (messageError) throw messageError;
            return { success: true, message };
        } catch (error) {
            console.error('Error sharing file:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * Search messages in conversation
     */
    async searchMessages(conversationId, query) {
        try {
            this.init();

            const { data, error } = await this.supabase
                .from('messages')
                .select('*')
                .eq('conversation_id', conversationId)
                .ilike('content', `%${query}%`)
                .order('created_at', { ascending: false })
                .limit(20);

            if (error) throw error;
            return { success: true, messages: data || [] };
        } catch (error) {
            console.error('Error searching messages:', error);
            return { success: false, messages: [], error: error.message };
        }
    }
}

// Singleton instance
const advancedMessagingService = new AdvancedMessagingService();

export { advancedMessagingService };
