import { describe, it, expect } from 'vitest';
import { fetchWithRetry } from '../src/fetch.js';

// Returns the given responses one after another, and counts the calls.
function fakeFetch(responses: Response[]) {
  let calls = 0;
  const fn = async () => responses[Math.min(calls++, responses.length - 1)];
  return { fn: fn as unknown as typeof fetch, calls: () => calls };
};

function failingFetch() {
  let calls = 0;
  const fn = async () => {
    calls++;
    throw new TypeError('fetch failed');
  };
  return { fn: fn as unknown as typeof fetch, calls: () => calls };
};

describe('fetchWithRetry', () => {
  it('returns the data on 200', async () => {                         // like line 1
    const f = fakeFetch([new Response('{ "id": 1 }', { status: 200 })]);        // like line 2: body {"id":1}, as real JSON
    const r = await fetchWithRetry('https://x.test', { fetchFn: f.fn });         // like line 3: call YOUR function
    expect(r).toEqual({ ok: true, data: { id: 1 }, attempts: 1 });  // like 23 Nov: the whole result
  });
  it('retries a 503 and succeeds on the second attempt', async () => {
    const f = fakeFetch([new Response('', { status: 503 }), new Response('{"id":1}', { status: 200 })]);
    const r = await fetchWithRetry('https://x.test', { fetchFn: f.fn });
    expect(r).toEqual({ ok: true, data: { id: 1 }, attempts: 2 });
  });
  it('gives up after 3 attempts when the server is always busy', async () => {
    const f = fakeFetch([new Response('', { status: 503 })]);
    const r = await fetchWithRetry('https://x.test', { fetchFn: f.fn });
    expect(r).toEqual({ ok: false, error: { kind: 'http', status: 503, message: 'HTTP 503' }, attempts: 3 });
    expect(f.calls()).toBe(3);
  });
  it('does not retry a 404', async () => {
    const f = fakeFetch([new Response('', { status: 404 })]);
    const r = await fetchWithRetry('https://x.test', { fetchFn: f.fn });
    expect(r).toEqual({ ok: false, error: { kind: 'http', status: 404, message: 'HTTP 404' }, attempts: 1 });
    expect(f.calls()).toBe(1);
  });
  it('retries a network error, then returns it (never throws)', async () => {
    const f = failingFetch();
    const r = await fetchWithRetry('https://x.test', { fetchFn: f.fn });
    expect(r).toEqual({ ok: false, error: { kind: 'network', message: 'TypeError: fetch failed' }, attempts: 3 });
    expect(f.calls()).toBe(3);
  });
});