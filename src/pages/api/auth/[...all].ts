import { getAuthRuntime } from '../../../lib/auth-server';

export const prerender = false;
export const ALL = ({ request }: { request: Request }): Promise<Response> => getAuthRuntime().auth.handler(request);
