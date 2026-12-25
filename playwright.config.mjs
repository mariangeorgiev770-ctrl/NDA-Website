import { defineConfig } from '@playwright/test';
export default defineConfig({
 testDir: './tests', timeout: 30000, fullyParallel: true,
 use: { baseURL: 'http://127.0.0.1:4173', browserName:'chromium', screenshot:'only-on-failure' },
 webServer: { command:'node scripts/serve.mjs',url:'http://127.0.0.1:4173',reuseExistingServer:true },
 reporter:'list'
});
