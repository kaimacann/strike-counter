/**
 * tests/api.test.mjs
 * Verifies shared Auth and server-scoped scoreboard access.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

/*//////////////////////////////////////////////////
CONFIG
//////////////////////////////////////////////////*/

const [migration, auth, route, shares, client, gate, scoreboard, netlify] = await Promise.all([
	readFile(new URL('../migrations/0002_shared_terra_auth.sql', import.meta.url), 'utf8'),
	readFile(new URL('../src/server/auth-server.ts', import.meta.url), 'utf8'),
	readFile(new URL('../src/pages/api/scoreboards.ts', import.meta.url), 'utf8'),
	readFile(new URL('../src/pages/api/scoreboard-shares.ts', import.meta.url), 'utf8'),
	readFile(new URL('../src/lib/scoreboard-api.ts', import.meta.url), 'utf8'),
	readFile(new URL('../src/components/account-gate.tsx', import.meta.url), 'utf8'),
	readFile(new URL('../src/components/scoreboard.tsx', import.meta.url), 'utf8'),
	readFile(new URL('../config/astro.config.mjs', import.meta.url), 'utf8'),
]);

/*//////////////////////////////////////////////////
TESTS
//////////////////////////////////////////////////*/

test('Strike Counter uses the shared Auth gate with verified email and the shared SMTP transport', () => {
	assert.match(auth, /createTerraAuth/);
	assert.match(auth, /requireEmailVerification:\s*true/);
	assert.match(auth, /createHostedDocsOtpSender/);
	assert.match(auth, /DATABASE_URL/);
	assert.match(gate, /@terra-symposium\/auth\/docs\/gate/);
	assert.match(gate, /@terra-symposium\/auth\/docs\/dialog\.css/);
	assert.match(gate, /<AuthGate/);
	assert.match(gate, /Scoreboard account=\{user\}/);
});

test('the app runs authenticated API routes on the Netlify server adapter', () => {
	assert.match(netlify, /output:\s*'server'/);
	assert.match(netlify, /adapter:\s*netlify\(\)/);
	assert.match(route, /auth\.api\.getSession/);
	assert.match(route, /owner_id = \$1/);
	assert.match(route, /scoreboard_shares/);
});

test('database migration removes Neon Auth policy dependencies for server-owned queries', () => {
	assert.match(migration, /ALTER TABLE public\.scoreboards ENABLE ROW LEVEL SECURITY/);
	assert.match(migration, /ALTER TABLE public\.scoreboard_shares ENABLE ROW LEVEL SECURITY/);
	assert.match(migration, /DROP FUNCTION IF EXISTS public\.is_scoreboard_strikee/);
	assert.match(migration, /ALTER COLUMN owner_id DROP DEFAULT/);
});

test('browser scoreboard requests stay same-origin and sharing is owner-checked server-side', () => {
	assert.match(client, /credentials:\s*'same-origin'/);
	assert.match(scoreboard, /\/api\/scoreboards/);
	assert.match(scoreboard, /\/api\/scoreboard-shares/);
	assert.match(shares, /owner_id = \$2/);
	assert.match(shares, /auth\.api\.getSession/);
});
