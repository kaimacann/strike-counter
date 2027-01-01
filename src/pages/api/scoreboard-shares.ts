/**
 * src/pages/api/scoreboard-shares.ts
 * Creates or refreshes an owner-authorized scoreboard share.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { getAuthRuntime } from '../../server/auth-server';

export const prerender = false;
/**
 * Validates the session and invitation email before an owner-scoped insert.
 *
 * @param request - Incoming request with the scoreboard ID and strikee email.
 *
 * @return The saved share or a validation, authentication or authorization error.
 */
export async function POST({ request }: { request: Request }): Promise<Response> {
	const { auth } = getAuthRuntime();
	const session = await auth.api.getSession({ headers: request.headers });
	if (!session?.user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
	const body = (await request.json().catch(() => ({}))) as { scoreboard_id?: unknown; strikee_email?: unknown };
	const email = typeof body.strikee_email === 'string' ? body.strikee_email.trim().toLowerCase() : '';
	if (typeof body.scoreboard_id !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) || email === session.user.email.toLowerCase())
		return Response.json({ error: 'Enter a valid strikee email.' }, { status: 400 });
	const result = await getAuthRuntime().pool.query(
		`INSERT INTO public.scoreboard_shares (scoreboard_id, strikee_email)
      SELECT id, $3 FROM public.scoreboards WHERE id = $1 AND owner_id = $2
      ON CONFLICT (scoreboard_id, strikee_email) DO UPDATE SET strikee_email = EXCLUDED.strikee_email
      RETURNING scoreboard_id, strikee_email`,
		[body.scoreboard_id, session.user.id, email],
	);
	if (!result.rows.length) return Response.json({ error: 'Only the scoreboard owner can share it.' }, { status: 403 });
	return Response.json(result.rows, { status: 201 });
}
