// Dashboard Authentication & User Profile
// Protects dashboard pages and loads user information

// =============================================
// CONFIGURATION
// =============================================
const SUPABASE_URL = 'https://hmkcidlhlmdwalgjtwcd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhta2NpZGxobG1kd2FsZ2p0d2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTY5ODEsImV4cCI6MjA3Nzc3Mjk4MX0.rJ3J3-uV80fpRNGB5hhUlY5C26r9d6EZyaF_nDDV494';

// Initialize Supabase client
const { createClient } = window.supabase;
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// =============================================
// USER AUTHENTICATION & PROFILE
// =============================================

let currentUser = null;
let currentProfile = null;

// Check if user is authenticated
async function checkAuth() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;
    
    if (!user) {
      // Not authenticated, redirect to login
      window.location.href = 'login.html';
      return null;
    }
    
    currentUser = user;
    return user;
  } catch (error) {
    console.error('Auth error:', error);
    window.location.href = 'login.html';
    return null;
  }
}

// Get user profile from database
async function getUserProfile(userId) {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    
    currentProfile = data;
    return data;
  } catch (error) {
    console.error('Profile error:', error);
    // Profile might not exist yet, return basic user info
    return {
      id: currentUser.id,
      full_name: currentUser.user_metadata?.full_name || 'Utilisateur',
      email: currentUser.email,
      avatar_url: currentUser.user_metadata?.avatar_url || null,
      created_at: currentUser.created_at
    };
  }
}

// Update profile in UI
function updateProfileUI(user, profile) {
  // Update user name
  const userNameElements = document.querySelectorAll('[data-user-name]');
  userNameElements.forEach(el => {
    el.textContent = profile.full_name || user.email.split('@')[0];
  });
  
  // Update user email
  const userEmailElements = document.querySelectorAll('[data-user-email]');
  userEmailElements.forEach(el => {
    el.textContent = user.email;
  });
  
  // Update avatar
  const avatarElements = document.querySelectorAll('[data-user-avatar]');
  avatarElements.forEach(el => {
    if (profile.avatar_url) {
      el.src = profile.avatar_url;
    } else {
      // Use initials as fallback
      const initials = getInitials(profile.full_name || user.email);
      el.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(initials)}&background=006B50&color=fff&size=200`;
    }
  });
  
  // Update rating if exists
  const ratingElements = document.querySelectorAll('[data-user-rating]');
  ratingElements.forEach(el => {
    el.textContent = profile.rating || '0.00';
  });
  
  // Update total reviews
  const reviewsElements = document.querySelectorAll('[data-user-reviews]');
  reviewsElements.forEach(el => {
    el.textContent = profile.total_reviews || '0';
  });
  
  // Update badges
  if (profile.is_verified) {
    document.querySelectorAll('[data-verified-badge]').forEach(el => {
      el.classList.remove('hidden');
    });
  }
  
  if (profile.is_premium) {
    document.querySelectorAll('[data-premium-badge]').forEach(el => {
      el.classList.remove('hidden');
    });
  }
}

// Get user initials
function getInitials(name) {
  if (!name) return 'U';
  const parts = name.split(' ');
  if (parts.length >= 2) {
    return parts[0][0] + parts[1][0];
  }
  return name.substring(0, 2).toUpperCase();
}

// =============================================
// LOGOUT FUNCTIONALITY
// =============================================

async function logout() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) throw error;
    
    // Clear local data
    currentUser = null;
    currentProfile = null;
    
    // Show notification
    showNotification('Déconnexion réussie', 'success');
    
    // Redirect to home
    setTimeout(() => {
      window.location.href = 'home.html';
    }, 1000);
  } catch (error) {
    console.error('Logout error:', error);
    showNotification('Erreur lors de la déconnexion', 'error');
  }
}

// =============================================
// UTILITY FUNCTIONS
// =============================================

// Show notification
function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  notification.className = `fixed top-4 right-4 z-50 px-6 py-4 rounded-lg shadow-lg transition-all duration-300 ${
    type === 'success' ? 'bg-green-500 text-white' :
    type === 'error' ? 'bg-red-500 text-white' :
    type === 'warning' ? 'bg-yellow-500 text-white' :
    'bg-blue-500 text-white'
  }`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

// Format date
function formatDate(dateString) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(date);
}

// Format price
function formatPrice(price, currency = 'XAF') {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0
  }).format(price);
}

// =============================================
// LOAD USER DATA ON PAGE LOAD
// =============================================

document.addEventListener('DOMContentLoaded', async () => {
  // Check authentication
  const user = await checkAuth();
  
  if (!user) {
    return; // Will redirect to login
  }
  
  // Get user profile
  const profile = await getUserProfile(user.id);
  
  // Update UI with user data
  updateProfileUI(user, profile);
  
  // Setup logout buttons
  const logoutButtons = document.querySelectorAll('[data-auth="logout"]');
  logoutButtons.forEach(button => {
    button.addEventListener('click', async (e) => {
      e.preventDefault();
      await logout();
    });
  });
  
  // Listen for auth state changes
  supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event);
    
    if (event === 'SIGNED_OUT') {
      window.location.href = 'home.html';
    } else if (event === 'TOKEN_REFRESHED') {
      console.log('Token refreshed');
    }
  });
});

// =============================================
// EXPORT FOR USE IN OTHER SCRIPTS
// =============================================

window.dashboardAuth = {
  currentUser,
  currentProfile,
  getUserProfile,
  logout,
  formatDate,
  formatPrice,
  supabase
};
