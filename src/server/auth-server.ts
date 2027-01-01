/**
 * src/server/auth-server.ts
 * Lazily initializes the shared Better Auth server and database connection.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { createHostedDocsOtpSender } from '@terra-symposium/auth/docs/hosted-server';
import { createTerraAuth } from '@terra-symposium/auth/server';

// COMPONENTS
import { Pool } from 'pg';

let runtime: { auth: ReturnType<typeof createTerraAuth>; pool: Pool } | undefined;

/**
 * Returns the cached runtime or creates it from the app-owned server settings.
 *
 * @return The shared Auth instance and PostgreSQL pool.
 */
export function getAuthRuntime(): NonNullable<typeof runtime> {
	if (runtime) return runtime;
	const connectionString = process.env.DATABASE_URL;
	if (!connectionString) throw new Error('DATABASE_URL is required for Strike Counter authentication.');
	const secret = process.env.BETTER_AUTH_SECRET;
	if (!secret || secret.length < 32) throw new Error('BETTER_AUTH_SECRET must contain at least 32 characters.');
	const baseURL = process.env.BETTER_AUTH_URL || 'http://localhost:4030';
	const pool = new Pool({ connectionString });
	const sendVerificationOTP = createHostedDocsOtpSender(process.env, { appName: 'Strike Counter' });
	if (!sendVerificationOTP) throw new Error('Configure the shared Terra SMTP mailer before starting Strike Counter.');
	runtime = {
		pool,
		auth: createTerraAuth({ appName: 'Strike Counter', baseURL, trustedOrigins: [new URL(baseURL).origin], secret, database: pool, requireEmailVerification: true, sendVerificationOTP }),
	};
	return runtime;
}
