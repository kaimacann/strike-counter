/**
 * src/pages/api/auth/[...all].ts
 * Forwards same-origin authentication requests to the shared server.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { getAuthRuntime } from '../../../server/auth-server';

export const prerender = false;
/**
 * Dispatches the incoming request to the shared Better Auth handler.
 *
 * @param request - Incoming authentication request.
 *
 * @return The Auth handler response.
 */
export const ALL = ({ request }: { request: Request }): Promise<Response> => getAuthRuntime().auth.handler(request);
