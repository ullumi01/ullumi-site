import { defineConfig, devices } from '@playwright/test';

// PW_CHROMIUM_PATH : facultatif, pour utiliser un Chromium déjà installé.
const executablePath = process.env['PW_CHROMIUM_PATH'];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: process.env['CI'] ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4701',
    trace: 'off',
    ...(executablePath ? { launchOptions: { executablePath } } : {}),
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node tests/serveur.mjs',
    url: 'http://localhost:4701',
    reuseExistingServer: !process.env['CI'],
  },
});
