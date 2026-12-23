import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  // Uses an installed browser, so there is none to download. Windows comes with Edge.
  use: {
    channel: process.platform === 'win32' ? 'msedge' : 'chrome',
    viewport: { width: 1000, height: 800 },
  },
});
