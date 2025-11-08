import { getSupabase } from '../../src/config/supabase.js';
import { adsService } from '../../src/lib/ads.js';
import { profilesService } from '../../src/lib/profiles.js';
import { reviewsService } from '../../src/lib/reviews.js';

class AdminDashboard {
    constructor() {
        this.currentUser = null;
        this.isAdmin = false;
        this.supabase = null;
        this.init();
    }

    setupSupabase() {
        this.supabase = getSupabase();
    }

    async init() {
        this.setupSupabase();
        await this.checkAdminAccess();
        this.setupEventListeners();
        await this.loadDashboardStats();
        await this.loadRecentUsers();
    }

    async checkAdminAccess() {
        try {
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) {
                window.location.href = 'auth.html';
                return;
            }

            this.currentUser = user;

            // Check if user is admin (role-based access control)
            const { data: profile } = await this.supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .single();

            if (!profile || profile.role !== 'admin') {
                window.location.href = 'home.html';
                return;
            }

            this.isAdmin = true;
        } catch (error) {
            console.error('Admin check error:', error);
            window.location.href = 'home.html';
        }
    }

    setupEventListeners() {
        // Tab navigation
        document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchTab(btn.dataset.tab);
            });
        });

        // Logout
        document.querySelector('[data-auth="logout"]').addEventListener('click', () => {
            this.logout();
        });
    }

    async loadDashboardStats() {
        try {
            // Total users
            const { count: totalUsers } = await this.supabase
                .from('profiles')
                .select('*', { count: 'exact', head: true })
                .is('deleted_at', null);

            // Total ads
            const { count: totalAds } = await this.supabase
                .from('ads')
                .select('*', { count: 'exact', head: true })
                .eq('status', 'active');

            // Total revenue (simulated - 5% commission)
            const { data: allAds } = await this.supabase
                .from('ads')
                .select('price')
                .eq('status', 'sold');

            const revenue = allAds?.reduce((sum, ad) => sum + (ad.price || 0) * 0.05, 0) || 0;

            // Total reports
            const { count: totalReports } = await this.supabase
                .from('reports')
                .select('*', { count: 'exact', head: true })
                .is('resolved_at', null);

            // Update UI
            this.updateStat('total-users', totalUsers || 0);
            this.updateStat('total-ads', totalAds || 0);
            this.updateStat('revenue', Math.round(revenue).toLocaleString());
            this.updateStat('reports', totalReports || 0);
        } catch (error) {
            console.error('Error loading stats:', error);
        }
    }

    updateStat(statName, value) {
        const element = document.querySelector(`[data-stat="${statName}"]`);
        if (element) {
            element.textContent = value;
        }
    }

    async loadRecentUsers() {
        try {
            const { data: users } = await this.supabase
                .from('profiles')
                .select('*')
                .is('deleted_at', null)
                .order('created_at', { ascending: false })
                .limit(5);

            const container = document.querySelector('[data-list="recent-users"]');
            if (!users || users.length === 0) {
                container.innerHTML = '<p class="text-gray-500">Aucun utilisateur récent</p>';
                return;
            }

            container.innerHTML = users.map(user => `
                <div class="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                        <p class="font-semibold text-gray-900">${user.full_name || 'Utilisateur'}</p>
                        <p class="text-xs text-gray-600">${user.created_at?.split('T')[0] || 'N/A'}</p>
                    </div>
                    <button class="text-primary hover:text-green-700 text-sm font-medium">Voir</button>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading recent users:', error);
        }
    }

    async loadUsers() {
        try {
            const { data: users } = await this.supabase
                .from('profiles')
                .select('*')
                .is('deleted_at', null)
                .order('created_at', { ascending: false });

            const tbody = document.querySelector('[data-list="users"]');
            if (!users || users.length === 0) {
                tbody.innerHTML = '<tr><td colspan="5" class="px-6 py-8 text-center text-gray-500">Aucun utilisateur</td></tr>';
                return;
            }

            const { count: adsCount } = await this.supabase
                .from('ads')
                .select('*', { count: 'exact', head: true });

            tbody.innerHTML = users.map(user => `
                <tr>
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <img src="${user.avatar_url || 'https://via.placeholder.com/40'}" alt="" class="w-10 h-10 rounded-full">
                            <span class="font-medium text-gray-900">${user.full_name || 'N/A'}</span>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-gray-700">${user.email || 'N/A'}</td>
                    <td class="px-6 py-4 text-gray-700">${adsCount || 0}</td>
                    <td class="px-6 py-4">
                        <span class="px-3 py-1 rounded-full text-xs font-medium ${user.is_verified ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}">
                            ${user.is_verified ? 'Vérifié' : 'Non vérifié'}
                        </span>
                    </td>
                    <td class="px-6 py-4">
                        <button class="text-primary hover:text-green-700 text-sm font-medium">Actions</button>
                    </td>
                </tr>
            `).join('');
        } catch (error) {
            console.error('Error loading users:', error);
        }
    }

    async loadAds() {
        try {
            const { data: ads } = await this.supabase
                .from('ads')
                .select('*, profiles(full_name)')
                .order('created_at', { ascending: false })
                .limit(20);

            const container = document.querySelector('[data-list="ads"]');
            if (!ads || ads.length === 0) {
                container.innerHTML = '<p class="text-gray-500">Aucune annonce</p>';
                return;
            }

            container.innerHTML = ads.map(ad => `
                <div class="bg-white rounded-xl shadow-sm p-6 border-l-4 ${ad.status === 'flagged' ? 'border-red-500' : 'border-green-500'}">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900">${ad.title}</h3>
                            <p class="text-sm text-gray-600">Par ${ad.profiles?.full_name || 'Utilisateur'}</p>
                        </div>
                        <span class="px-3 py-1 rounded-full text-xs font-medium ${ad.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}">
                            ${ad.status?.toUpperCase() || 'ACTIVE'}
                        </span>
                    </div>
                    <p class="text-gray-700 mb-4">${ad.description?.substring(0, 100) || 'N/A'}...</p>
                    <div class="flex gap-3">
                        <button class="text-blue-600 hover:text-blue-700 text-sm font-medium">Approuver</button>
                        <button class="text-red-600 hover:text-red-700 text-sm font-medium">Rejeter</button>
                    </div>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading ads:', error);
        }
    }

    async loadReviews() {
        try {
            const { data: reviews } = await this.supabase
                .from('reviews')
                .select('*, profiles(full_name)')
                .order('created_at', { ascending: false })
                .limit(10);

            const container = document.querySelector('[data-list="reviews"]');
            if (!reviews || reviews.length === 0) {
                container.innerHTML = '<p class="text-gray-500">Aucun avis</p>';
                return;
            }

            container.innerHTML = reviews.map(review => `
                <div class="bg-white rounded-xl shadow-sm p-6">
                    <div class="flex justify-between items-start mb-2">
                        <p class="font-semibold text-gray-900">${review.profiles?.full_name || 'Utilisateur'}</p>
                        <span class="text-yellow-500">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</span>
                    </div>
                    <p class="text-gray-700 text-sm mb-3">${review.comment || 'Pas de commentaire'}</p>
                    <p class="text-xs text-gray-500">${review.created_at?.split('T')[0] || 'N/A'}</p>
                </div>
            `).join('');
        } catch (error) {
            console.error('Error loading reviews:', error);
        }
    }

    switchTab(tabName) {
        // Hide all tabs
        document.querySelectorAll('main > div[id$="-tab"]').forEach(tab => {
            tab.classList.add('hidden');
        });

        // Remove active state from nav
        document.querySelectorAll('[data-tab]').forEach(btn => {
            btn.classList.remove('text-white', 'bg-primary');
            btn.classList.add('text-gray-700', 'hover:bg-gray-50');
        });

        // Show selected tab
        const selectedTab = document.getElementById(`${tabName}-tab`);
        if (selectedTab) {
            selectedTab.classList.remove('hidden');
        }

        // Highlight selected nav
        const selectedNav = document.querySelector(`[data-tab="${tabName}"]`);
        if (selectedNav) {
            selectedNav.classList.remove('text-gray-700', 'hover:bg-gray-50');
            selectedNav.classList.add('text-white', 'bg-primary');
        }

        // Load data for tab
        if (tabName === 'users') this.loadUsers();
        if (tabName === 'ads') this.loadAds();
        if (tabName === 'reviews') this.loadReviews();
    }

    async logout() {
        try {
            await this.supabase.auth.signOut();
            window.location.href = 'auth.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.adminDashboard = new AdminDashboard();
    });
} else {
    window.adminDashboard = new AdminDashboard();
}
