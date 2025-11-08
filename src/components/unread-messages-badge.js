/**
 * Unread Messages Badge Component
 * Displays unread message count in navigation
 */

import { messagingService } from '../lib/messaging.js';
import { getSupabase } from '../config/supabase.js';

class UnreadMessagesBadge {
  constructor() {
    this.badge = null;
    this.isInitialized = false;
    this.updateInterval = null;
  }

  async init() {
    if (this.isInitialized) return;

    try {
      // Check if user is authenticated
      const supabase = getSupabase();
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      // Initialize messaging service
      messagingService.init();
      
      // Create badge element
      this.createBadge();
      
      // Initial update
      await this.updateBadge();
      
      // Listen for unread count updates
      messagingService.addEventListener('unreadCountUpdate', (count) => {
        this.displayCount(count);
      });

      // Poll for updates every 30 seconds
      this.updateInterval = setInterval(() => {
        this.updateBadge();
      }, 30000);

      this.isInitialized = true;

    } catch (error) {
      console.error('Error initializing unread messages badge:', error);
    }
  }

  createBadge() {
    // Find the messages link in navigation
    const messagesLink = document.querySelector('a[href*="messages.html"]');
    if (!messagesLink) return;

    // Make link position relative for badge positioning
    messagesLink.style.position = 'relative';

    // Create badge element
    this.badge = document.createElement('span');
    this.badge.className = 'messages-badge';
    this.badge.style.display = 'none';
    messagesLink.appendChild(this.badge);
  }

  async updateBadge() {
    try {
      const count = await messagingService.getUnreadCount();
      this.displayCount(count);
    } catch (error) {
      console.error('Error updating unread messages badge:', error);
    }
  }

  displayCount(count) {
    if (!this.badge) return;

    if (count > 0) {
      this.badge.textContent = count > 99 ? '99+' : count;
      this.badge.style.display = 'block';
    } else {
      this.badge.style.display = 'none';
    }
  }

  destroy() {
    if (this.updateInterval) {
      clearInterval(this.updateInterval);
      this.updateInterval = null;
    }
    if (this.badge) {
      this.badge.remove();
      this.badge = null;
    }
    this.isInitialized = false;
  }
}

// Export singleton instance
export const unreadMessagesBadge = new UnreadMessagesBadge();

// Auto-initialize when DOM is ready
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      unreadMessagesBadge.init();
    });
  } else {
    unreadMessagesBadge.init();
  }

  // Cleanup on page unload
  window.addEventListener('beforeunload', () => {
    unreadMessagesBadge.destroy();
  });
}
