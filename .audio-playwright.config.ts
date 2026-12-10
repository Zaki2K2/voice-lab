import { defineConfig } from '@playwright/test';
export default defineConfig({ timeout: 90000, testDir: './tests', testMatch: 'audio.spec.ts', use: { baseURL: 'http://localhost:3000', channel: 'chrome', headless: true } });

