export type FetchResult<T> =
  | { ok: true; data: T; attempts: number }
  | { ok: false; error: { kind: 'http' | 'network'; status?: number; message: string }; attempts: number };

export async function fetchWithRetry<T>(
  url: string,
  options: { retries?: number; fetchFn?: typeof fetch } = {},
): Promise<FetchResult<T>> {
  const fetchFn = options.fetchFn ?? fetch;
  const retries = options.retries ?? 2;
  let attempts = 0;
  while (true) {
    attempts++;
    let res: Response;
    try {
      res = await fetchFn(url);
    } catch (err) {
      if (attempts > retries) return { ok: false, error: { kind: 'network', message: String(err) }, attempts };
      continue;
    }
    if (res.ok) return { ok: true, data: (await res.json()) as T, attempts };   // like line 5
    const retryable = res.status === 429 || res.status >= 500;                             // like line 6: 429, or 500 and above
    if (!retryable || attempts > retries) {                // like line 7
      return { ok: false, error: { kind: 'http', status: res.status, message: `HTTP ${res.status}` }, attempts };
    }
  }
}