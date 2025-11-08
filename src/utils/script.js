/**
 * MBOA PLACE - Script JavaScript Principal
 * Gère l'interactivité du site
 */

// ============================================
// 1. NAVIGATION MOBILE
// ============================================

// Toggle mobile menu
const mobileMenuButton = document.querySelector('[data-mobile-menu-button]');
const mobileMenu = document.querySelector('[data-mobile-menu]');

if (mobileMenuButton && mobileMenu) {
    mobileMenuButton.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
        const isExpanded = mobileMenu.classList.contains('hidden') ? 'false' : 'true';
        mobileMenuButton.setAttribute('aria-expanded', isExpanded);
    });
}

// Close mobile menu when clicking outside
document.addEventListener('click', (e) => {
    if (mobileMenu && !mobileMenu.contains(e.target) && !mobileMenuButton?.contains(e.target)) {
        mobileMenu?.classList.add('hidden');
    }
});

// ============================================
// 2. TOGGLE PASSWORD VISIBILITY
// ============================================

document.querySelectorAll('[data-toggle-password]').forEach(button => {
    button.addEventListener('click', () => {
        const targetId = button.getAttribute('data-toggle-password');
        const input = document.getElementById(targetId);
        const icon = button.querySelector('.material-symbols-outlined');
        
        if (input.type === 'password') {
            input.type = 'text';
            icon.textContent = 'visibility_off';
        } else {
            input.type = 'password';
            icon.textContent = 'visibility';
        }
    });
});

// ============================================
// 3. FORM VALIDATION
// ============================================

// Validation email
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Validation téléphone (format Cameroun)
function validatePhone(phone) {
    const re = /^(\+237|237)?[26]\d{8}$/;
    return re.test(phone.replace(/\s/g, ''));
}

// Validation password (min 8 caractères)
function validatePassword(password) {
    return password.length >= 8;
}

// Form submit handlers
document.querySelectorAll('form[data-validate]').forEach(form => {
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isValid = true;
        const errors = [];
        
        // Email validation
        const emailInput = form.querySelector('input[type="email"]');
        if (emailInput && !validateEmail(emailInput.value)) {
            isValid = false;
            errors.push('Email invalide');
            showFieldError(emailInput, 'Email invalide');
        }
        
        // Phone validation
        const phoneInput = form.querySelector('input[type="tel"]');
        if (phoneInput && phoneInput.value && !validatePhone(phoneInput.value)) {
            isValid = false;
            errors.push('Numéro de téléphone invalide');
            showFieldError(phoneInput, 'Format: +237 6XX XX XX XX');
        }
        
        // Password validation
        const passwordInput = form.querySelector('input[type="password"][name="password"]');
        if (passwordInput && !validatePassword(passwordInput.value)) {
            isValid = false;
            errors.push('Le mot de passe doit contenir au moins 8 caractères');
            showFieldError(passwordInput, 'Minimum 8 caractères');
        }
        
        // Confirm password
        const confirmPasswordInput = form.querySelector('input[name="confirm-password"]');
        if (confirmPasswordInput && passwordInput && confirmPasswordInput.value !== passwordInput.value) {
            isValid = false;
            errors.push('Les mots de passe ne correspondent pas');
            showFieldError(confirmPasswordInput, 'Les mots de passe ne correspondent pas');
        }
        
        if (isValid) {
            // Simulate form submission
            showNotification('Succès ! Redirection en cours...', 'success');
            setTimeout(() => {
                // form.submit(); // Uncomment when backend is ready
            }, 1500);
        } else {
            showNotification(errors[0], 'error');
        }
    });
});

// Show field error
function showFieldError(input, message) {
    input.classList.add('border-red-500');
    
    // Remove existing error
    const existingError = input.parentElement.querySelector('.field-error');
    if (existingError) existingError.remove();
    
    // Add error message
    const errorDiv = document.createElement('p');
    errorDiv.className = 'field-error text-red-500 text-xs mt-1';
    errorDiv.textContent = message;
    input.parentElement.appendChild(errorDiv);
    
    // Remove error on input
    input.addEventListener('input', () => {
        input.classList.remove('border-red-500');
        errorDiv.remove();
    }, { once: true });
}

// ============================================
// 4. NOTIFICATIONS / TOASTS
// ============================================

function showNotification(message, type = 'info') {
    const container = document.getElementById('notification-container') || createNotificationContainer();
    
    const notification = document.createElement('div');
    notification.className = `notification transform transition-all duration-300 translate-x-full mb-4 p-4 rounded-lg shadow-lg flex items-center gap-3 ${
        type === 'success' ? 'bg-green-500' :
        type === 'error' ? 'bg-red-500' :
        type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
    } text-white`;
    
    notification.innerHTML = `
        <span class="material-symbols-outlined">${
            type === 'success' ? 'check_circle' :
            type === 'error' ? 'error' :
            type === 'warning' ? 'warning' : 'info'
        }</span>
        <span class="flex-1">${message}</span>
        <button onclick="this.parentElement.remove()" class="hover:bg-white/20 rounded p-1">
            <span class="material-symbols-outlined text-sm">close</span>
        </button>
    `;
    
    container.appendChild(notification);
    
    // Animate in
    setTimeout(() => notification.classList.remove('translate-x-full'), 100);
    
    // Auto remove after 5s
    setTimeout(() => {
        notification.classList.add('translate-x-full');
        setTimeout(() => notification.remove(), 300);
    }, 5000);
}

function createNotificationContainer() {
    const container = document.createElement('div');
    container.id = 'notification-container';
    container.className = 'fixed top-4 right-4 z-[9999] max-w-md';
    document.body.appendChild(container);
    return container;
}

// ============================================
// 5. MODALS
// ============================================

// Open modal
window.openModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        
        // Focus trap
        const focusableElements = modal.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (focusableElements.length > 0) {
            focusableElements[0].focus();
        }
    }
};

// Close modal
window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = '';
    }
};

// Close modal on backdrop click
document.querySelectorAll('[data-modal]').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal(modal.id);
        }
    });
});

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('[data-modal]:not(.hidden)').forEach(modal => {
            closeModal(modal.id);
        });
    }
});

// ============================================
// 6. TABS
// ============================================

document.querySelectorAll('[data-tab]').forEach(tab => {
    tab.addEventListener('click', () => {
        const targetId = tab.getAttribute('data-tab');
        const tabGroup = tab.getAttribute('data-tab-group');
        
        // Hide all tab contents in group
        document.querySelectorAll(`[data-tab-content][data-tab-group="${tabGroup}"]`).forEach(content => {
            content.classList.add('hidden');
        });
        
        // Remove active state from all tabs
        document.querySelectorAll(`[data-tab][data-tab-group="${tabGroup}"]`).forEach(t => {
            t.classList.remove('border-primary', 'text-primary');
            t.classList.add('text-gray-600');
        });
        
        // Show target content
        const targetContent = document.getElementById(targetId);
        if (targetContent) {
            targetContent.classList.remove('hidden');
        }
        
        // Add active state to clicked tab
        tab.classList.add('border-primary', 'text-primary');
        tab.classList.remove('text-gray-600');
    });
});

// ============================================
// 7. FILTERS & SEARCH
// ============================================

// Debounce function
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Search functionality
const searchInputs = document.querySelectorAll('[data-search]');
searchInputs.forEach(input => {
    input.addEventListener('input', debounce((e) => {
        const searchTerm = e.target.value.toLowerCase();
        const targetSelector = input.getAttribute('data-search');
        const items = document.querySelectorAll(targetSelector);
        
        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            if (text.includes(searchTerm)) {
                item.style.display = '';
            } else {
                item.style.display = 'none';
            }
        });
    }, 300));
});

// ============================================
// 8. FAVORITES / WISHLIST
// ============================================

let favorites = JSON.parse(localStorage.getItem('mboa_favorites') || '[]');

// Toggle favorite
window.toggleFavorite = function(itemId) {
    const index = favorites.indexOf(itemId);
    
    if (index > -1) {
        favorites.splice(index, 1);
        showNotification('Retiré des favoris', 'info');
    } else {
        favorites.push(itemId);
        showNotification('Ajouté aux favoris', 'success');
    }
    
    localStorage.setItem('mboa_favorites', JSON.stringify(favorites));
    updateFavoriteButtons();
};

// Update favorite button states
function updateFavoriteButtons() {
    document.querySelectorAll('[data-favorite]').forEach(button => {
        const itemId = button.getAttribute('data-favorite');
        const icon = button.querySelector('.material-symbols-outlined');
        
        if (favorites.includes(itemId)) {
            icon.textContent = 'favorite';
            icon.classList.add('text-red-600');
        } else {
            icon.textContent = 'favorite_border';
            icon.classList.remove('text-red-600');
        }
    });
}

// Initialize favorites on page load
updateFavoriteButtons();

// ============================================
// 9. IMAGE GALLERY
// ============================================

let currentImageIndex = 0;
let galleryImages = [];

window.openGallery = function(images, startIndex = 0) {
    galleryImages = images;
    currentImageIndex = startIndex;
    showGalleryImage();
    document.getElementById('image-gallery-modal')?.classList.remove('hidden');
};

window.closeGallery = function() {
    document.getElementById('image-gallery-modal')?.classList.add('hidden');
};

window.previousImage = function() {
    currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
    showGalleryImage();
};

window.nextImage = function() {
    currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
    showGalleryImage();
};

function showGalleryImage() {
    const img = document.getElementById('gallery-image');
    const counter = document.getElementById('gallery-counter');
    if (img) img.src = galleryImages[currentImageIndex];
    if (counter) counter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;
}

// Keyboard navigation for gallery
document.addEventListener('keydown', (e) => {
    const galleryModal = document.getElementById('image-gallery-modal');
    if (galleryModal && !galleryModal.classList.contains('hidden')) {
        if (e.key === 'ArrowLeft') previousImage();
        if (e.key === 'ArrowRight') nextImage();
    }
});

// ============================================
// 10. FORM CHARACTER COUNTER
// ============================================

document.querySelectorAll('[data-max-length]').forEach(input => {
    const maxLength = parseInt(input.getAttribute('data-max-length'));
    const counterId = input.getAttribute('data-counter');
    const counter = document.getElementById(counterId);
    
    if (counter) {
        input.addEventListener('input', () => {
            const currentLength = input.value.length;
            counter.textContent = `${currentLength}/${maxLength}`;
            
            if (currentLength > maxLength * 0.9) {
                counter.classList.add('text-red-500');
            } else {
                counter.classList.remove('text-red-500');
            }
        });
    }
});

// ============================================
// 11. DROPDOWN MENUS
// ============================================

document.querySelectorAll('[data-dropdown-button]').forEach(button => {
    button.addEventListener('click', (e) => {
        e.stopPropagation();
        const dropdownId = button.getAttribute('data-dropdown-button');
        const dropdown = document.getElementById(dropdownId);
        
        // Close other dropdowns
        document.querySelectorAll('[data-dropdown]').forEach(d => {
            if (d.id !== dropdownId) d.classList.add('hidden');
        });
        
        // Toggle current dropdown
        dropdown?.classList.toggle('hidden');
    });
});

// Close dropdowns when clicking outside
document.addEventListener('click', () => {
    document.querySelectorAll('[data-dropdown]').forEach(d => d.classList.add('hidden'));
});

// ============================================
// 12. SCROLL TO TOP BUTTON
// ============================================

const scrollToTopButton = document.getElementById('scroll-to-top');

if (scrollToTopButton) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            scrollToTopButton.classList.remove('hidden');
        } else {
            scrollToTopButton.classList.add('hidden');
        }
    });
    
    scrollToTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// ============================================
// 13. COPY TO CLIPBOARD
// ============================================

window.copyToClipboard = function(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Copié dans le presse-papier', 'success');
    }).catch(() => {
        showNotification('Erreur lors de la copie', 'error');
    });
};

// ============================================
// 14. INITIALIZE ON DOM LOAD
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 MBOA PLACE JavaScript initialized');
    
    // Add smooth scroll behavior
    document.documentElement.style.scrollBehavior = 'smooth';
    
    // Initialize AOS animations if available
    if (typeof AOS !== 'undefined') {
        AOS.init({
            duration: 800,
            once: true
        });
    }
});

// ============================================
// 15. UTILITY FUNCTIONS
// ============================================

// Format price
window.formatPrice = function(price, currency = 'XAF') {
    return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 0
    }).format(price);
};

// Format date
window.formatDate = function(date) {
    return new Intl.DateTimeFormat('fr-FR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    }).format(new Date(date));
};

// Relative time (e.g., "Il y a 2 jours")
window.relativeTime = function(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 30) return formatDate(date);
    if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
    return 'À l\'instant';
};

console.log('✅ MBOA PLACE - All features loaded successfully');
