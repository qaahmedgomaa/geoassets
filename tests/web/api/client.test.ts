import { afterEach, describe, expect, test, vi } from 'vitest';
import { api, ApiError, configureSession, setCsrfToken } from '../../../web/src/api/client';
import { fakeServer } from '../fakeServer';

// API layer (technical-spec 1.6, ADR-05): CSRF header, envelope, 401 / 403 csrf / network handling.
afterEach(() => {
  vi.unstubAllGlobals();
  setCsrfToken(null);
});

describe('api client', () => {
  test('sends X-CSRF-TOKEN on unsafe methods only, same-origin cookies', async () => {
    const s = fakeServer({ 'GET /api/x': () => [200, { ok: 1 }], 'POST /api/x': () => [204] });
    setCsrfToken('abc');
    await api.get('/api/x');
    await api.post('/api/x', { a: 1 });
    expect(s.calls[0]?.headers['X-CSRF-TOKEN']).toBeUndefined();
    expect(s.calls[1]?.headers['X-CSRF-TOKEN']).toBe('abc');
    expect(s.calls[1]?.body).toEqual({ a: 1 });
    expect(s.fetchMock.mock.calls[0]?.[1]?.credentials).toBe('same-origin');
  });

  test('error envelope -> ApiError with type, code and fields', async () => {
    fakeServer({ 'POST /api/x': () => [400, { error: { type: 'validation', fields: [{ field: 'name', code: 'MSG-02', params: { n: 100 } }] } }] });
    const err = await api.post('/api/x', {}).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect((err as ApiError).fields).toEqual([{ field: 'name', code: 'MSG-02', params: { n: 100 } }]);
  });

  test('401 ends the session, except for anonymous calls (login, first me)', async () => {
    fakeServer({ 'GET /api/x': () => [401, { error: { type: 'auth', code: 'MSG-05' } }] });
    const ended = vi.fn();
    configureSession({ sessionEnded: ended, refreshToken: async () => null });
    await api.get('/api/x', { anonymous: true }).catch(() => {});
    expect(ended).not.toHaveBeenCalled();
    const err = await api.get('/api/x').catch((e: unknown) => e);
    expect(ended).toHaveBeenCalledOnce();
    expect((err as ApiError).code).toBe('MSG-05');
  });

  test('403 csrf: the token is refreshed once and the request retried', async () => {
    let n = 0;
    const s = fakeServer({ 'DELETE /api/x/1': () => (n++ === 0 ? [403, { error: { type: 'csrf' } }] : [204]) });
    configureSession({ sessionEnded: () => {}, refreshToken: async () => 'fresh' });
    setCsrfToken('old');
    await api.delete('/api/x/1');
    expect(s.calls.map((c) => c.headers['X-CSRF-TOKEN'])).toEqual(['old', 'fresh']);
  });

  test('403 permission is not retried', async () => {
    const s = fakeServer({ 'POST /api/x': () => [403, { error: { type: 'forbidden', code: 'MSG-17' } }] });
    const refresh = vi.fn(async () => 'fresh');
    configureSession({ sessionEnded: () => {}, refreshToken: refresh });
    const err = await api.post('/api/x').catch((e: unknown) => e);
    expect((err as ApiError).code).toBe('MSG-17');
    expect(refresh).not.toHaveBeenCalled();
    expect(s.calls).toHaveLength(1);
  });

  test('no connection or a server error without envelope -> MSG-28', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    expect(((await api.get('/api/x').catch((e: unknown) => e)) as ApiError).code).toBe('MSG-28');
    vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>bad gateway</html>', { status: 502 })));
    expect(((await api.get('/api/x').catch((e: unknown) => e)) as ApiError).code).toBe('MSG-28');
  });
});
