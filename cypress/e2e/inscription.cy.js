describe('Création d’un compte agent', () => {
  const fill = () => {
    cy.get('[formcontrolname=firstName]').type('Ada');
    cy.get('[formcontrolname=lastName]').type('Lovelace');
    cy.get('[formcontrolname=login]').type('ada');
    cy.get('[formcontrolname=password]').type('secret');
  };

  beforeEach(() => cy.visit('/register'));

  it('signale les champs obligatoires puis les efface avec Cancel', () => {
    cy.contains('button', 'Register').click();
    cy.contains('First Name is required');
    cy.contains('password is required');
    cy.contains('button', 'Cancel').click();
    cy.contains('First Name is required').should('not.exist');
  });

  it('crée le compte et envoie vers la connexion', () => {
    cy.intercept('POST', '/api/register', { statusCode: 201 }).as('register');
    fill();
    cy.contains('button', 'Register').click();
    cy.wait('@register').its('request.body').should('include', { login: 'ada', firstName: 'Ada' });
    cy.url().should('include', '/login');
  });

  it('affiche l’erreur du serveur', () => {
    cy.intercept('POST', '/api/register', { statusCode: 400, body: { message: 'Login déjà utilisé' } });
    fill();
    cy.contains('button', 'Register').click();
    cy.contains('Login déjà utilisé');
  });
});
