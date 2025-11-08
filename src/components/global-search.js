/**
 * Global Search Component
 * Reusable search bar with autocomplete for any page
 */

import { searchService } from '../lib/search.js';

export class GlobalSearchComponent {
  constructor(containerId) {
    this.containerId = containerId;
    this.container = document.getElementById(containerId);
    this.isOpen = false;
    this.selectedIndex = -1;
  }

  /**
   * Initialize the search component
   */
  async init() {
    if (!this.container) {
      console.error(`Container #${this.containerId} not found`);
      return;
    }

    searchService.init?.();
    this.render();
    this.attachListeners();
  }

  /**
   * Render the search component
   */
  render() {
    this.container.innerHTML = `
      <div class="relative w-full max-w-md">
        <div class="flex items-center">
          <span class="absolute left-3 material-symbols-outlined text-gray-400 text-5">search</span>
          <input 
            id="global-search-input"
            type="text" 
            placeholder="Rechercher une annonce..." 
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            autocomplete="off">
        </div>
        <div id="autocomplete-results" class="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg hidden max-h-80 overflow-y-auto z-50">
          <!-- Results will be populated here -->
        </div>
      </div>
    `;
  }

  /**
   * Attach event listeners
   */
  attachListeners() {
    const input = document.getElementById('global-search-input');
    const resultsContainer = document.getElementById('autocomplete-results');

    if (!input) return;

    // Input event for autocomplete
    let debounceTimer;
    input.addEventListener('input', async (e) => {
      clearTimeout(debounceTimer);
      const query = e.target.value.trim();

      if (query.length < 2) {
        resultsContainer.classList.add('hidden');
        return;
      }

      debounceTimer = setTimeout(async () => {
        await this.showAutocompleteSuggestions(query, resultsContainer);
      }, 300);
    });

    // Keyboard navigation
    input.addEventListener('keydown', (e) => {
      const items = resultsContainer.querySelectorAll('[data-suggestion]');

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.selectedIndex = Math.min(this.selectedIndex + 1, items.length - 1);
        this.updateSelection(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.selectedIndex = Math.max(this.selectedIndex - 1, -1);
        this.updateSelection(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (this.selectedIndex >= 0 && items[this.selectedIndex]) {
          items[this.selectedIndex].click();
        } else if (query.trim().length > 0) {
          this.handleSearch(query);
        }
      } else if (e.key === 'Escape') {
        resultsContainer.classList.add('hidden');
        this.selectedIndex = -1;
      }
    });

    // Close on blur
    input.addEventListener('blur', () => {
      setTimeout(() => {
        resultsContainer.classList.add('hidden');
      }, 200);
    });

    // Focus shows recent/popular
    input.addEventListener('focus', async () => {
      if (input.value.trim().length === 0) {
        await this.showPopularSearches(resultsContainer);
      }
    });
  }

  /**
   * Show autocomplete suggestions
   */
  async showAutocompleteSuggestions(query, container) {
    try {
      const { suggestions } = await searchService.getAutocompleteSuggestions(query);

      if (suggestions.length === 0) {
        container.innerHTML = `
          <div class="px-4 py-6 text-center text-gray-500">
            <p>Aucune suggestion trouvée</p>
            <button 
              onclick="window.globalSearch.handleSearch('${query}')"
              class="mt-2 text-primary hover:underline text-sm font-medium">
              Rechercher: "${query}"
            </button>
          </div>
        `;
        container.classList.remove('hidden');
        return;
      }

      container.innerHTML = suggestions.map((suggestion, index) => `
        <div 
          data-suggestion="${suggestion}"
          data-index="${index}"
          class="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 suggestion-item">
          <span class="material-symbols-outlined text-gray-400 text-sm align-middle mr-2">search</span>
          <span class="text-sm text-gray-700">${this.highlightQuery(suggestion, query)}</span>
        </div>
      `).join('');

      // Add search all button
      const searchAllBtn = document.createElement('div');
      searchAllBtn.className = 'px-4 py-3 bg-primary/10 text-primary font-medium text-sm cursor-pointer hover:bg-primary/20';
      searchAllBtn.innerHTML = `Rechercher tous les résultats pour "${query}"`;
      searchAllBtn.onclick = () => this.handleSearch(query);
      container.appendChild(searchAllBtn);

      // Attach click listeners
      container.querySelectorAll('[data-suggestion]').forEach(item => {
        item.addEventListener('click', () => {
          this.handleSearch(item.dataset.suggestion);
        });
      });

      container.classList.remove('hidden');
      this.selectedIndex = -1;
    } catch (error) {
      console.error('Autocomplete error:', error);
      container.classList.add('hidden');
    }
  }

  /**
   * Show popular searches
   */
  async showPopularSearches(container) {
    try {
      const { searches } = await searchService.getPopularSearches();

      if (searches.length === 0) {
        container.classList.add('hidden');
        return;
      }

      container.innerHTML = `
        <div class="px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Populaire</div>
        ${searches.map((term, index) => `
          <div 
            data-suggestion="${term}"
            data-index="${index}"
            class="px-4 py-3 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 suggestion-item">
            <span class="material-symbols-outlined text-gray-400 text-sm align-middle mr-2">trending_up</span>
            <span class="text-sm text-gray-700">${term}</span>
          </div>
        `).join('')}
      `;

      container.querySelectorAll('[data-suggestion]').forEach(item => {
        item.addEventListener('click', () => {
          this.handleSearch(item.dataset.suggestion);
        });
      });

      container.classList.remove('hidden');
    } catch (error) {
      console.error('Popular searches error:', error);
    }
  }

  /**
   * Handle search submission
   */
  handleSearch(query) {
    if (!query || query.trim().length === 0) return;

    // Log search
    searchService.logSearch(query, 0);

    // Redirect to listings with search param
    const encodedQuery = encodeURIComponent(query);
    window.location.href = `listings.html?search=${encodedQuery}`;
  }

  /**
   * Update keyboard selection
   */
  updateSelection(items) {
    items.forEach((item, index) => {
      if (index === this.selectedIndex) {
        item.classList.add('bg-gray-100');
        item.scrollIntoView({ block: 'nearest' });
      } else {
        item.classList.remove('bg-gray-100');
      }
    });
  }

  /**
   * Highlight matching text
   */
  highlightQuery(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<strong class="text-primary">$1</strong>');
  }
}

// Initialize globally
window.globalSearch = {
  component: null,
  
  async init(containerId) {
    if (!this.component) {
      this.component = new GlobalSearchComponent(containerId);
      await this.component.init();
    }
  },

  handleSearch(query) {
    if (this.component) {
      this.component.handleSearch(query);
    }
  }
};

export default GlobalSearchComponent;
