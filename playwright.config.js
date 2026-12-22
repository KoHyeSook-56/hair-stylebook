import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests',
  testMatch: '**/*.spec.js',
  timeout: 60000,
  expect: { timeout: 15000 },
  workers: 1,
  use: {
    baseURL: process.env.APP_URL || 'http://127.0.0.1:5173',
    channel: 'chrome',
    trace: 'off',
  },
})
