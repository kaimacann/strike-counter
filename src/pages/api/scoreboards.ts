import { getAuthRuntime } from '../../lib/auth-server';

export const prerender = false;

async function account(request: Request) {
  const { auth } = getAuthRuntime();
  const session = await auth.api.getSession({ headers: request.headers });
  return session?.user ? { id: session.user.id, email: session.user.email.toLowerCase() } : null;
}

export async function GET({ request }: { request: Request }): Promise<Response> {
  const user = await account(request);
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const result = await getAuthRuntime().pool.query(
    `SELECT b.id, b.owner_id, b.title, b.pitchers
       FROM public.scoreboards b
      WHERE b.owner_id = $1 OR EXISTS (
        SELECT 1 FROM public.scoreboard_shares s
         WHERE s.scoreboard_id = b.id AND s.strikee_email = $2
      )
      ORDER BY b.created_at ASC`,
    [user.id, user.email],
  );
  return Response.json(result.rows);
}

export async function POST({ request }: { request: Request }): Promise<Response> {
  const user = await account(request);
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { title?: unknown; pitchers?: unknown };
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  if (!title || title.length > 100 || !Array.isArray(body.pitchers)) return Response.json({ error: 'Invalid scoreboard.' }, { status: 400 });
  const result = await getAuthRuntime().pool.query(
    `INSERT INTO public.scoreboards (owner_id, title, pitchers)
     VALUES ($1, $2, $3::jsonb) RETURNING id, owner_id, title, pitchers`,
    [user.id, title, JSON.stringify(body.pitchers)],
  );
  return Response.json(result.rows, { status: 201 });
}

export async function PATCH({ request }: { request: Request }): Promise<Response> {
  const user = await account(request);
  if (!user) return Response.json({ error: 'Sign in required.' }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as { id?: unknown; pitchers?: unknown };
  if (typeof body.id !== 'string' || !Array.isArray(body.pitchers)) return Response.json({ error: 'Invalid scoreboard update.' }, { status: 400 });
  const result = await getAuthRuntime().pool.query(
    `UPDATE public.scoreboards b SET pitchers = $3::jsonb, updated_at = now()
      WHERE b.id = $1 AND (b.owner_id = $2 OR EXISTS (
        SELECT 1 FROM public.scoreboard_shares s
         WHERE s.scoreboard_id = b.id AND s.strikee_email = $4
      ))
      RETURNING b.id, b.owner_id, b.title, b.pitchers`,
    [body.id, user.id, JSON.stringify(body.pitchers), user.email],
  );
  if (!result.rows.length) return Response.json({ error: 'Scoreboard unavailable.' }, { status: 404 });
  return Response.json(result.rows);
}
