describe('Login screen', () => {
  beforeEach(() => {
    cy.visit('/login', {
      onBeforeLoad(win) {
        win.localStorage.setItem('waarbenje.settings', JSON.stringify({ language: 'nl', shareLocation: false }));
      },
    });
  });

  it('renders the login form', () => {
    cy.get('[data-testid="email-input"]').should('exist');
    cy.get('[data-testid="password-input"]').should('exist');
    cy.get('[data-testid="login-button"]').should('exist');
  });

  it('shows an error for empty fields', () => {
    cy.get('[data-testid="login-button"]').click();
    cy.contains('Vul alle velden in.').should('be.visible');
  });

  it('switches to the sign-up form', () => {
    cy.get('[data-testid="toggle-mode"]').click();
    cy.get('[data-testid="name-input"]').should('exist');
    cy.contains('Account maken').should('be.visible');
  });

  it('logs in, shows the home page and opens the friends map', () => {
    cy.env(['email', 'password']).then(({ email, password }) => {
      if (!email || !password) {
        cy.log('Geen testaccount meegegeven: test overgeslagen');
        return;
      }

      cy.get('[data-testid="email-input"]').type(email);
      cy.get('[data-testid="password-input"]').type(password);
      cy.get('[data-testid="login-button"]').click();

      cy.location('pathname').should('eq', '/');
      cy.contains('Jouw groepen').should('be.visible');
      cy.get('[data-testid="group-BENDE1"]').click();
      cy.location('pathname').should('eq', '/map');
      cy.contains('Vrienden').should('be.visible');
      cy.get('[data-testid="me-row"]').should('be.visible');
      cy.get('[data-testid="friend-Lotte"]').click();
      cy.location('pathname').should('eq', '/friend');
      cy.get('[data-testid="distance"]').should('be.visible');
    });
  });
});
