const visitWithSettings = (path: string, settings: Record<string, unknown>) =>
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem('waarbenje.settings', JSON.stringify({ shareLocation: false, ...settings }));
    },
  });

describe('Settings: language and theme', () => {
  it('shows the app in English when English is chosen', () => {
    visitWithSettings('/login', { language: 'en' });
    cy.contains('Log in').should('be.visible');
    cy.contains('No account yet? Sign up').should('be.visible');
  });

  it('shows the app in Dutch when Dutch is chosen', () => {
    visitWithSettings('/login', { language: 'nl' });
    cy.contains('Aanmelden').should('be.visible');
  });

  it('uses the light theme when light is chosen', () => {
    visitWithSettings('/login', { language: 'nl', theme: 'light' });
    cy.get('[data-testid="login-button"]').should('be.visible');
    cy.contains('Waarbenje').should('have.css', 'color', 'rgb(20, 22, 27)');
  });

  it('uses the dark theme when dark is chosen', () => {
    visitWithSettings('/login', { language: 'nl', theme: 'dark' });
    cy.get('[data-testid="login-button"]').should('be.visible');
    cy.contains('Waarbenje').should('have.css', 'color', 'rgb(242, 243, 245)');
  });

  it('changes language and theme from the settings screen', () => {
    cy.env(['email', 'password']).then(({ email, password }) => {
      if (!email || !password) {
        cy.log('Geen testaccount meegegeven: test overgeslagen');
        return;
      }

      visitWithSettings('/login', { language: 'nl', theme: 'dark' });
      cy.get('[data-testid="email-input"]').type(email);
      cy.get('[data-testid="password-input"]').type(password);
      cy.get('[data-testid="login-button"]').click();
      cy.location('pathname').should('eq', '/');

      cy.get('[data-testid="settings-button"]').click();
      cy.location('pathname').should('eq', '/settings');

      cy.get('[data-testid="setting-language-en"]').click();
      cy.contains('Settings').should('be.visible');
      cy.contains('Appearance').should('be.visible');

      cy.get('[data-testid="setting-theme-light"]').click();
      cy.contains('Settings').should('have.css', 'color', 'rgb(20, 22, 27)');

      cy.get('[data-testid="setting-language-nl"]').click();
      cy.contains('Instellingen').should('be.visible');
    });
  });
});
