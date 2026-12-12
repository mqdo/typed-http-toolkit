# typed-http-toolkit

![CI](https://github.com/mqdo/typed-http-toolkit/actions/workflows/ci.yml/badge.svg)

Typed webhook payload guard and fetchWithRetry for flaky SaaS APIs, with tests.

## Why

Apps that call SaaS APIs often get HTTP errors (for example HTTP 503). Without a retry, it returns the error immediately; with a careless retry, it can put burden to your server. This library handles HTTP request for you by wrapping your fetching inside a retry loop guard for maximum of two times (with 429 and 5xx requests only), so your customers don't need to worry about seeing error and reload too often.

## How to run

```bash
npm install
npm test
```

### Usage

```ts
import { fetchWithRetry } from './src/fetch.js';

type Shop = { id: number; plan: string };

// The README example (a draft):
async function main() {
  const r = await fetchWithRetry<Shop>('https://api.example.com/shops/42');
  if (r.ok) {
    console.log(`plan: ${r.data.plan} (after ${r.attempts} attempts)`);
  } else {
    console.log(`failed: ${r.error.message} (after ${r.attempts} attempts)`);
  };
}
main();
```

## How it works

Inside, "fetchWithRetry()" has a loop for fetching. By default, it tries to fetch a request for maximum of one try and two retries (three attempts, however, the number of retries can be adjusted).

- It will retry if runs into 429 or 5xx requests, or seeing an error, and returns ok: false instead of throwing errors (as throwing errors can make the caller crashed) after reaching maximum retries or returns ok: true with actual data.
- If it runs into other HTTP statuses (such as 400, 404, etc), the fetching process will be stopped and an ok: false response is returned.

## Debugging story

- **Symptom:** new 503 test fail with attempts: 1 instead of 2
- **Evidence:** I checked the code and found an old call above the loop (res = await fetchFn(url))
- **Root cause:** that old call eats up the 503 request
- **Fix:** delete the line; the test "503" now protects it

## Limitations and next steps

- No wait between attempts yet: will be helpful during an outage of the server.
- A 200 answer with a non-JSON body still throws an error as await res.json() is put outside of a try...catch bracket.
- Use it only for requests that are safe to repeat, because it could adjust data twice or worse, charge customer twice.

## License

MIT