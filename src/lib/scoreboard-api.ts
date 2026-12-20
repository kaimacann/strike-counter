/** Same-origin scoreboard requests protected by the shared Better Auth session. */
export async function scoreboardApi<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    ...init,
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
  });
  const data = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw new Error(data && typeof data === 'object' && 'error' in data ? String(data.error) : 'Scoreboard request failed.');
  return data;
}
