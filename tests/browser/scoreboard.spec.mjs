/**
 * tests/browser/scoreboard.spec.mjs
 * Checks the authored scoreboard with synthetic local state.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { loadTest as test } from '@terra-symposium/reporting/playwright';
import { expect } from '@playwright/test';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import postcss from 'postcss';
import tailwind from 'tailwindcss';

const origin = 'http://127.0.0.1:4573';
let script, css;

// Mount the real component without starting the production auth or database stack.
test.beforeAll(async () => {
	script = (
		await build({
			stdin: {
				contents: `import { createRoot } from 'react-dom/client';
        import Scoreboard from './src/components/scoreboard';
        createRoot(document.querySelector('#root')).render(
          <Scoreboard account={{id:'owner',email:'owner@example.invalid'}} signOut={async () => {}} />
        );`,
				resolveDir: process.cwd() + '/../../',
				loader: 'tsx',
			},
			bundle: true,
			write: false,
			tsconfig: '../../config/tsconfig.json',
			define: { 'process.env.NODE_ENV': '"production"' },
		})
	).outputFiles[0].text;
	css = (await postcss([tailwind('../../config/tailwind.config.mjs')]).process(await readFile('../../src/styles.css', 'utf8'), { from: '../../src/styles.css' })).css;
});

test('persist strikes, enforce both bounds and reset the out announcement', async ({ page, load }) => {
	const board = {
		id: 'board',
		title: 'Practice',
		owner_id: 'owner',
		pitchers: [
			{ id: 'p1', name: 'Player One', strikes: 1 },
			{ id: 'p2', name: 'Player Two', strikes: 2 },
		],
	};
	const errs = [];
	const writes = [];
	page.on('pageerror', err => errs.push(err.message));
	await page.route('**/*', async route => {
		const request = route.request();
		const url = new URL(request.url());
		if (url.origin === origin) {
			if (url.pathname === '/')
				return route.fulfill({
					contentType: 'text/html',
					body: '<!doctype html><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/styles.css"><div id="root"></div><script src="/app.js"></script>',
				});
			if (url.pathname === '/app.js') return route.fulfill({ contentType: 'application/javascript', body: script });
			if (url.pathname === '/styles.css') return route.fulfill({ contentType: 'text/css', body: css });
			if (url.pathname === '/effects.css') return route.fulfill({ path: '../../src/effects.css' });
			if (['/fonts/AUTHENTICSans-90.woff2', '/fonts/AUTHENTICSans-130.woff2'].includes(url.pathname)) {
				return route.fulfill({ path: '../../public' + url.pathname });
			}
			if (url.pathname === '/fonts/Playball-Regular.ttf') return route.fulfill({ path: '../../public/fonts/Playball-Regular.ttf' });
			if (url.pathname.startsWith('/images/'))
				return route.fulfill({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><circle cx="48" cy="48" r="45" fill="tan"/></svg>' });
			if (url.pathname === '/api/scoreboards') {
				if (request.method() === 'PATCH') {
					const body = request.postDataJSON();
					writes.push(body);
					board.pitchers = body.pitchers;
				} else if (request.method() !== 'GET') errs.push(request.method());
				return route.fulfill({ json: [board] });
			}
		}
		errs.push(request.url());
		return route.abort();
	});
	await load.measure('open scoreboard', () => page.goto(origin));
	const up = page.getByRole('button', { name: 'Increase strike count' });
	const down = page.getByRole('button', { name: 'Decrease strike count' });
	await expect(up).toBeEnabled();
	await expect(down).toBeDisabled();
	const out = page.getByRole('status').filter({ hasText: "YOU'RE OUT" });
	for (const [index, strikes] of [2, 3, 2, 1].entries()) {
		await (index < 2 ? up : down).click();
		await expect.poll(() => writes.length).toBe(index + 1);
		expect(writes[index]).toEqual({
			id: 'board',
			pitchers: [
				{ id: 'p1', name: 'Player One', strikes },
				{ id: 'p2', name: 'Player Two', strikes: 2 },
			],
		});
		await expect(page.getByText('0' + strikes, { exact: true })).toBeVisible();
		if (strikes === 3) {
			await expect(up).toBeDisabled();
			await expect(out).toHaveCount(1);
			await load.measure('reload scoreboard', () => page.reload());
			await expect(out).toHaveCount(1);
		} else await expect(out).toHaveCount(0);
	}
	await expect(down).toBeDisabled();
	expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
	expect(errs).toEqual([]);
});
