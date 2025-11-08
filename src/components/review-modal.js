/**
 * Review Modal Component
 * Allow users to leave reviews with star rating and comment
 */

import { reviewsService, notificationsService } from '../lib/index.js';

export class ReviewModalComponent {
  constructor(containerId) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.currentRating = 0;
    this.reviewedUserId = null;
    this.adId = null;
    this.onSuccess = null;
  }

  /**
   * Initialize modal component
   */
  async init() {
    reviewsService.init?.();
    notificationsService.init?.();
    this.render();
    this.attachListeners();
  }

  /**
   * Render the modal HTML
   */
  render() {
    this.container.innerHTML = `
      <div id="review-modal-overlay" class="fixed inset-0 bg-black/50 hidden z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl shadow-xl max-w-md w-full">
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-6 border-b border-gray-200">
            <h2 class="text-xl font-bold text-gray-900">Laisser un avis</h2>
            <button id="close-review-modal" class="text-gray-500 hover:text-gray-700">
              <span class="material-symbols-outlined">close</span>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="p-6">
            <!-- User Info -->
            <div class="mb-6 pb-6 border-b border-gray-200">
              <div class="flex items-center gap-3">
                <img id="review-user-avatar" src="" alt="User" class="w-12 h-12 rounded-full">
                <div>
                  <h3 id="review-user-name" class="font-semibold text-gray-900">User Name</h3>
                  <p id="review-ad-title" class="text-sm text-gray-500">Ad Title</p>
                </div>
              </div>
            </div>

            <!-- Star Rating -->
            <div class="mb-6">
              <label class="block text-sm font-medium text-gray-700 mb-3">Comment était votre expérience ?</label>
              <div class="flex gap-2 justify-center">
                ${[1, 2, 3, 4, 5].map(i => `
                  <button 
                    class="star-button text-4xl transition-transform hover:scale-110" 
                    data-rating="${i}"
                    type="button">
                    <span class="material-symbols-outlined">star</span>
                  </button>
                `).join('')}
              </div>
              <div class="text-center mt-2">
                <span id="rating-text" class="text-sm text-gray-600">Sélectionnez une note</span>
              </div>
            </div>

            <!-- Comment -->
            <div class="mb-6">
              <label for="review-comment" class="block text-sm font-medium text-gray-700 mb-2">
                Commentaire (optionnel)
              </label>
              <textarea
                id="review-comment"
                placeholder="Partagez votre expérience... (max 500 caractères)"
                maxlength="500"
                rows="4"
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent resize-none">
              </textarea>
              <div class="mt-1 flex justify-between">
                <span></span>
                <span id="char-count" class="text-xs text-gray-500">0/500</span>
              </div>
            </div>

            <!-- Loading State -->
            <div id="review-loading" class="hidden text-center py-4">
              <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p class="text-gray-600 mt-2 text-sm">Envoi en cours...</p>
            </div>

            <!-- Error Message -->
            <div id="review-error" class="hidden mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p id="error-message" class="text-sm text-red-700"></p>
            </div>
          </div>

          <!-- Modal Footer -->
          <div class="flex gap-3 p-6 border-t border-gray-200">
            <button 
              id="cancel-review-btn" 
              type="button"
              class="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors">
              Annuler
            </button>
            <button 
              id="submit-review-btn" 
              type="button"
              class="flex-1 px-4 py-2 bg-primary text-white rounded-lg hover:bg-green-700 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled>
              Envoyer l'avis
            </button>
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Attach event listeners
   */
  attachListeners() {
    const overlay = document.getElementById('review-modal-overlay');
    const closeBtn = document.getElementById('close-review-modal');
    const cancelBtn = document.getElementById('cancel-review-btn');
    const submitBtn = document.getElementById('submit-review-btn');
    const starButtons = document.querySelectorAll('.star-button');
    const commentInput = document.getElementById('review-comment');
    const charCount = document.getElementById('char-count');

    // Close modal
    closeBtn?.addEventListener('click', () => this.close());
    cancelBtn?.addEventListener('click', () => this.close());
    overlay?.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });

    // Star rating
    starButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        this.currentRating = parseInt(btn.dataset.rating);
        this.updateStarDisplay();
        submitBtn.disabled = false;
      });

      btn.addEventListener('mouseenter', () => {
        const rating = parseInt(btn.dataset.rating);
        this.highlightStars(rating);
      });
    });

    overlay?.addEventListener('mouseleave', () => {
      this.updateStarDisplay();
    });

    // Character count
    commentInput?.addEventListener('input', (e) => {
      charCount.textContent = `${e.target.value.length}/500`;
    });

    // Submit
    submitBtn?.addEventListener('click', () => this.submitReview());
  }

  /**
   * Highlight stars on hover
   */
  highlightStars(rating) {
    const starButtons = document.querySelectorAll('.star-button');
    starButtons.forEach((btn, i) => {
      if (i < rating) {
        btn.style.color = '#FFD700';
      } else {
        btn.style.color = '#D1D5DB';
      }
    });
  }

  /**
   * Update star display
   */
  updateStarDisplay() {
    const starButtons = document.querySelectorAll('.star-button');
    const ratingText = document.getElementById('rating-text');
    const submitBtn = document.getElementById('submit-review-btn');

    const labels = ['', 'Décevant', 'Moyen', 'Correct', 'Bien', 'Excellent'];

    starButtons.forEach((btn, i) => {
      if (i < this.currentRating) {
        btn.style.color = '#FFD700';
      } else {
        btn.style.color = '#D1D5DB';
      }
    });

    if (this.currentRating > 0) {
      ratingText.textContent = `${this.currentRating}/5 - ${labels[this.currentRating]}`;
      submitBtn.disabled = false;
    } else {
      ratingText.textContent = 'Sélectionnez une note';
      submitBtn.disabled = true;
    }
  }

  /**
   * Submit review
   */
  async submitReview() {
    if (this.currentRating === 0 || !this.reviewedUserId) {
      this.showError('Veuillez sélectionner une note');
      return;
    }

    const comment = document.getElementById('review-comment').value.trim();
    const submitBtn = document.getElementById('submit-review-btn');
    const loading = document.getElementById('review-loading');

    submitBtn.disabled = true;
    loading.classList.remove('hidden');

    try {
      const result = await reviewsService.createReview({
        reviewedId: this.reviewedUserId,
        adId: this.adId,
        rating: this.currentRating,
        comment: comment || null
      });

      if (!result.success) {
        throw new Error(result.error?.message || 'Erreur lors de l\'envoi de l\'avis');
      }

      // Notify the reviewed user
      await notificationsService.notifyNewReview(
        this.reviewedUserId,
        result.review.reviewer_id,
        this.adId,
        this.currentRating,
        comment
      );

      // Show success
      this.showSuccess('Avis envoyé avec succès !');
      
      setTimeout(() => {
        this.close();
        if (this.onSuccess) {
          this.onSuccess(result.review);
        }
      }, 1500);

    } catch (error) {
      console.error('Review submission error:', error);
      this.showError(error.message || 'Une erreur s\'est produite');
    } finally {
      submitBtn.disabled = false;
      loading.classList.add('hidden');
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    const errorDiv = document.getElementById('review-error');
    const errorMessage = document.getElementById('error-message');
    errorMessage.textContent = message;
    errorDiv.classList.remove('hidden');

    setTimeout(() => {
      errorDiv.classList.add('hidden');
    }, 5000);
  }

  /**
   * Show success message
   */
  showSuccess(message) {
    const submitBtn = document.getElementById('submit-review-btn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = message;
    submitBtn.style.backgroundColor = '#10B981';

    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.style.backgroundColor = '';
    }, 2000);
  }

  /**
   * Open modal with user data
   */
  async open(reviewedUserId, adId, userData, onSuccess) {
    this.reviewedUserId = reviewedUserId;
    this.adId = adId;
    this.onSuccess = onSuccess;
    this.currentRating = 0;

    // Update user info
    document.getElementById('review-user-avatar').src = userData.avatar_url || 'https://via.placeholder.com/48';
    document.getElementById('review-user-name').textContent = userData.full_name || 'Utilisateur';
    document.getElementById('review-ad-title').textContent = userData.adTitle || 'Annonce';

    // Reset form
    document.getElementById('review-comment').value = '';
    document.getElementById('char-count').textContent = '0/500';
    document.getElementById('review-error').classList.add('hidden');
    this.updateStarDisplay();

    // Show modal
    document.getElementById('review-modal-overlay').classList.remove('hidden');
  }

  /**
   * Close modal
   */
  close() {
    document.getElementById('review-modal-overlay').classList.add('hidden');
    this.currentRating = 0;
  }

  /**
   * Check if user can review (already reviewed?)
   */
  async canReview(reviewedId, adId) {
    try {
      const result = await reviewsService.canReview(reviewedId, adId);
      return result.canReview;
    } catch (error) {
      console.error('Error checking review permission:', error);
      return false;
    }
  }
}

// Global instance
window.reviewModal = null;

export function initReviewModal(containerId) {
  if (!window.reviewModal) {
    window.reviewModal = new ReviewModalComponent(containerId);
    window.reviewModal.init?.();
  }
  return window.reviewModal;
}
