// Mesure de la couverture via le protocole de débogage de Chromium
const cdp = (command, params = {}) =>
  Cypress.automation('remote:debugger:protocol', { command, params });

beforeEach(() => {
  cy.wrap(null, { log: false }).then(async () => {
    await cdp('Profiler.enable');
    await cdp('Debugger.enable');
    await cdp('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
  });
});

afterEach(() => {
  cy.wrap(null, { log: false })
    .then(async () => {
      const { result } = await cdp('Profiler.takePreciseCoverage');
      const app = result.filter((e) => /localhost:4300\/(main|chunk)[^/]*\.js/.test(e.url));
      const entries = [];
      for (const entry of app) {
        const { scriptSource } = await cdp('Debugger.getScriptSource', { scriptId: entry.scriptId });
        entries.push({ ...entry, source: scriptSource });
      }
      return entries;
    })
    .then((entries) => cy.task('addCoverage', entries, { log: false }));
});

// Faux token non signé : le front ne lit que la date d'expiration, le back n'est pas appelé
Cypress.Commands.add('visitLoggedIn', (url) => {
  const exp = Math.floor(Date.now() / 1000) + 3600;
  const token = `x.${btoa(JSON.stringify({ exp }))}.x`;
  cy.visit(url, { onBeforeLoad: (win) => win.localStorage.setItem('token', token) });
});
