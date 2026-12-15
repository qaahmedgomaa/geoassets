import type { FieldErrorDto } from './types';

// API layer (technical-spec 1.6): same-origin cookie, X-CSRF-TOKEN on unsafe methods, error envelope parsed into
// ApiError, 401 -> session ended (login + MSG-05), 403 csrf -> refresh the token once, network error -> MSG-28.
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly type: string,
    readonly code: string | undefined,
    readonly fields: FieldErrorDto[] = [],
    readonly body: unknown = undefined,
  ) {
    super(`${status} ${type} ${code ?? ''}`.trim());
  }
}

let csrfToken: string | null = null;
let onSessionEnded: (() => void) | null = null;
let refreshToken: (() => Promise<string | null>) | null = null;

export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

/** Set by the session provider: what to do when the server says the session is over, and how to get a new token. */
export function configureSession(handlers: { sessionEnded: () => void; refreshToken: () => Promise<string | null> }): void {
  onSessionEnded = handlers.sessionEnded;
  refreshToken = handlers.refreshToken;
}

export interface RequestOptions {
  body?: unknown;
  /** The login and first "me" calls handle 401 themselves: no "session ended" for them. */
  anonymous?: boolean;
  signal?: AbortSignal;
}

const UNSAFE = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

async function send(method: string, path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const form = options.body instanceof FormData; // multipart (image upload, F-05): the browser sets the boundary
  if (options.body !== undefined && !form) headers['Content-Type'] = 'application/json';
  if (UNSAFE.has(method) && csrfToken) headers['X-CSRF-TOKEN'] = csrfToken;
  try {
    return await fetch(path, {
      method,
      headers,
      credentials: 'same-origin',
      body: options.body === undefined ? undefined : form ? (options.body as FormData) : JSON.stringify(options.body),
      signal: options.signal,
    });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new ApiError(0, 'network', 'MSG-28'); // no connection
  }
}

async function readError(res: Response): Promise<ApiError> {
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    body = undefined;
  }
  const err = (body as { error?: { type?: string; code?: string; fields?: FieldErrorDto[] } } | undefined)?.error;
  const code = err?.code ?? (res.status >= 500 || !err ? 'MSG-28' : undefined);
  return new ApiError(res.status, err?.type ?? 'server', code, err?.fields ?? [], body);
}

export async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  let res = await send(method, path, options);

  if (res.status === 403 && UNSAFE.has(method) && refreshToken) {
    const first = await readError(res);
    if (first.type !== 'csrf') throw first;
    setCsrfToken(await refreshToken()); // the token is bound to the session: fetch a fresh one, retry once
    res = await send(method, path, options);
  }

  if (res.ok) {
    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  const error = await readError(res);
  if (res.status === 401 && !options.anonymous) onSessionEnded?.();
  throw error;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, { ...options, body }),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
  request,
};
