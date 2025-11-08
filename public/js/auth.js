/**
 * Authentication Module - Production Version (CLEANED)
 * Email/password authentication only
 */

const SUPABASE_URL = 'https://hmkcidlhlmdwalgjtwcd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhta2NpZGxobG1kd2FsZ2p0d2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIxOTY5ODEsImV4cCI6MjA3Nzc3Mjk4MX0.rJ3J3-uV80fpRNGB5hhUlY5C26r9d6EZyaF_nDDV494';

let supabase = null;

function initSupabase() {
  if (supabase) return supabase;
  if (!window.supabase) throw new Error('Supabase CDN not loaded');
  supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  return supabase;
}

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

// Show loading state
function setLoading(button, isLoading) {
  if (isLoading) {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.innerHTML = `
      <svg class="animate-spin h-5 w-5 text-white mx-auto" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
    `;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText;
  }
}

// Validate email
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Validate password strength
function isStrongPassword(password) {
  return password.length >= 8;
}

// REGISTER
async function registerWithEmail(email, password, fullName, phone, confirmPassword) {
  try {
    if (!email || !password || !fullName || !phone || !confirmPassword) {
      throw new Error('Tous les champs sont requis');
    }
    
    if (!isValidEmail(email)) {
      throw new Error('Adresse email invalide');
    }
    
    if (!isStrongPassword(password)) {
      throw new Error('Le mot de passe doit contenir au moins 8 caractères');
    }
    
    if (password !== confirmPassword) {
      throw new Error('Les mots de passe ne correspondent pas');
    }
    
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 9) {
      throw new Error('Numéro de téléphone invalide');
    }
    
    const sb = initSupabase();
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone }
      }
    });
    
    if (error) throw error;
    
    showNotification('Inscription réussie ! Vérifiez votre email.', 'success');
    setTimeout(() => window.location.href = 'login.html', 2000);
    
    return { success: true, data };
  } catch (error) {
    showNotification(error.message, 'error');
    return { success: false, error };
  }
}

// LOGIN
async function loginWithEmail(email, password) {
  try {
    if (!email || !password) {
      throw new Error('Email et mot de passe requis');
    }
    
    if (!isValidEmail(email)) {
      throw new Error('Adresse email invalide');
    }
    
    const sb = initSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    
    if (error) throw error;
    
    showNotification('Connexion réussie !', 'success');
    setTimeout(() => window.location.href = 'dashboard.html', 1000);
    
    return { success: true, data };
  } catch (error) {
    showNotification(error.message, 'error');
    return { success: false, error };
  }
}

// LOGOUT
async function logout() {
  try {
    const sb = initSupabase();
    const { error } = await sb.auth.signOut();
    
    if (error) throw error;
    
    showNotification('Déconnexion réussie', 'success');
    setTimeout(() => window.location.href = 'home.html', 1000);
    
    return { success: true };
  } catch (error) {
    showNotification(error.message, 'error');
    return { success: false, error };
  }
}

// Get current user
async function getCurrentUser() {
  try {
    const sb = initSupabase();
    const { data: { user }, error } = await sb.auth.getUser();
    if (error) throw error;
    return { success: true, user };
  } catch (error) {
    return { success: false, error, user: null };
  }
}

// Get user profile
async function getUserProfile(userId) {
  try {
    const sb = initSupabase();
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (error) throw error;
    return { success: true, profile: data };
  } catch (error) {
    return { success: false, error, profile: null };
  }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  try {
    initSupabase();
  } catch (err) {
    console.error('Auth init error:', err);
  }
  
  // Register form
  const registerForm = document.getElementById('register-form');
  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = registerForm.querySelector('button[type="submit"]');
      setLoading(btn, true);
      
      await registerWithEmail(
        document.getElementById('email').value.trim(),
        document.getElementById('password').value,
        document.getElementById('full-name').value.trim(),
        document.getElementById('phone').value.trim(),
        document.getElementById('confirm-password').value
      );
      
      setLoading(btn, false);
    });
  }
  
  // Login form
  const loginForm = document.getElementById('login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type="submit"]');
      setLoading(btn, true);
      
      await loginWithEmail(
        document.getElementById('email').value.trim(),
        document.getElementById('password').value
      );
      
      setLoading(btn, false);
    });
  }
  
  // Logout buttons
  document.querySelectorAll('[data-auth="logout"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  });
  
  // Password visibility toggle
  document.querySelectorAll('[data-toggle-password]').forEach(btn => {
    btn.addEventListener('click', () => {
      const input = document.getElementById(btn.dataset.togglePassword);
      const icon = btn.querySelector('.material-symbols-outlined');
      
      if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = 'visibility_off';
      } else {
        input.type = 'password';
        icon.textContent = 'visibility';
      }
    });
  });
});

// Export
window.auth = {
  registerWithEmail,
  loginWithEmail,
  logout,
  getCurrentUser,
  getUserProfile,
  initSupabase
};
