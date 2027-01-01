/**
 * tests/browser/playwright.config.mjs
 * Configures Chromium and native reporting at all six widths.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { defineConfig } from '@playwright/test';
import { withResponsivePlaywright } from '@terra-symposium/reporting/viewports';

// DATA
import { VISUAL_VIEWPORTS } from '@terra-symposium/reporting/viewports';

export default withResponsivePlaywright(
	defineConfig({
		forbidOnly: true,
		retries: 0,
		workers: 1,
		expect: { timeout: 2000 },
		use: { actionTimeout: 2000, navigationTimeout: 5000, serviceWorkers: 'block' },
		projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
		reporter: [['list'], ['junit', { outputFile: '../results/browser.xml' }]],
	}),
	{ viewportCatalog: VISUAL_VIEWPORTS, outputDir: '../results/browser', outputRoot: '../results/visual', screenshotsDirectory: '../results/visual/screenshots' },
);
