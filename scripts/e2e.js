// Démarre le front sur le port 4300, lance Cypress, puis arrête le serveur
const { spawn } = require('child_process');
const cypress = require('cypress');

const url = 'http://localhost:4300';
const server = spawn(process.execPath, [require.resolve('@angular/cli/bin/ng.js'), 'serve', '--port', '4300'], {
  stdio: 'ignore',
});

async function waitForServer() {
  for (let i = 0; i < 180; i++) {
    const ok = await fetch(url).then((r) => r.ok).catch(() => false);
    if (ok) return;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`Le front ne répond pas sur ${url}`);
}

(async () => {
  try {
    await waitForServer();
    const result = await cypress.run();
    process.exitCode = result.status === 'failed' || result.totalFailed > 0 ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    server.kill();
  }
})();
