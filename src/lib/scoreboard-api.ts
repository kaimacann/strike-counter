/**
 * src/lib/scoreboard-api.ts
 * Wraps same-origin scoreboard requests with shared session credentials.
 */

/**
 * Sends a scoreboard request using the current browser session.
 *
 * @param path - Same-origin scoreboard API path.
 * @param init - Optional request method, headers and body.
 *
 * @return The parsed response body; throws when the request fails.
 */
export async function scoreboardApi<T>(path: string, init: RequestInit = {}): Promise<T> {
	const response = await fetch(path, { ...init, credentials: 'same-origin', headers: { Accept: 'application/json', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers } });
	const data = (await response.json().catch(() => ({}))) as T & { error?: string };
	if (!response.ok) throw new Error(data && typeof data === 'object' && 'error' in data ? String(data.error) : 'Scoreboard request failed.');
	return data;
}
