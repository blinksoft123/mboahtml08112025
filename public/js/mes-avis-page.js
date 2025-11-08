/**
 * Mes Avis Page Script - Load real reviews with pagination
 */

import { reviewsService, profilesService } from '../../src/lib/index.js';
import { initReviewModal } from '../../src/components/review-modal.js';

// Initialize services
reviewsService.init?.();
profilesService.init?.();

// Pagination state
let currentPage = 1;
const PAGE_SIZE = 5;
let allReviews = [];

/**
 * Load and display user's reviews
 */
async function loadReviews() {
  try {
    const loading = document.querySelector('[id*="loading"]');
    if (loading) loading.style.display = 'flex';

    // Get current user
    const userResult = await profilesService.getCurrentUser();
    if (!userResult.success) {
      showError('Impossible de charger votre profil');
      return;
    }

    const userId = userResult.user.id;

    // Get reviews for this user
    const reviewsResult = await reviewsService.getUserReviews(userId);
    if (!reviewsResult.success) {
      showError('Impossible de charger vos avis');
      return;
    }

    allReviews = reviewsResult.reviews || [];

    // Calculate stats
    updateStats(allReviews);

    // Render reviews with pagination
    renderReviewsPage();

    if (loading) loading.style.display = 'none';

  } catch (error) {
    console.error('Load reviews error:', error);
    showError('Erreur lors du chargement des avis');
  }
}

/**
 * Update stats boxes
 */
function updateStats(reviews) {
  const stats = {
    total: reviews.length,
    positive: reviews.filter(r => r.rating >= 4).length,
    neutral: reviews.filter(r => r.rating === 3).length,
    negative: reviews.filter(r => r.rating <= 2).length
  };

  // Update stat boxes
  const statBoxes = document.querySelectorAll('[class*="grid-cols-1"][class*="md-grid-cols-4"] > div');
  if (statBoxes.length >= 4) {
    statBoxes[0].querySelector('h3').textContent = stats.total;
    statBoxes[1].querySelector('h3').textContent = stats.positive;
    statBoxes[2].querySelector('h3').textContent = stats.neutral;
    statBoxes[3].querySelector('h3').textContent = stats.negative;
  }

  // Update average
  const average = stats.total > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / stats.total).toFixed(1)
    : 0;
  
  const headerText = document.querySelector('p.text-gray-600');
  if (headerText) {
    headerText.textContent = `Tous les avis que vous avez reçus - Moyenne: ${average}/5`;
  }
}

/**
 * Render page of reviews
 */
function renderReviewsPage() {
  const start = (currentPage - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const pageReviews = allReviews.slice(start, end);

  const container = document.querySelector('[class*="space-y-4"]') || document.querySelector('main');

  if (pageReviews.length === 0) {
    container.innerHTML = `
      <div class="text-center py-12">
        <span class="material-symbols-outlined text-6xl text-gray-300 mb-4">rate_review</span>
        <p class="text-gray-600">Aucun avis pour le moment</p>
      </div>
    `;
    hidePagination();
    return;
  }

  // Render reviews
  const reviewsHTML = pageReviews.map(review => createReviewCard(review)).join('');

  // Find and replace reviews container
  const reviewsContainer = document.querySelector('[class*="space-y-4"]');
  if (reviewsContainer) {
    reviewsContainer.innerHTML = reviewsHTML;
  }

  // Update pagination
  updatePagination();
}

/**
 * Create review card HTML
 */
function createReviewCard(review) {
  const avatarUrl = review.reviewer?.avatar_url || 'https://via.placeholder.com/56';
  const reviewerName = review.reviewer?.full_name || 'Utilisateur';
  const adTitle = review.ad?.title || 'Annonce';
  const stars = createStarRating(review.rating);
  const date = formatDate(review.created_at);

  return `
    <div class="bg-white rounded-xl shadow-sm p-6">
      <div class="flex items-start gap-4">
        <img src="${avatarUrl}" alt="${reviewerName}" class="w-14 h-14 rounded-full">
        <div class="flex-1">
          <div class="flex items-center justify-between mb-2">
            <h4 class="font-semibold text-gray-900">${reviewerName}</h4>
            <span class="text-sm text-gray-500">${date}</span>
          </div>
          <div class="flex items-center gap-1 mb-3">
            ${stars}
            <span class="ml-2 font-semibold text-gray-900">${review.rating}.0</span>
          </div>
          <p class="text-gray-700 mb-2">${escapeHtml(review.comment || '')}</p>
          <p class="text-xs text-gray-500">À propos de: ${adTitle}</p>
        </div>
      </div>
    </div>
  `;
}

/**
 * Create star rating HTML
 */
function createStarRating(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= rating) {
      html += '<span class="material-symbols-outlined text-yellow-500">star</span>';
    } else {
      html += '<span class="material-symbols-outlined text-gray-300">star</span>';
    }
  }
  return html;
}

/**
 * Format date
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Aujourd\'hui';
  if (diffDays === 1) return 'Hier';
  if (diffDays < 7) return `Il y a ${diffDays} jours`;
  if (diffDays < 30) return `Il y a ${Math.floor(diffDays / 7)} semaines`;
  if (diffDays < 365) return `Il y a ${Math.floor(diffDays / 30)} mois`;

  return date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'short', day: 'numeric' });
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}

/**
 * Update pagination controls
 */
function updatePagination() {
  const totalPages = Math.ceil(allReviews.length / PAGE_SIZE);

  if (totalPages <= 1) {
    hidePagination();
    return;
  }

  const paginationContainer = document.querySelector('[class*="text-center"][class*="mt-8"]');
  if (!paginationContainer) return;

  let html = `
    <div class="flex items-center justify-center gap-2 mt-8">
      <button 
        id="prev-page" 
        class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        ${currentPage === 1 ? 'disabled' : ''}>
        Précédent
      </button>
  `;

  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button 
        onclick="window.goToPage(${i})"
        class="px-4 py-2 rounded-lg ${i === currentPage ? 'bg-primary text-white' : 'border border-gray-300 hover:bg-gray-50'}">
        ${i}
      </button>
    `;
  }

  html += `
      <button 
        id="next-page"
        class="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        ${currentPage === totalPages ? 'disabled' : ''}>
        Suivant
      </button>
    </div>
  `;

  paginationContainer.innerHTML = html;

  // Attach listeners
  document.getElementById('prev-page')?.addEventListener('click', () => goToPage(currentPage - 1));
  document.getElementById('next-page')?.addEventListener('click', () => goToPage(currentPage + 1));
}

/**
 * Navigate to page
 */
window.goToPage = function(page) {
  const totalPages = Math.ceil(allReviews.length / PAGE_SIZE);
  if (page < 1 || page > totalPages) return;
  currentPage = page;
  renderReviewsPage();
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

/**
 * Hide pagination
 */
function hidePagination() {
  const paginationContainer = document.querySelector('[class*="text-center"][class*="mt-8"]');
  if (paginationContainer) {
    paginationContainer.innerHTML = '';
  }
}

/**
 * Show error
 */
function showError(message) {
  const container = document.querySelector('[class*="space-y-4"]') || document.querySelector('main');
  container.innerHTML = `
    <div class="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
      <span class="material-symbols-outlined text-red-500 text-6xl mb-4">error</span>
      <p class="text-red-700">${message}</p>
    </div>
  `;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  loadReviews();
  
  // Initialize review modal for testing
  const modalContainer = document.createElement('div');
  document.body.appendChild(modalContainer);
  window.reviewModal = initReviewModal('review-modal-container') || {
    open: async () => console.log('Review modal would open here')
  };
});
