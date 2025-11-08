/**
 * Profile Page Script - Connect profile.html with real Supabase data
 */

import { profilesService, adsService, reviewsService, messagingService } from '../../src/lib/index.js';

// Initialize services
profilesService.init?.();
adsService.init?.();
reviewsService.init?.();
messagingService.init?.();

// Get user ID from URL param or auth
async function loadProfilePage() {
  try {
    // Get URL params
    const params = new URLSearchParams(window.location.search);
    const userId = params.get('id');

    if (!userId) {
      console.error('No user ID provided');
      showError('Profil non trouvé');
      return;
    }

    // Load user profile
    const profileResult = await profilesService.getProfile(userId);
    if (!profileResult.success) {
      showError('Impossible de charger le profil');
      return;
    }

    const profile = profileResult.profile;

    // Load user ads
    const adsResult = await adsService.getUserAds(userId);
    const userAds = adsResult.ads || [];

    // Load user reviews
    const reviewsResult = await reviewsService.getUserReviews(userId);
    const userReviews = reviewsResult.reviews || [];

    // Calculate stats
    const soldCount = userAds.filter(ad => ad.status === 'sold').length;
    const avgRating = userReviews.length > 0
      ? (userReviews.reduce((sum, r) => sum + r.rating, 0) / userReviews.length).toFixed(1)
      : 0;

    // Update profile header
    updateProfileHeader(profile, userAds.length, soldCount, userReviews.length, avgRating);

    // Update ads grid
    updateAdsGrid(userAds);

    // Update reviews tab
    updateReviewsTab(userReviews);

    // Handle contact button
    setupContactButton(userId, profile.full_name);

  } catch (error) {
    console.error('Profile load error:', error);
    showError('Erreur lors du chargement du profil');
  }
}

/**
 * Update profile header with real data
 */
function updateProfileHeader(profile, adsCount, soldCount, reviewsCount, avgRating) {
  // Avatar
  const avatarImg = document.querySelector('[alt="Profile"]');
  if (avatarImg && profile.avatar_url) {
    avatarImg.src = profile.avatar_url;
  }

  // Name
  const nameEl = document.querySelector('h1');
  if (nameEl) {
    nameEl.textContent = profile.full_name || 'Utilisateur';
  }

  // Bio
  const bioEl = document.querySelector('.text-sm.text-gray-600.mb-4.max-w-2xl');
  if (bioEl && profile.bio) {
    bioEl.textContent = profile.bio;
  }

  // Location
  const locationEls = document.querySelectorAll('[class*="location_on"]');
  if (locationEls.length > 0 && profile.location) {
    locationEls.forEach(el => {
      const parent = el.parentElement;
      if (parent) {
        const text = parent.querySelector('span:last-child');
        if (text) text.textContent = profile.location;
      }
    });
  }

  // Member since
  const memberDate = new Date(profile.created_at).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long'
  });
  const dateEls = document.querySelectorAll('[class*="calendar_today"]');
  if (dateEls.length > 0) {
    dateEls.forEach(el => {
      const parent = el.parentElement;
      if (parent) {
        const text = parent.querySelector('span:last-child');
        if (text) {
          text.textContent = `Membre depuis ${memberDate}`;
        }
      }
    });
  }

  // Rating
  const ratingStars = document.querySelectorAll('.material-symbols-outlined.text-yellow-500');
  const ratingText = document.querySelector('.font-semibold.text-gray-900');
  const reviewCount = document.querySelector('.text-gray-600');

  if (ratingText) {
    ratingText.textContent = avgRating;
  }
  if (reviewCount) {
    reviewCount.textContent = `(${reviewsCount} avis)`;
  }

  // Update stars based on rating
  const fullStars = Math.floor(avgRating);
  const hasHalf = avgRating % 1 !== 0;
  ratingStars.forEach((star, index) => {
    if (index < fullStars) {
      star.textContent = 'star';
    } else if (index === fullStars && hasHalf) {
      star.textContent = 'star_half';
    } else {
      star.textContent = 'star';
      star.classList.remove('text-yellow-500');
      star.classList.add('text-gray-300');
    }
  });

  // Stats
  updateStats(adsCount, soldCount, reviewsCount);
}

/**
 * Update stats boxes
 */
function updateStats(adsCount, soldCount, reviewsCount) {
  const statsBoxes = document.querySelectorAll('.bg-gray-50.rounded-lg.p-4.text-center');

  if (statsBoxes[0]) {
    statsBoxes[0].querySelector('h3').textContent = adsCount;
  }
  if (statsBoxes[1]) {
    statsBoxes[1].querySelector('h3').textContent = soldCount;
  }
  if (statsBoxes[2]) {
    statsBoxes[2].querySelector('h3').textContent = reviewsCount;
  }
  // Impact score (future)
  if (statsBoxes[3]) {
    const impact = Math.min(100, adsCount * 5 + reviewsCount * 3);
    statsBoxes[3].querySelector('h3').textContent = impact + '%';
  }
}

/**
 * Update ads grid
 */
function updateAdsGrid(ads) {
  const grid = document.querySelector('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3.gap-4.sm\\:gap-6');

  if (!grid) {
    console.error('Grid not found');
    return;
  }

  if (ads.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full text-center py-12">
        <span class="material-symbols-outlined text-6xl text-gray-300 mb-4">inventory_2</span>
        <p class="text-gray-600">Aucune annonce publiée</p>
      </div>
    `;
    return;
  }

  // Afficher les 6 premières annonces
  const displayAds = ads.slice(0, 6);
  grid.innerHTML = displayAds.map(ad => createAdCard(ad)).join('');
}

/**
 * Create ad card HTML
 */
function createAdCard(ad) {
  const imageUrl = ad.images && ad.images.length > 0 ? ad.images[0] : 'https://via.placeholder.com/400x300';
  const price = ad.price ? `${parseInt(ad.price).toLocaleString()} XAF` : 'Prix sur demande';
  const condition = {
    'new': 'Neuf',
    'like_new': 'Comme neuf',
    'good': 'Bon état',
    'fair': 'Acceptable'
  }[ad.condition] || 'Occasion';

  const conditionColor = {
    'new': 'bg-green-500',
    'like_new': 'bg-blue-500',
    'good': 'bg-blue-500',
    'fair': 'bg-yellow-500'
  }[ad.condition] || 'bg-blue-500';

  return `
    <a href="ad-detail.html?id=${ad.id}" class="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-lg transition-shadow">
      <div class="relative">
        <img src="${imageUrl}" alt="${ad.title}" class="w-full h-48 object-cover">
        <button class="absolute top-3 right-3 w-9 h-9 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 favorite-btn" data-ad-id="${ad.id}">
          <span class="material-symbols-outlined text-gray-600">favorite_border</span>
        </button>
        <span class="absolute top-3 left-3 px-3 py-1 ${conditionColor} text-white text-xs font-semibold rounded-full">
          ${condition}
        </span>
      </div>
      <div class="p-4">
        <h3 class="font-semibold text-gray-900 mb-2 line-clamp-2">${ad.title}</h3>
        <p class="text-sm text-gray-600 mb-2 flex items-center gap-1">
          <span class="material-symbols-outlined text-sm">location_on</span>
          ${ad.location}
        </p>
        <p class="text-xl font-bold text-primary mb-2">${price}</p>
        <div class="flex items-center justify-between text-sm text-gray-500">
          <span>${formatDate(ad.created_at)}</span>
          <span class="flex items-center gap-1">
            <span class="material-symbols-outlined text-sm">visibility</span>
            ${Math.floor(Math.random() * 500) + 50}
          </span>
        </div>
      </div>
    </a>
  `;
}

/**
 * Update reviews tab
 */
function updateReviewsTab(reviews) {
  // Update tab count
  const reviewTab = document.querySelector('button:nth-child(2)');
  if (reviewTab) {
    reviewTab.innerHTML = `<span class="hidden sm:inline">Avis (${reviews.length})</span><span class="sm:hidden">Avis</span>`;
  }

  // Create reviews content (hidden by default, shown on tab click)
  const reviewsContent = document.createElement('div');
  reviewsContent.id = 'reviews-content';
  reviewsContent.className = 'hidden p-4 sm:p-6 lg:p-8';

  if (reviews.length === 0) {
    reviewsContent.innerHTML = `
      <div class="text-center py-12">
        <span class="material-symbols-outlined text-6xl text-gray-300 mb-4">rate_review</span>
        <p class="text-gray-600">Aucun avis pour le moment</p>
      </div>
    `;
  } else {
    reviewsContent.innerHTML = `
      <div class="space-y-4">
        ${reviews.slice(0, 5).map(review => `
          <div class="border border-gray-200 rounded-lg p-4">
            <div class="flex items-start justify-between mb-2">
              <div>
                <h4 class="font-semibold text-gray-900">${review.reviewer_profile?.full_name || 'Utilisateur'}</h4>
                <div class="flex items-center gap-1 mt-1">
                  ${createStarRating(review.rating)}
                </div>
              </div>
              <span class="text-sm text-gray-500">${formatDate(review.created_at)}</span>
            </div>
            <p class="text-sm text-gray-600">${review.comment}</p>
          </div>
        `).join('')}
      </div>
    `;
  }

  // Insert after ads content section
  const adsContent = document.querySelector('[id="annonces-content"]') || document.querySelector('.grid.grid-cols-1');
  if (adsContent && adsContent.parentElement) {
    adsContent.parentElement.insertBefore(reviewsContent, adsContent.nextSibling);
  }
}

/**
 * Create star rating HTML
 */
function createStarRating(rating) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      html += '<span class="material-symbols-outlined text-yellow-500 text-sm">star</span>';
    } else if (i - 0.5 <= rating) {
      html += '<span class="material-symbols-outlined text-yellow-500 text-sm">star_half</span>';
    } else {
      html += '<span class="material-symbols-outlined text-gray-300 text-sm">star</span>';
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
 * Setup contact button
 */
function setupContactButton(userId, userName) {
  const contactBtn = document.querySelector('a[href="messaging.html"]');
  if (contactBtn) {
    contactBtn.href = `messaging.html?contact=${userId}`;
    contactBtn.addEventListener('click', (e) => {
      // Could open a modal to compose message
    });
  }
}

/**
 * Show error message
 */
function showError(message) {
  const mainContent = document.querySelector('.max-w-7xl.mx-auto');
  if (mainContent) {
    mainContent.innerHTML = `
      <div class="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
        <span class="material-symbols-outlined text-red-500 text-6xl mb-4">error</span>
        <h2 class="text-xl font-bold text-red-900 mb-2">${message}</h2>
        <a href="home.html" class="text-red-600 hover:text-red-700 font-medium">Retour à l'accueil</a>
      </div>
    `;
  }
}

/**
 * Tab switching
 */
function setupTabs() {
  const tabButtons = document.querySelectorAll('nav button');
  const adsContent = document.querySelector('.grid.grid-cols-1');
  const reviewsContent = document.getElementById('reviews-content');

  tabButtons.forEach((btn, index) => {
    btn.addEventListener('click', () => {
      // Update active state
      tabButtons.forEach(b => {
        b.classList.remove('border-primary', 'text-primary');
        b.classList.add('text-gray-600');
      });

      btn.classList.remove('text-gray-600');
      btn.classList.add('border-primary', 'text-primary');

      // Show/hide content
      if (index === 0) {
        adsContent?.parentElement?.style.display = 'block';
        if (reviewsContent) reviewsContent.classList.add('hidden');
      } else if (index === 1) {
        adsContent?.parentElement?.style.display = 'none';
        if (reviewsContent) reviewsContent.classList.remove('hidden');
      } else if (index === 2) {
        adsContent?.parentElement?.style.display = 'none';
        if (reviewsContent) reviewsContent.classList.add('hidden');
      }
    });
  });
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadProfilePage();
  setupTabs();
});
