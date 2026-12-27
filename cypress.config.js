const { defineConfig } = require('cypress');
const fs = require('fs');
const MCR = require('monocart-coverage-reports');
const writeTestReport = require('./scripts/rapport-e2e');

// Couverture E2E : couverture V8 du navigateur, ramenée aux sources TypeScript par les sourcemaps
const coverage = MCR({
  name: 'Couverture E2E EtuBibliothèque',
  outputDir: './coverage-e2e',
  reports: ['v8', 'console-summary'],
  entryFilter: (entry) => /localhost:4300\/(main|chunk)[^/]*\.js/.test(entry.url),
  sourceFilter: (path) => path.includes('src/app/') && path.endsWith('.ts'),
});

module.exports = defineConfig({
  e2e: {
    baseUrl: 'http://localhost:4300',
    video: false,
    setupNodeEvents(on) {
      on('before:run', () => coverage.cleanCache());
      on('task', {
        async addCoverage(entries) {
          if (entries.length) await coverage.add(entries);
          return null;
        },
      });
      // Seuil de l'énoncé : 80 % minimum, sinon la commande échoue
      on('after:run', async (run) => {
        const results = await coverage.generate();
        // après generate, qui vide le dossier de sortie
        writeTestReport(run, fs);
        for (const metric of ['statements', 'branches', 'functions', 'lines']) {
          const pct = results.summary[metric].pct;
          if (pct < 80) throw new Error(`Couverture E2E ${metric} : ${pct} % (< 80 %)`);
        }
      });
    },
  },
});
