
module.exports = {
  preset: 'jest-preset-angular',
  roots: ['<rootDir>/src/'],
  testMatch: ['**/+(*.)+(spec).+(ts|js)'],
  setupFilesAfterEnv: ['<rootDir>/setup-jest.ts'],
  collectCoverage: true,
  coverageReporters: ['html', 'text'],
  // Mesurer tout le code, sauf les tests et les doublures
  collectCoverageFrom: ['src/app/**/*.ts', '!src/app/**/*.spec.ts', '!src/app/**/*-mock.service.ts'],
  // Échec sous les 80 % demandés
  coverageThreshold: { global: { statements: 80, branches: 80, functions: 80, lines: 80 } },
  // Rapport d'exécution des tests, livré avec la couverture
  reporters: [
    'default',
    ['jest-html-reporter', { pageTitle: 'Tests Jest - EtuBibliothèque', outputPath: 'coverage/tests-jest.html' }],
  ],
};
