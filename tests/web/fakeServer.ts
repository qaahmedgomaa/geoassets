import { vi } from 'vitest';

// A small fake of the API for front-end tests: routes "METHOD /path" -> handler returning [status, body].
export type Handler = (init: RequestInit) => [number, unknown?] | Promise<[number, unknown?]>;
export interface Call {
  method: string;
  path: string;
  headers: Record<string, string>;
  body: unknown;
}

export function fakeServer(routes: Record<string, Handler>) {
  const calls: Call[] = [];
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const path = typeof input === 'string' ? input : input.toString();
    const method = init.method ?? 'GET';
    calls.push({ method, path, headers: (init.headers ?? {}) as Record<string, string>, body: init.body instanceof FormData ? init.body : init.body ? JSON.parse(String(init.body)) : undefined });
    const handler = routes[`${method} ${path}`];
    if (!handler) return new Response(JSON.stringify({ error: { type: 'notFound', code: 'MSG-40' } }), { status: 404 });
    const [status, body] = await handler(init);
    return new Response(body === undefined ? null : JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  });
  vi.stubGlobal('fetch', fetchMock);
  return { calls, routes, fetchMock };
}

export const session = (role: 'ADMIN' | 'VIEWER' = 'ADMIN', token = 'tok-1') => ({
  user: { id: 1, fullName: role === 'ADMIN' ? 'مدير النظام' : 'Viewer One', username: role.toLowerCase(), role },
  csrfToken: token,
});

export const unauthorized: [number, unknown] = [401, { error: { type: 'auth', code: 'MSG-05' } }];
