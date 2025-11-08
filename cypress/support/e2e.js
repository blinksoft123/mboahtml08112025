// Cypress E2E Support
// Add custom commands and configurations here

// Disable uncaught exception handling for Supabase auth errors
Cypress.on('uncaught:exception', (err, runnable) => {
  // Return false to prevent Cypress from failing the test
  if (err.message.includes('Cannot read properties of null')) {
    return false;
  }
  return true;
});

// Helper command to login
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login.html');
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').type(password);
  cy.contains('button', 'Connexion').click();
  cy.url().should('include', 'dashboard');
});

// Helper command to register
Cypress.Commands.add('register', (name, email, password) => {
  cy.visit('/register.html');
  cy.get('input[type="text"]').first().type(name);
  cy.get('input[type="email"]').type(email);
  cy.get('input[type="password"]').first().type(password);
  cy.get('input[type="password"]').last().type(password);
  cy.contains('button', 'S\'inscrire').click();
  cy.url().should('include', 'dashboard');
});

// Helper command to logout
Cypress.Commands.add('logout', () => {
  cy.contains('button', 'Déconnexion').click();
  cy.url().should('include', 'login');
});

// Helper to wait for loading
Cypress.Commands.add('waitForLoading', () => {
  cy.get('[class*="loading"]', { timeout: 10000 }).should('not.exist');
});

// Helper to check auth state
Cypress.Commands.add('checkAuth', () => {
  cy.window().then((win) => {
    expect(win.localStorage.getItem('sb-token')).to.exist;
  });
});

// Before each test, clear any authentication
beforeEach(() => {
  cy.clearLocalStorage();
  cy.clearCookies();
});
