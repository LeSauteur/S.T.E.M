import { defineConfig } from '@playwright/test';
import { existsSync } from 'node:fs';

const localChrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.js',
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: existsSync(localChrome) ? { executablePath: localChrome } : {}
  },
  webServer: { command: 'npm start', url: 'http://127.0.0.1:4173/S.T.E.M/', timeout: 15000 }
});
