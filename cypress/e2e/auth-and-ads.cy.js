describe('MBOA PLACE - Complete User Flow', () => {
  const testEmail = `test${Date.now()}@mboa.cm`;
  const testPassword = 'TestPassword123!';

  beforeEach(() => {
    // Clear local storage before each test
    cy.clearLocalStorage();
    cy.visit('/');
  });

  describe('Authentication Flow', () => {
    it('Should register a new user successfully', () => {
      cy.visit('/register.html');
      
      cy.get('input[type="text"]').first().type('Test User');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').first().type(testPassword);
      cy.get('input[type="password"]').last().type(testPassword);
      
      cy.contains('button', 'S\'inscrire').click();
      
      // Should show success message or redirect
      cy.url().should('include', 'dashboard');
      cy.contains('Tableau de bord').should('be.visible');
    });

    it('Should login with email and password', () => {
      cy.visit('/login.html');
      
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      
      cy.contains('button', 'Connexion').click();
      
      cy.url().should('include', 'dashboard');
      cy.get('[data-user-name]').should('exist');
    });

    it('Should logout successfully', () => {
      // First login
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
      
      cy.url().should('include', 'dashboard');
      
      // Then logout
      cy.contains('button', 'Déconnexion').click();
      cy.url().should('include', 'login');
    });

    it('Should reject invalid credentials', () => {
      cy.visit('/login.html');
      
      cy.get('input[type="email"]').type('invalid@email.com');
      cy.get('input[type="password"]').type('wrongpassword');
      
      cy.contains('button', 'Connexion').click();
      
      // Should stay on login or show error
      cy.url().should('include', 'login');
    });
  });

  describe('Ad Publishing Flow', () => {
    beforeEach(() => {
      // Login before each test
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
      cy.url().should('include', 'dashboard');
    });

    it('Should publish an ad with images', () => {
      cy.visit('/publish-ad.html');
      
      // Fill form
      cy.get('input[placeholder*="Titre"]').type('iPhone 13 Pro');
      cy.get('textarea').first().type('Excellent condition, barely used');
      cy.get('input[placeholder*="Prix"]').type('450000');
      
      // Select category
      cy.get('select').first().select('Électronique');
      
      // Select location (type in autocomplete)
      cy.get('input[placeholder*="Localisation"]').type('Yaoundé');
      cy.get('[role="option"]').first().click();
      
      // Upload image (simulate file input)
      cy.get('input[type="file"]').selectFile({
        contents: Cypress.Buffer.from('fake image'),
        fileName: 'test-image.jpg',
        mimeType: 'image/jpeg'
      });
      
      // Publish
      cy.contains('button', 'Publier').click();
      
      // Should show success and redirect
      cy.url().should('include', 'dashboard');
      cy.contains('Annonce publiée').should('be.visible');
    });

    it('Should view published ads on listings page', () => {
      cy.visit('/listings.html');
      
      // Should see ads
      cy.get('[class*="ad-card"]').should('have.length.greaterThan', 0);
      
      // Should be able to filter
      cy.get('select[name="category"]').select('Électronique');
      cy.get('[class*="ad-card"]').should('exist');
      
      // Should be able to sort
      cy.get('select[name="sort"]').select('price-low');
      cy.get('[class*="ad-card"]').should('exist');
    });

    it('Should view ad details', () => {
      cy.visit('/listings.html');
      
      // Click first ad
      cy.get('[class*="ad-card"]').first().click();
      
      // Should see ad details
      cy.contains('h1').should('exist');
      cy.contains('button', 'Ajouter aux favoris').should('be.visible');
      cy.contains('button', 'Contacter').should('be.visible');
    });
  });

  describe('Messaging Flow', () => {
    beforeEach(() => {
      // Login
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
      cy.url().should('include', 'dashboard');
    });

    it('Should access messaging page', () => {
      cy.visit('/messaging.html');
      
      cy.contains('h1', 'Messages').should('be.visible');
      cy.get('[data-list="conversations"]').should('exist');
    });

    it('Should send a message', () => {
      // Navigate to an ad first
      cy.visit('/listings.html');
      cy.get('[class*="ad-card"]').first().click();
      
      // Click contact button
      cy.contains('button', 'Contacter').click();
      
      // Should open messaging interface
      cy.get('textarea[placeholder*="message"]').should('be.visible');
      cy.get('textarea[placeholder*="message"]').type('Est-ce que c\'est disponible?');
      cy.contains('button', 'Envoyer').click();
      
      // Should show success
      cy.contains('Message envoyé').should('be.visible');
    });
  });

  describe('User Profile Flow', () => {
    beforeEach(() => {
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
      cy.url().should('include', 'dashboard');
    });

    it('Should update profile settings', () => {
      cy.visit('/parametres.html');
      
      // Update profile info
      cy.get('input[type="text"]').first().clear().type('Updated Name');
      cy.get('input[type="tel"]').clear().type('+237 6 12 34 56 78');
      cy.get('textarea').first().clear().type('Updated bio');
      
      cy.contains('button', 'Sauvegarder').click();
      
      cy.contains('Profil mis à jour').should('be.visible');
    });

    it('Should change password', () => {
      cy.visit('/parametres.html');
      
      cy.contains('button', 'Changer le mot de passe').click();
      
      // Fill password form
      cy.get('input[id*="current"]').type(testPassword);
      cy.get('input[id*="new"]').type('NewPassword123!');
      cy.get('input[id*="confirm"]').type('NewPassword123!');
      
      cy.contains('button', 'Confirmer').click();
      
      cy.contains('Mot de passe changé').should('be.visible');
    });

    it('Should update notification preferences', () => {
      cy.visit('/parametres.html');
      
      // Toggle notification
      cy.get('.notification-toggle').first().uncheck();
      
      cy.contains('Préférences de notification').should('be.visible');
    });

    it('Should update privacy settings', () => {
      cy.visit('/parametres.html');
      
      // Toggle privacy
      cy.get('[data-privacy="public"]').uncheck();
      
      cy.contains('Paramètres de confidentialité').should('be.visible');
    });
  });

  describe('Favorites Flow', () => {
    beforeEach(() => {
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
    });

    it('Should add ad to favorites', () => {
      cy.visit('/listings.html');
      cy.get('[class*="ad-card"]').first().click();
      
      cy.contains('button', 'Ajouter aux favoris').click();
      cy.contains('Ajouté aux favoris').should('be.visible');
    });

    it('Should view favorites', () => {
      cy.visit('/mes-favoris.html');
      
      cy.contains('h1', 'Favoris').should('be.visible');
      cy.get('[class*="ad-card"]').should('exist');
    });

    it('Should remove from favorites', () => {
      cy.visit('/mes-favoris.html');
      cy.get('[class*="favorite-btn"]').first().click();
      
      cy.contains('Retiré des favoris').should('be.visible');
    });
  });

  describe('Reviews Flow', () => {
    beforeEach(() => {
      cy.visit('/login.html');
      cy.get('input[type="email"]').type(testEmail);
      cy.get('input[type="password"]').type(testPassword);
      cy.contains('button', 'Connexion').click();
    });

    it('Should view my reviews', () => {
      cy.visit('/mes-avis.html');
      
      cy.contains('h1', 'Mes avis').should('be.visible');
      cy.get('[class*="review"]').should('exist');
    });

    it('Should access admin dashboard if admin', () => {
      // This test would only pass if user has admin role
      cy.visit('/admin.html');
      
      // If not admin, should redirect
      cy.url().then((url) => {
        if (url.includes('admin')) {
          cy.contains('Dashboard Admin').should('be.visible');
        } else {
          cy.url().should('include', 'home');
        }
      });
    });
  });

  describe('Search Flow', () => {
    it('Should search ads', () => {
      cy.visit('/listings.html');
      
      cy.get('input[placeholder*="Rechercher"]').type('iPhone');
      cy.get('button[type="submit"]').click();
      
      cy.get('[class*="ad-card"]').should('exist');
    });

    it('Should filter by price range', () => {
      cy.visit('/listings.html');
      
      cy.get('input[placeholder*="Prix min"]').type('100000');
      cy.get('input[placeholder*="Prix max"]').type('500000');
      cy.get('button[type="submit"]').click();
      
      cy.get('[class*="ad-card"]').should('exist');
    });

    it('Should filter by category', () => {
      cy.visit('/listings.html');
      
      cy.get('select[name="category"]').select('Électronique');
      cy.get('[class*="ad-card"]').should('exist');
    });
  });

  describe('Navigation', () => {
    it('Should navigate between pages', () => {
      // Home
      cy.visit('/');
      cy.contains('a', 'Annonces').click();
      cy.url().should('include', 'listings');
      
      // Listings
      cy.contains('a', 'Accueil').click();
      cy.url().should('include', 'home');
      
      // Dashboard
      cy.contains('a', 'Tableau de bord').click();
      cy.url().should('include', 'dashboard');
    });

    it('Should have working footer links', () => {
      cy.visit('/');
      
      cy.get('footer').should('exist');
      cy.get('footer a').should('have.length.greaterThan', 0);
    });
  });

  describe('Responsive Design', () => {
    it('Should work on mobile viewport', () => {
      cy.viewport('iphone-x');
      cy.visit('/');
      
      cy.contains('h1').should('be.visible');
      cy.get('button').should('be.visible');
    });

    it('Should work on tablet viewport', () => {
      cy.viewport('ipad-2');
      cy.visit('/');
      
      cy.contains('h1').should('be.visible');
      cy.get('[class*="ad-card"]').should('exist');
    });

    it('Should work on desktop viewport', () => {
      cy.viewport(1920, 1080);
      cy.visit('/');
      
      cy.contains('h1').should('be.visible');
    });
  });

  describe('Error Handling', () => {
    it('Should show error on invalid page', () => {
      cy.visit('/invalid-page.html', { failOnStatusCode: false });
      
      // Should either show 404 or redirect
      cy.url().then((url) => {
        expect(
          url.includes('invalid-page') || 
          url.includes('home') || 
          url.includes('index')
        ).to.be.true;
      });
    });

    it('Should handle network errors gracefully', () => {
      cy.intercept('GET', '**/api/**', { forceNetworkError: true });
      cy.visit('/');
      
      // Should still be functional
      cy.contains('h1').should('exist');
    });
  });

  describe('Performance', () => {
    it('Should load home page quickly', () => {
      cy.visit('/', { onBeforeLoad: (win) => {
        win.performance.mark('start');
      }, onLoad: (win) => {
        win.performance.mark('end');
      }});
      
      cy.window().then((win) => {
        win.performance.measure('pageLoad', 'start', 'end');
        const measure = win.performance.getEntriesByName('pageLoad')[0];
        expect(measure.duration).to.be.lessThan(3000); // 3 seconds
      });
    });

    it('Should lazy load images', () => {
      cy.visit('/listings.html');
      
      cy.get('img[loading="lazy"]').should('exist');
    });
  });
});
