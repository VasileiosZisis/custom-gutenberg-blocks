import { defineConfig } from '@playwright/test';

export default defineConfig( {
	testDir: './tests/e2e',
	workers: 1,
	timeout: 90_000,
	expect: { timeout: 10_000 },
	use: {
		actionTimeout: 12_000,
		baseURL: process.env.WP_BASE_URL || 'http://localhost:8889',
		trace: 'retain-on-failure',
		viewport: { width: 1440, height: 1100 },
	},
} );
