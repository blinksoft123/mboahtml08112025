/**
 * Services Export
 * Centralized export for all services
 */

export { getSupabase, initSupabase, config } from '../config/supabase.js';
export { adsService } from './ads.js';
export { categoriesService } from './categories.js';
export { favoritesService } from './favorites.js';
export { reviewsService } from './reviews.js';
export { profilesService } from './profiles.js';
export { messagingService } from './messaging.js';
export { storageService } from './storage.js';
export { searchService } from './search.js';
export { notificationsService } from './notifications.js';
export { performanceService } from './performance.js';
export { paymentsService } from './payments.js';
export { locationService } from './location.js';
export { advancedMessagingService } from './messaging-advanced.js';

// Auth service (keep existing)
// Import auth functions from auth.js when needed
