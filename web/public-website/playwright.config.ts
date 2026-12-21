import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'desktop',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
    {
      name: 'iphone',
      use: {
        ...devices['iPhone 13'],
      },
    },
    {
      name: 'android',
      use: {
        ...devices['Pixel 5'],
      },
    },
  ],
  webServer: {
    command: 'npm start',
    url: 'http://127.0.0.1:3000/api/health',
    env: {
      EMAIL_TRANSPORT: 'json',
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/sunnext_test',
      ENQUIRY_TO_EMAIL: 'test@example.com',
      SMTP_USER: 'test@example.com',
      SMTP_PASS: 'test',
      SMTP_FROM_EMAIL: 'test@example.com',
    },
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
