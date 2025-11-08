import { getSupabase } from '../../src/config/supabase.js';
import { profilesService } from '../../src/lib/profiles.js';

class SettingsPageController {
    constructor() {
        this.currentUser = null;
        this.userProfile = null;
        this.supabase = null;
        this.init();
    }

    setupSupabase() {
        this.supabase = getSupabase();
    }

    async init() {
        this.setupSupabase();
        await this.checkAuth();
        await this.loadUserData();
        this.setupEventListeners();
    }

    async checkAuth() {
        try {
            const { data: { user } } = await this.supabase.auth.getUser();
            if (!user) {
                window.location.href = 'auth.html';
                return;
            }
            this.currentUser = user;
        } catch (error) {
            console.error('Auth error:', error);
            window.location.href = 'auth.html';
        }
    }

    async loadUserData() {
        try {
            this.userProfile = await profilesService.getProfile(this.currentUser.id);
            this.populateProfileForm();
            this.populateNotificationPreferences();
            this.populatePrivacySettings();
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }

    populateProfileForm() {
        const fullNameInput = document.querySelector('input[type="text"]');
        const emailInput = document.querySelector('input[type="email"]');
        const phoneInput = document.querySelector('input[type="tel"]');
        const bioTextarea = document.querySelector('textarea');

        if (this.userProfile) {
            if (fullNameInput) fullNameInput.value = this.userProfile.full_name || '';
            if (emailInput) emailInput.value = this.currentUser.email || '';
            if (phoneInput) phoneInput.value = this.userProfile.phone || '';
            if (bioTextarea) bioTextarea.value = this.userProfile.bio || '';
        }
    }

    populateNotificationPreferences() {
        const prefs = this.userProfile?.notification_preferences || {};
        const toggles = document.querySelectorAll('.notification-toggle');

        const notificationMap = {
            0: 'message', // Nouveaux messages
            1: 'ad_favorited', // Avis de vente
            2: 'promotions' // Promotions
        };

        toggles.forEach((toggle, index) => {
            const prefKey = notificationMap[index];
            if (prefs[prefKey] !== undefined) {
                toggle.checked = prefs[prefKey];
            }
        });
    }

    populatePrivacySettings() {
        const publicToggle = document.querySelector('[data-privacy="public"]');
        const emailToggle = document.querySelector('[data-privacy="show_email"]');

        if (publicToggle) publicToggle.checked = this.userProfile?.is_public !== false;
        if (emailToggle) emailToggle.checked = this.userProfile?.show_email === true;
    }

    setupEventListeners() {
        // Profile Save Button
        const saveProfileBtn = document.querySelector('.bg-primary[class*="rounded-lg"]');
        if (saveProfileBtn) {
            saveProfileBtn.addEventListener('click', () => this.saveProfile());
        }

        // Change Password Button
        const changePasswordBtn = Array.from(document.querySelectorAll('button')).find(
            btn => btn.textContent.includes('Changer le mot de passe')
        );
        if (changePasswordBtn) {
            changePasswordBtn.addEventListener('click', () => this.openPasswordModal());
        }

        // Sessions Button
        const sessionsBtn = Array.from(document.querySelectorAll('button')).find(
            btn => btn.textContent.includes('Sessions actives')
        );
        if (sessionsBtn) {
            sessionsBtn.addEventListener('click', () => this.showActiveSessions());
        }

        // Notification Toggle
        const notificationToggles = document.querySelectorAll('.notification-toggle');
        notificationToggles.forEach(toggle => {
            toggle.addEventListener('change', () => this.saveNotificationPreferences());
        });

        // Privacy Toggles
        const privacyToggles = document.querySelectorAll('[data-privacy]');
        privacyToggles.forEach(toggle => {
            toggle.addEventListener('change', () => this.savePrivacySettings());
        });

        // Delete Account Button
        const deleteAccountBtn = document.querySelector('.bg-red-600');
        if (deleteAccountBtn) {
            deleteAccountBtn.addEventListener('click', () => this.confirmDeleteAccount());
        }

        // Add Card Button (placeholder)
        const addCardBtn = Array.from(document.querySelectorAll('button')).find(
            btn => btn.textContent.includes('Ajouter une carte')
        );
        if (addCardBtn) {
            addCardBtn.addEventListener('click', () => this.showComingSoon());
        }

        // Logout Button
        const logoutBtn = document.querySelector('[data-auth="logout"]');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
    }

    async saveProfile() {
        const fullNameInput = document.querySelector('input[type="text"]');
        const phoneInput = document.querySelector('input[type="tel"]');
        const bioTextarea = document.querySelector('textarea');

        try {
            const updateData = {
                full_name: fullNameInput.value,
                phone: phoneInput.value,
                bio: bioTextarea.value
            };

            const { error } = await this.supabase
                .from('profiles')
                .update(updateData)
                .eq('id', this.currentUser.id);

            if (error) throw error;

            this.showNotification('Profil mis à jour avec succès!', 'success');
            this.userProfile = { ...this.userProfile, ...updateData };
        } catch (error) {
            console.error('Error saving profile:', error);
            this.showNotification('Erreur lors de la mise à jour du profil.', 'error');
        }
    }

    async saveNotificationPreferences() {
        try {
            const prefs = {
                message: document.querySelectorAll('.notification-toggle')[0]?.checked ?? true,
                ad_favorited: document.querySelectorAll('.notification-toggle')[1]?.checked ?? true,
                promotions: document.querySelectorAll('.notification-toggle')[2]?.checked ?? false
            };

            const { error } = await this.supabase
                .from('profiles')
                .update({ notification_preferences: prefs })
                .eq('id', this.currentUser.id);

            if (error) throw error;
            this.showNotification('Préférences de notification mises à jour!', 'success');
        } catch (error) {
            console.error('Error saving notification preferences:', error);
            this.showNotification('Erreur lors de la mise à jour des préférences.', 'error');
        }
    }

    async savePrivacySettings() {
        try {
            const publicToggle = document.querySelector('[data-privacy="public"]');
            const emailToggle = document.querySelector('[data-privacy="show_email"]');

            const updates = {
                is_public: publicToggle?.checked ?? true,
                show_email: emailToggle?.checked ?? false
            };

            const { error } = await this.supabase
                .from('profiles')
                .update(updates)
                .eq('id', this.currentUser.id);

            if (error) throw error;
            this.showNotification('Paramètres de confidentialité mis à jour!', 'success');
        } catch (error) {
            console.error('Error saving privacy settings:', error);
            this.showNotification('Erreur lors de la mise à jour des paramètres.', 'error');
        }
    }

    async openPasswordModal() {
        const modal = document.createElement('div');
        modal.id = 'password-modal';
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-xl shadow-xl p-8 max-w-md w-full mx-4">
                <h2 class="text-2xl font-bold text-gray-900 mb-6">Changer le mot de passe</h2>
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Mot de passe actuel</label>
                        <input type="password" id="current-password" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Nouveau mot de passe</label>
                        <input type="password" id="new-password" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">Confirmer le mot de passe</label>
                        <input type="password" id="confirm-password" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary">
                    </div>
                    <div class="flex gap-3 pt-4">
                        <button onclick="document.getElementById('password-modal').remove()" class="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 hover:bg-gray-50">Annuler</button>
                        <button id="confirm-password-btn" class="flex-1 px-4 py-3 bg-primary text-white rounded-lg hover:bg-green-700">Confirmer</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('confirm-password-btn').addEventListener('click', () => {
            this.changePassword(modal);
        });
    }

    async changePassword(modal) {
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;

        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showNotification('Veuillez remplir tous les champs.', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            this.showNotification('Les mots de passe ne correspondent pas.', 'error');
            return;
        }

        if (newPassword.length < 8) {
            this.showNotification('Le mot de passe doit contenir au moins 8 caractères.', 'error');
            return;
        }

        try {
            const { error } = await this.supabase.auth.updateUser({
                password: newPassword
            });

            if (error) throw error;

            this.showNotification('Mot de passe changé avec succès!', 'success');
            modal.remove();
        } catch (error) {
            console.error('Error changing password:', error);
            this.showNotification('Erreur lors du changement de mot de passe.', 'error');
        }
    }

    async showActiveSessions() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-xl shadow-xl p-8 max-w-md w-full mx-4">
                <h2 class="text-2xl font-bold text-gray-900 mb-4">Sessions actives</h2>
                <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <p class="text-sm text-gray-700">Sessions actives sur cet appareil et navigateur.</p>
                </div>
                <div class="space-y-2 mb-6">
                    <div class="flex items-center justify-between">
                        <div>
                            <p class="font-semibold text-gray-900">Session actuelle</p>
                            <p class="text-sm text-gray-600">${new Date().toLocaleDateString('fr-FR')}</p>
                        </div>
                        <span class="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">Actif</span>
                    </div>
                </div>
                <button onclick="this.parentElement.remove()" class="w-full px-4 py-3 bg-primary text-white rounded-lg hover:bg-green-700">Fermer</button>
            </div>
        `;
        document.body.appendChild(modal);
    }

    async confirmDeleteAccount() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-xl shadow-xl p-8 max-w-md w-full mx-4">
                <h2 class="text-2xl font-bold text-red-700 mb-4">Supprimer le compte</h2>
                <p class="text-gray-700 mb-6">Êtes-vous sûr de vouloir supprimer votre compte? Cette action est <strong>irréversible</strong> et toutes vos données seront supprimées.</p>
                <div class="mb-6">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Tapez votre email pour confirmer:</label>
                    <input type="email" id="delete-email-confirm" class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="Votre email">
                </div>
                <div class="flex gap-3">
                    <button onclick="this.closest('.fixed').remove()" class="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-gray-900 hover:bg-gray-50">Annuler</button>
                    <button id="confirm-delete-btn" class="flex-1 px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700">Supprimer</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            this.deleteAccount(modal);
        });
    }

    async deleteAccount(modal) {
        const emailConfirm = document.getElementById('delete-email-confirm').value;

        if (emailConfirm !== this.currentUser.email) {
            this.showNotification('Email incorrect.', 'error');
            return;
        }

        try {
            // Soft delete: mark user as deleted
            const { error: updateError } = await this.supabase
                .from('profiles')
                .update({ deleted_at: new Date() })
                .eq('id', this.currentUser.id);

            if (updateError) throw updateError;

            // Delete auth user
            const { error: deleteError } = await this.supabase.auth.admin.deleteUser(this.currentUser.id);
            if (deleteError) console.warn('Auth deletion warning:', deleteError);

            this.showNotification('Compte supprimé avec succès.', 'success');
            setTimeout(() => {
                window.location.href = 'auth.html';
            }, 2000);
        } catch (error) {
            console.error('Error deleting account:', error);
            this.showNotification('Erreur lors de la suppression du compte.', 'error');
        }
    }

    showComingSoon() {
        this.showNotification('Cette fonctionnalité sera bientôt disponible.', 'info');
    }

    async logout() {
        try {
            await this.supabase.auth.signOut();
            window.location.href = 'auth.html';
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
        notification.className = `${bgColor} text-white px-6 py-4 rounded-lg shadow-lg fixed top-4 right-4 z-50 max-w-md`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => notification.remove(), 5000);
    }
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.settingsPage = new SettingsPageController();
    });
} else {
    window.settingsPage = new SettingsPageController();
}
