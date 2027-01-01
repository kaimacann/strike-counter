/**
 * src/pages/api/docs/auth/check-email.ts
 * Provides the shared account email check against the project database.
 */

/*//////////////////////////////////////////////////
IMPORTS
//////////////////////////////////////////////////*/

// API
import { checkHostedDocsEmail } from '@terra-symposium/auth/docs/hosted-server';
import { getAuthRuntime } from '../../../../server/auth-server';

export const prerender = false;
/**
 * Delegates an email check to the shared hosted Auth helper.
 *
 * @param request - Incoming email-check request.
 *
 * @return The shared helper's response.
 */
export const POST = ({ request }: { request: Request }): Promise<Response> => checkHostedDocsEmail(request, getAuthRuntime().pool);
