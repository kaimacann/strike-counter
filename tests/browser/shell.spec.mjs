/**
 * tests/browser/shell.spec.mjs
 * Exercises the prerendered, signed-out shell against local assets.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { expect } from '@playwright/test';
import { loadTest as test } from '@terra-symposium/reporting/playwright';
import path from 'node:path';
import { existsSync } from 'node:fs';
const root = path.resolve('../../dist/site');
test('prerendered shell hydrates without account access', async ({ page }) => {
	const errs = [];
	page.on('pageerror', err => errs.push(err.message));
	await page.route('**/*', route => {
		const u = new URL(route.request().url());
		if (u.origin !== 'http://127.0.0.1:4090') {
			errs.push(u.origin);
			return route.abort();
		}
		if (u.pathname.startsWith('/api/')) {
			if (route.request().method() !== 'GET') {
				errs.push(route.request().method());
				return route.abort();
			}
			return route.fulfill({ json: null });
		}
		const file = path.join(root, u.pathname === '/' ? 'index.html' : u.pathname);
		if (file.startsWith(root + '/') && existsSync(file)) return route.fulfill({ path: file });
		return route.fulfill({ status: 404 });
	});
	const response = await page.goto('http://127.0.0.1:4090/');
	expect(response.status()).toBe(200);
	expect(await response.text()).toContain('client="load"');
	await expect(page).toHaveTitle('Community Scoreboard');
	await expect(page.locator('astro-island[client=load]')).toHaveCount(1);
	await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
	await expect(page.getByText('Loading account…')).toHaveCount(0);
	await expect(page.getByRole('button').first()).toBeVisible();
	await expect(page.getByRole('button', { name: 'Increase strike count' })).toHaveCount(0);
	expect(errs).toEqual([]);
});
