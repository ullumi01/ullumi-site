import { defineConfig, devices } from '@playwright/test';

// PW_CHROMIUM_PATH : facultatif, pour utiliser un Chromium déjà installé.
const executablePath = process.env['PW_CHROMIUM_PATH'];
// PORT : facultatif (4701 par défaut), pour faire tourner deux copies du dépôt côte à côte
// sans que l'une teste le site de l'autre (reuseExistingServer).
const port = Number(process.env['PORT'] ?? 4701);
const base = `http://localhost:${port}`;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: base,
    trace: 'off',
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `PORT=${port} node tests/serveur.mjs`,
    url: base,
    reuseExistingServer: !process.env['CI'],
  },
});
