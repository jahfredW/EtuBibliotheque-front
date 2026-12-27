// Rapport HTML des tests Cypress : un tableau par fichier de test
module.exports = (run, fs) => {
  if (!run.runs) return;
  const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const tables = run.runs
    .map((spec) => {
      const rows = spec.tests
        .map((t) => `<tr><td>${escape(t.title.join(' › '))}</td><td>${t.state}</td></tr>`)
        .join('');
      return `<h2>${escape(spec.spec.name)}</h2><table border="1" cellpadding="4">${rows}</table>`;
    })
    .join('');
  fs.mkdirSync('coverage-e2e', { recursive: true });
  fs.writeFileSync(
    'coverage-e2e/tests-e2e.html',
    `<meta charset="utf-8"><title>Tests E2E</title><h1>Tests E2E : ${run.totalPassed}/${run.totalTests} réussis</h1>${tables}`,
  );
};
