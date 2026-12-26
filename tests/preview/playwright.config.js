import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:8795'

export default defineConfig({
  testDir: '.',
  use: { baseURL, reducedMotion: 'reduce', viewport: { width: 375, height: 812 } },
  webServer: {
    command: 'npm run worker:dev -- --local --ip 127.0.0.1 --port 8795 --env-file .dev.vars.example --var LIVE_AI_ENABLED:false --show-interactive-dev-session=false',
    cwd: process.cwd(),
    url: baseURL,
    reuseExistingServer: false,
    env: { WRANGLER_SEND_METRICS: 'false' },
  },
})
