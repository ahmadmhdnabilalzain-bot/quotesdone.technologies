import { handleRequest } from './handler';
import type { Env } from './types';

/** Reachable only through the Pages service binding: no route, no subdomain. */
export default {
  fetch(request: Request, env: Env): Promise<Response> {
    return handleRequest(request, env);
  },
};
