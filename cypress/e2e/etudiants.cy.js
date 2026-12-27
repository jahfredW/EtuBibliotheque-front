const ada = { id: 1, firstName: 'Ada', lastName: 'Lovelace', email: 'ada@example.com' };
const down = { statusCode: 500, body: {} };

const fill = () => {
  cy.get('#firstName').type('Ada');
  cy.get('#lastName').type('Lovelace');
  cy.get('#email').type('ada@example.com');
};

describe('Accès protégé', () => {
  it('renvoie un visiteur vers la connexion', () => {
    cy.visit('/students');
    cy.url().should('include', '/login');
  });

  it('déconnecte si le serveur refuse le token', () => {
    cy.intercept('GET', '/api/student', { statusCode: 401, body: {} });
    cy.visitLoggedIn('/students');
    cy.url().should('include', '/login');
  });
});

describe('Liste des étudiants', () => {
  it('affiche les étudiants et envoie le token', () => {
    cy.intercept('GET', '/api/student', [ada]).as('list');
    cy.visitLoggedIn('/students');
    cy.wait('@list').its('request.headers.authorization').should('match', /^Bearer /);
    cy.contains('td', 'ada@example.com');
  });

  it('indique une liste vide', () => {
    cy.intercept('GET', '/api/student', []);
    cy.visitLoggedIn('/students');
    cy.contains('Aucun étudiant enregistré.');
  });

  it('affiche une erreur de chargement', () => {
    cy.intercept('GET', '/api/student', down);
    cy.visitLoggedIn('/students');
    cy.contains('Erreur serveur (500).');
  });

  it('supprime après confirmation, et pas si on annule', () => {
    cy.intercept('GET', '/api/student', [ada]);
    cy.intercept('DELETE', '/api/student/1', { statusCode: 204 }).as('delete');
    cy.visitLoggedIn('/students');
    cy.once('window:confirm', () => false);
    cy.contains('button', 'Supprimer').click();
    cy.get('@delete.all').should('have.length', 0);
    cy.contains('button', 'Supprimer').click();
    cy.wait('@delete');
    cy.contains('Étudiant supprimé.');
  });

  it('affiche une erreur de suppression', () => {
    cy.intercept('GET', '/api/student', [ada]);
    cy.intercept('DELETE', '/api/student/1', down);
    cy.visitLoggedIn('/students');
    cy.contains('button', 'Supprimer').click();
    cy.contains('Erreur serveur (500).');
  });
});

describe('Détail d’un étudiant', () => {
  it('affiche la fiche', () => {
    cy.intercept('GET', '/api/student/1', ada);
    cy.visitLoggedIn('/students/1');
    cy.contains('E-mail : ada@example.com');
  });

  it('affiche une erreur si l’étudiant n’existe pas', () => {
    cy.intercept('GET', '/api/student/9', { statusCode: 404, body: { message: 'Étudiant introuvable' } });
    cy.visitLoggedIn('/students/9');
    cy.contains('Étudiant introuvable');
  });
});

describe('Formulaire étudiant', () => {
  beforeEach(() => cy.intercept('GET', '/api/student', [ada]));

  it('refuse un formulaire vide', () => {
    cy.visitLoggedIn('/students/new');
    cy.contains('button', 'Enregistrer').click();
    cy.contains('Le prénom est obligatoire').should('be.visible');
    cy.url().should('include', '/students/new');
  });

  it('ajoute un étudiant', () => {
    cy.intercept('POST', '/api/student', { statusCode: 201, body: ada }).as('create');
    cy.visitLoggedIn('/students/new');
    fill();
    cy.contains('button', 'Enregistrer').click();
    cy.wait('@create').its('request.body.email').should('eq', 'ada@example.com');
    cy.url().should('match', /\/students$/);
  });

  it('affiche une erreur à l’ajout', () => {
    cy.intercept('POST', '/api/student', { statusCode: 400, body: { message: 'E-mail déjà utilisé' } });
    cy.visitLoggedIn('/students/new');
    fill();
    cy.contains('button', 'Enregistrer').click();
    cy.contains('E-mail déjà utilisé');
  });

  it('pré-remplit puis modifie un étudiant', () => {
    cy.intercept('GET', '/api/student/1', ada);
    cy.intercept('PUT', '/api/student/1', ada).as('update');
    cy.visitLoggedIn('/students/1/edit');
    cy.get('#firstName').should('have.value', 'Ada').clear().type('Augusta');
    cy.contains('button', 'Enregistrer').click();
    cy.wait('@update').its('request.body.firstName').should('eq', 'Augusta');
  });

  it('affiche une erreur si la fiche à modifier ne se charge pas', () => {
    cy.intercept('GET', '/api/student/1', down);
    cy.visitLoggedIn('/students/1/edit');
    cy.contains('Erreur serveur (500).');
  });
});
