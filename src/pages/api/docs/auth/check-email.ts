import { checkHostedDocsEmail } from '@terra-symposium/auth/docs/hosted-server';
import { getAuthRuntime } from '../../../../lib/auth-server';

export const prerender = false;
export const POST = ({ request }: { request: Request }): Promise<Response> => checkHostedDocsEmail(request, getAuthRuntime().pool);
