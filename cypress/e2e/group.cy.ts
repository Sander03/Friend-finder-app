const HOUR = 3_600_000;
const USER_ID = '11111111-1111-4111-8111-111111111111';

const group = (id: string, name: string, hoursLeft: number) => ({
  joined_at: new Date().toISOString(),
  groups: {
    id,
    name,
    event_name: '',
    join_code: id.toUpperCase(),
    center_lat: null,
    center_lng: null,
    ends_at: new Date(Date.now() + hoursLeft * HOUR).toISOString(),
    group_members: [{ count: 1 }],
  },
});

function openLoggedIn(path: string, groups: object[], settings: object = {}) {
  cy.intercept('GET', '**/rest/v1/group_members*', (req) => {
    const select = String(req.query.select);
    if (select.includes('groups')) req.reply(groups);
    else if (select === 'id') req.reply([{ id: 'lid-1' }, { id: 'lid-2' }]);
    else req.reply([{ id: 'lid-1', user_id: USER_ID, display_name: 'Test', color: '#FF6B4A' }]);
  }).as('members');
  cy.intercept('GET', '**/rest/v1/group_locations*', []);
  cy.intercept('GET', '**/rest/v1/places*', []);
  cy.intercept('POST', '**/rest/v1/locations*', { statusCode: 201 }).as('upload');
  cy.intercept('DELETE', '**/rest/v1/locations*', { statusCode: 204 }).as('stopSharing');

  cy.readFile('.env').then((env: string) => {
    const project = /EXPO_PUBLIC_SUPABASE_URL=["']?https?:\/\/([^.:/]+)/.exec(env)?.[1];
    cy.visit(path, {
      onBeforeLoad(win) {
        win.localStorage.setItem('waarbenje.settings', JSON.stringify({ language: 'nl', ...settings }));
        win.localStorage.setItem(
          `sb-${project}-auth-token`,
          JSON.stringify({
            access_token: 'test',
            refresh_token: 'test',
            token_type: 'bearer',
            expires_in: 86400,
            expires_at: Math.floor(Date.now() / 1000) + 86400,
            user: { id: USER_ID, email: 'test@example.com', user_metadata: { display_name: 'Test' } },
          }),
        );
        cy.stub(win.navigator.geolocation, 'watchPosition').callsFake((onPosition: PositionCallback) => {
          onPosition({ coords: { latitude: 50.88, longitude: 4.7, accuracy: 5, speed: 0 }, timestamp: Date.now() } as GeolocationPosition);
          return 1;
        });
      },
    });
  });
}

describe('Groepen en locatie delen', () => {
  it('wist je locatie in al je groepen als je delen uitzet in Instellingen', () => {
    openLoggedIn('/settings', [group('aaa', 'Strand', 5)]);
    cy.get('[data-testid="setting-share-location"]').click();
    cy.wait('@stopSharing').its('request.url').should('match', /member_id=in\.(\(|%28)lid-1(,|%2C)lid-2/);
  });

  it('gebruikt geen verlopen groep als actieve groep', () => {
    openLoggedIn('/', [group('aaa', 'Voorbij', -1)]);
    cy.get('[data-testid="empty-new-group"]').should('be.visible');
    cy.get('[data-testid="active-group"]').should('not.exist');
    cy.get('[data-testid="group-AAA"]').should('contain.text', 'Voorbij');
  });

  it('verstuurt je locatie zodra je de kaart opent', () => {
    openLoggedIn('/map', [group('aaa', 'Strand', 5)]);
    cy.wait('@upload').its('request.body').should('include', { member_id: 'lid-1', group_id: 'aaa', lat: 50.88 });
    cy.get('[data-testid="radar"]').should('be.visible');
  });

  it('laat je opnieuw proberen als het laden mislukt', () => {
    openLoggedIn('/', [group('aaa', 'Strand', 5)]);
    cy.get('[data-testid="active-group"]').should('be.visible');
    cy.intercept('GET', '**/rest/v1/group_members*', { statusCode: 400, body: { message: 'Failed to fetch' } });
    cy.reload();
    cy.contains('Geen verbinding').should('be.visible');
    cy.intercept('GET', '**/rest/v1/group_members*', (req) => {
      const select = String(req.query.select);
      req.reply(select.includes('groups') ? [group('aaa', 'Strand', 5)] : [{ id: 'lid-1', user_id: USER_ID, display_name: 'Test', color: '#FF6B4A' }]);
    });
    cy.get('[data-testid="retry"]').click();
    cy.get('[data-testid="active-group"]').should('contain.text', 'Strand');
  });

  it('toont databasefouten in de gekozen taal', () => {
    openLoggedIn('/new?mode=join', [], { language: 'en' });
    cy.intercept('POST', '**/rest/v1/rpc/join_group', { statusCode: 400, body: { message: 'Geen groep gevonden met deze code' } });
    cy.get('[data-testid="code-input"]').type('XXXXXX');
    cy.get('[data-testid="join-button"]').click();
    cy.contains('No group found with this code').should('be.visible');
  });
});
