/**
 * Chat Component
 * Manages the real-time chat interface
 */

import { messagingService } from '../lib/messaging.js';
import { getSupabase } from '../config/supabase.js';

class ChatComponent {
  constructor() {
    this.currentConversationId = null;
    this.currentUser = null;
    this.conversations = [];
    this.unsubscribeConversation = null;
    this.unsubscribeAll = null;
    this.isInitialized = false;
  }

  async init() {
    if (this.isInitialized) return;

    try {
      // Get current user
      const supabase = getSupabase();
      console.log('Checking authentication...');
      const { data: { session }, error } = await supabase.auth.getSession();
      
      console.log('Session:', session);
      console.log('Error:', error);
      
      if (!session || error) {
        console.error('No active session, redirecting to login', error);
        // Redirect to login from pages/ directory
        window.location.href = '../public/login.html';
        return;
      }
      
      const user = session.user;
      console.log('Authenticated user:', user.email);

      this.currentUser = user;
      this.isInitialized = true;

      // Initialize UI
      this.initializeElements();
      this.attachEventListeners();
      
      // Load conversations
      await this.loadConversations();

      // Subscribe to all conversations for updates
      this.subscribeToAllConversations();

      // Check for conversation ID in URL
      const urlParams = new URLSearchParams(window.location.search);
      const conversationId = urlParams.get('conversation');
      if (conversationId) {
        await this.openConversation(conversationId);
      }

    } catch (error) {
      console.error('Error initializing chat:', error);
      this.showError('Erreur lors de l\'initialisation de la messagerie');
    }
  }

  initializeElements() {
    this.elements = {
      conversationsList: document.getElementById('conversationsList'),
      searchInput: document.getElementById('searchConversations'),
      emptyState: document.getElementById('emptyState'),
      chatContainer: document.getElementById('chatContainer'),
      chatUserAvatar: document.getElementById('chatUserAvatar'),
      chatUserName: document.getElementById('chatUserName'),
      chatAdTitle: document.getElementById('chatAdTitle'),
      messagesArea: document.getElementById('messagesArea'),
      messageForm: document.getElementById('messageForm'),
      messageInput: document.getElementById('messageInput'),
      sendBtn: document.getElementById('sendBtn'),
      charCount: document.getElementById('charCount'),
      closeChatBtn: document.getElementById('closeChatBtn')
    };
  }

  attachEventListeners() {
    // Search conversations
    this.elements.searchInput?.addEventListener('input', (e) => {
      this.filterConversations(e.target.value);
    });

    // Send message
    this.elements.messageForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      this.sendMessage();
    });

    // Auto-expand textarea
    this.elements.messageInput?.addEventListener('input', (e) => {
      this.updateCharCount();
      this.autoExpandTextarea(e.target);
    });

    // Handle Enter key (send message)
    this.elements.messageInput?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.sendMessage();
      }
    });

    // Close chat
    this.elements.closeChatBtn?.addEventListener('click', () => {
      this.closeChat();
    });
  }

  async loadConversations() {
    try {
      this.conversations = await messagingService.getUserConversations();
      this.renderConversations();
    } catch (error) {
      console.error('Error loading conversations:', error);
      this.showError('Erreur lors du chargement des conversations');
    }
  }

  renderConversations(filter = '') {
    const filteredConversations = this.conversations.filter(conv => {
      if (!filter) return true;
      const searchTerm = filter.toLowerCase();
      return (
        conv.other_user_name?.toLowerCase().includes(searchTerm) ||
        conv.ad_title?.toLowerCase().includes(searchTerm) ||
        conv.last_message?.toLowerCase().includes(searchTerm)
      );
    });

    if (filteredConversations.length === 0) {
      this.elements.conversationsList.innerHTML = `
        <div class="empty-conversations">
          <i class="fas fa-inbox"></i>
          <p>Aucune conversation</p>
        </div>
      `;
      return;
    }

    this.elements.conversationsList.innerHTML = filteredConversations
      .map(conv => this.createConversationElement(conv))
      .join('');

    // Attach click listeners
    this.elements.conversationsList.querySelectorAll('.conversation-item').forEach(item => {
      item.addEventListener('click', () => {
        const conversationId = item.dataset.conversationId;
        this.openConversation(conversationId);
      });
    });
  }

  createConversationElement(conv) {
    const isActive = conv.conversation_id === this.currentConversationId;
    const timeAgo = this.formatTimeAgo(conv.last_message_time);
    const avatar = conv.other_user_avatar || '../assets/images/default-avatar.png';

    return `
      <div class="conversation-item ${isActive ? 'active' : ''}" data-conversation-id="${conv.conversation_id}">
        <img src="${avatar}" alt="${conv.other_user_name}" class="conversation-avatar">
        <div class="conversation-info">
          <div class="conversation-header">
            <h4>${conv.other_user_name || 'Utilisateur'}</h4>
            <span class="conversation-time">${timeAgo}</span>
          </div>
          <p class="conversation-ad">${conv.ad_title || ''}</p>
          <p class="conversation-last-message ${conv.unread_count > 0 ? 'unread' : ''}">
            ${conv.last_message || 'Aucun message'}
          </p>
        </div>
        ${conv.unread_count > 0 ? `<span class="unread-badge">${conv.unread_count}</span>` : ''}
      </div>
    `;
  }

  async openConversation(conversationId) {
    try {
      // Unsubscribe from previous conversation
      if (this.unsubscribeConversation) {
        this.unsubscribeConversation();
      }

      this.currentConversationId = conversationId;

      // Find conversation details
      const conversation = this.conversations.find(c => c.conversation_id === conversationId);
      if (!conversation) return;

      // Update UI
      this.elements.emptyState.style.display = 'none';
      this.elements.chatContainer.style.display = 'flex';

      // Update header
      const avatar = conversation.other_user_avatar || '../assets/images/default-avatar.png';
      this.elements.chatUserAvatar.src = avatar;
      this.elements.chatUserName.textContent = conversation.other_user_name || 'Utilisateur';
      this.elements.chatAdTitle.innerHTML = `
        <i class="fas fa-tag"></i> ${conversation.ad_title || ''}
      `;

      // Update active state in list
      this.renderConversations();

      // Load messages
      await this.loadMessages(conversationId);

      // Mark as read
      await messagingService.markConversationAsRead(conversationId);

      // Subscribe to new messages
      this.unsubscribeConversation = messagingService.subscribeToConversation(
        conversationId,
        (message) => this.handleNewMessage(message)
      );

      // Focus input
      this.elements.messageInput.focus();

    } catch (error) {
      console.error('Error opening conversation:', error);
      this.showError('Erreur lors de l\'ouverture de la conversation');
    }
  }

  async loadMessages(conversationId) {
    try {
      const messages = await messagingService.getConversationMessages(conversationId);
      this.renderMessages(messages);
      this.scrollToBottom();
    } catch (error) {
      console.error('Error loading messages:', error);
      this.showError('Erreur lors du chargement des messages');
    }
  }

  renderMessages(messages) {
    if (messages.length === 0) {
      this.elements.messagesArea.innerHTML = `
        <div class="no-messages">
          <i class="fas fa-comments"></i>
          <p>Aucun message. Commencez la conversation !</p>
        </div>
      `;
      return;
    }

    this.elements.messagesArea.innerHTML = messages
      .map(msg => this.createMessageElement(msg))
      .join('');
  }

  createMessageElement(message) {
    const isOwn = message.sender_id === this.currentUser.id;
    const time = this.formatMessageTime(message.created_at);
    const avatar = message.sender?.avatar_url || '../assets/images/default-avatar.png';

    return `
      <div class="message ${isOwn ? 'message-own' : 'message-other'}">
        ${!isOwn ? `<img src="${avatar}" alt="${message.sender?.full_name}" class="message-avatar">` : ''}
        <div class="message-content">
          <div class="message-bubble">
            <p>${this.escapeHtml(message.content)}</p>
          </div>
          <span class="message-time">${time}</span>
        </div>
      </div>
    `;
  }

  handleNewMessage(message) {
    // Only add if it's for current conversation
    if (message.conversation_id !== this.currentConversationId) {
      // Reload conversations to update list
      this.loadConversations();
      return;
    }

    // Don't duplicate if it's our own message (already added optimistically)
    if (message.sender_id === this.currentUser.id) {
      return;
    }

    // Add new message to UI
    const messageHtml = this.createMessageElement(message);
    this.elements.messagesArea.insertAdjacentHTML('beforeend', messageHtml);
    this.scrollToBottom();

    // Mark as read
    messagingService.markConversationAsRead(this.currentConversationId);

    // Play notification sound (optional)
    this.playNotificationSound();
  }

  async sendMessage() {
    const message = this.elements.messageInput.value.trim();
    if (!message || !this.currentConversationId) return;

    try {
      // Disable input
      this.elements.messageInput.disabled = true;
      this.elements.sendBtn.disabled = true;

      // Send message
      const sentMessage = await messagingService.sendMessage(
        this.currentConversationId,
        message
      );

      // Add to UI optimistically
      const messageHtml = this.createMessageElement(sentMessage);
      this.elements.messagesArea.insertAdjacentHTML('beforeend', messageHtml);
      this.scrollToBottom();

      // Clear input
      this.elements.messageInput.value = '';
      this.updateCharCount();
      this.autoExpandTextarea(this.elements.messageInput);

      // Reload conversations to update last message
      await this.loadConversations();

    } catch (error) {
      console.error('Error sending message:', error);
      this.showError('Erreur lors de l\'envoi du message');
    } finally {
      this.elements.messageInput.disabled = false;
      this.elements.sendBtn.disabled = false;
      this.elements.messageInput.focus();
    }
  }

  closeChat() {
    this.currentConversationId = null;
    if (this.unsubscribeConversation) {
      this.unsubscribeConversation();
      this.unsubscribeConversation = null;
    }
    this.elements.chatContainer.style.display = 'none';
    this.elements.emptyState.style.display = 'flex';
    this.renderConversations();
  }

  subscribeToAllConversations() {
    this.unsubscribeAll = messagingService.subscribeToAllConversations(async () => {
      await this.loadConversations();
    });
  }

  filterConversations(query) {
    this.renderConversations(query);
  }

  updateCharCount() {
    const length = this.elements.messageInput.value.length;
    this.elements.charCount.textContent = `${length}/1000`;
  }

  autoExpandTextarea(textarea) {
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 150) + 'px';
  }

  scrollToBottom() {
    if (this.elements.messagesArea) {
      this.elements.messagesArea.scrollTop = this.elements.messagesArea.scrollHeight;
    }
  }

  formatTimeAgo(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 1) return `${days}j`;
    if (days === 1) return 'Hier';
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return 'À l\'instant';
  }

  formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  playNotificationSound() {
    // Optional: play a subtle notification sound
    try {
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBTGH0fPTgjMGHm7A7+OZPQ0PVa7n77BqIAY3jtjy0YM0Bh9rvu/kmkUNElmy5+6mWBQKR5/f87xsIQUxh9Hz04IzBh5uwO/jmT0ND1Wu5++wahEGN47Y8tGDNAYea77v5JpFDRJZsufuplgUCkef3/O8bCEFMYfR89OCMwYebsDv45k9DQ9Vruvm');
      audio.volume = 0.3;
      audio.play().catch(() => {});
    } catch (e) {
      // Ignore errors
    }
  }

  showError(message) {
    // Simple error notification
    const notification = document.createElement('div');
    notification.className = 'error-notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.remove();
    }, 3000);
  }

  cleanup() {
    if (this.unsubscribeConversation) {
      this.unsubscribeConversation();
    }
    if (this.unsubscribeAll) {
      this.unsubscribeAll();
    }
    messagingService.cleanup();
  }
}

// Initialize chat component
const chatComponent = new ChatComponent();

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => chatComponent.init());
} else {
  chatComponent.init();
}

// Cleanup on page unload
window.addEventListener('beforeunload', () => {
  chatComponent.cleanup();
});

export default chatComponent;
