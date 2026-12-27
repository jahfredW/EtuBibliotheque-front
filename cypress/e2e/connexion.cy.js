// Les appels d'API sont simulés avec cy.intercept (recommandation de l'énoncé)
describe('Accueil et connexion', () => {
  beforeEach(() => cy.intercept('GET', '/api/student', []).as('list'));

  it('propose la connexion et la création de compte à un visiteur', () => {
    cy.visit('/');
    cy.contains('a', 'Créer un compte agent').should('be.visible');
    cy.get('nav').contains('Se connecter').click();
    cy.url().should('include', '/login');
  });

  it('signale les champs obligatoires', () => {
    cy.visit('/login');
    cy.contains('button', 'Se connecter').click();
    cy.contains('Le login est obligatoire');
    cy.contains('Le mot de passe est obligatoire');
  });

  it('connecte un agent puis le déconnecte', () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    cy.intercept('POST', '/api/login', { token: `x.${btoa(JSON.stringify({ exp }))}.x` }).as('login');
    cy.visit('/login');
    cy.get('#login').type('agent');
    cy.get('#password').type('secret');
    cy.contains('button', 'Se connecter').click();
    cy.wait('@login').its('request.body').should('deep.equal', { login: 'agent', password: 'secret' });
    cy.url().should('include', '/students');
    cy.contains('button', 'Se déconnecter').click();
    cy.contains('a', 'Créer un compte agent');
  });

  it('affiche une erreur si le mot de passe est faux', () => {
    cy.intercept('POST', '/api/login', { statusCode: 401, body: {} });
    cy.visit('/login');
    cy.get('#login').type('agent');
    cy.get('#password').type('faux');
    cy.contains('button', 'Se connecter').click();
    cy.contains('Identifiant ou mot de passe incorrect.');
  });

  it('affiche le message du serveur en cas de panne', () => {
    cy.intercept('POST', '/api/login', { statusCode: 500, body: { message: 'base indisponible' } });
    cy.visit('/login');
    cy.get('#login').type('agent');
    cy.get('#password').type('secret');
    cy.contains('button', 'Se connecter').click();
    cy.contains('Connexion impossible : base indisponible');
  });

  it('affiche les accès aux étudiants sur l’accueil une fois connecté', () => {
    cy.visitLoggedIn('/');
    cy.contains('a', 'Voir les étudiants').click();
    cy.url().should('include', '/students');
  });

  it('renvoie une adresse inconnue vers l’accueil', () => {
    cy.visit('/nimporte-quoi');
    cy.contains('h1', 'EtuBibliothèque');
  });
});
