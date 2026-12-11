window.LESSONS.push({
  id: 'async-patterns',
  title: 'Async Patterns: Timeouts, Retries & Cancellation',
  summary: 'The recipes real apps need: give up after a timeout, retry with backoff, cancel with AbortController, debounce and throttle, and limit how many tasks run at once.',
  sections: [
    {
      heading: 'Timeouts with Promise.race',
      html: `
        <p>A network request can hang for a long time. Wrap any promise in a <b>timeout</b> by racing it against a timer that rejects. Whichever settles first wins.</p>`,
      examples: [
        {
          code: `function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Timed out after " + ms + " ms")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

const slow = new Promise((resolve) => setTimeout(() => resolve("data"), 2000));
const fast = new Promise((resolve) => setTimeout(() => resolve("data"), 100));

withTimeout(fast, 500).then(console.log);
withTimeout(slow, 500).catch((e) => console.log(e.message));`
        }
      ],
      tip: 'Clearing the timer in finally matters: otherwise a forgotten timer keeps running after the race is over.'
    },
    {
      heading: 'Retry with exponential backoff',
      html: `
        <p>Some failures are temporary (a busy server, a flaky connection). <b>Retrying</b> helps, but hammering a struggling server makes things worse. <b>Exponential backoff</b> waits longer after each failure: 100 ms, 200 ms, 400 ms... Real systems also add a little random <b>jitter</b> so many clients do not retry at the same instant.</p>
        <p>Only retry errors that might go away (timeouts, 503s), not ones that never will (a 404, bad input).</p>`,
      examples: [
        {
          code: `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function retry(task, { attempts = 3, baseDelay = 100 } = {}) {
  for (let i = 1; ; i++) {
    try {
      return await task(i);
    } catch (err) {
      if (i >= attempts) throw err;
      const wait = baseDelay * 2 ** (i - 1);
      console.log("attempt " + i + " failed (" + err.message + "), waiting " + wait + " ms");
      await sleep(wait);
    }
  }
}

let calls = 0;
const flaky = async () => { calls++; if (calls < 3) throw new Error("busy"); return "success on try " + calls; };
retry(flaky).then(console.log);`
        }
      ]
    },
    {
      heading: 'Cancelling with AbortController',
      html: `
        <p>An <code>AbortController</code> lets you cancel work that has already started. You pass its <code>signal</code> to the work; calling <code>controller.abort()</code> fires the signal. <code>fetch</code> accepts a signal directly (<code>fetch(url, { signal })</code>), and your own functions can listen for it too.</p>
        <p>Typical use: the user types a new search before the old one finished, so you cancel the old request.</p>`,
      examples: [
        {
          code: `function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => resolve("finished " + ms + " ms"), ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(id);
      reject(new DOMException("Cancelled", "AbortError"));
    });
  });
}

const controller = new AbortController();
wait(1000, controller.signal)
  .then(console.log)
  .catch((e) => console.log(e.name + ": " + e.message));
setTimeout(() => controller.abort(), 200);   // cancel after 200 ms`
        }
      ]
    },
    {
      heading: 'Debounce and throttle',
      html: `
        <p>Some events fire very often: typing, scrolling, resizing. Running expensive work on every single event wastes effort.</p>
        <ul>
          <li><b>Debounce</b>: wait until the events <b>stop</b> for a while, then run once. Perfect for search-as-you-type.</li>
          <li><b>Throttle</b>: run at most once every N milliseconds, no matter how many events arrive. Perfect for scroll handlers.</li>
        </ul>`,
      examples: [
        {
          code: `function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}
function throttle(fn, ms) {
  let last = -Infinity;
  return (...args) => {
    const now = Date.now();
    if (now - last >= ms) { last = now; fn(...args); }
  };
}

const search = debounce((q) => console.log("search for:", q), 300);
["J", "Ja", "Jav", "Java"].forEach((q, i) => setTimeout(() => search(q), i * 100));

const onScroll = throttle((y) => console.log("scroll handled at", y), 100);
for (let t = 0; t <= 500; t += 25) setTimeout(() => onScroll(t), t);`
        }
      ]
    },
    {
      heading: 'Limiting concurrency',
      html: `
        <p><code>Promise.all</code> starts <b>everything at once</b>. With 1,000 downloads that can overload the network or a server. A <b>concurrency limit</b> runs at most N tasks at a time: when one finishes, the next starts.</p>`,
      examples: [
        {
          code: `async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const i = next++;
      results[i] = await worker(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane));
  return results;
}

let running = 0, peak = 0;
const download = async (n) => {
  running++; peak = Math.max(peak, running);
  await new Promise((r) => setTimeout(r, 100));
  running--;
  return n * 10;
};
mapLimit([1, 2, 3, 4, 5, 6, 7], 3, download).then((r) => console.log(r, "peak running:", peak));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ap-timeout',
      title: 'Write withTimeout',
      instructions: `<p>Write <code>withTimeout(promise, ms)</code> that resolves with the promise's value if it settles within <code>ms</code> milliseconds, and otherwise rejects with an Error whose message is <code>"Timeout"</code>.</p>`,
      starter: `function withTimeout(promise, ms) {

}`,
      hint: 'Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), ms))])',
      solution: `function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Timeout")), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}`,
      tests: `
        const later = (ms, v) => new Promise((r) => setTimeout(() => r(v), ms));
        test('fast promise wins', async () => assertEqual(await withTimeout(later(50, 'ok'), 200), 'ok'));
        test('slow promise times out', async () => { await assertRejects(withTimeout(later(500, 'ok'), 100), 'Timeout'); });
      `
    },
    {
      id: 'ap-retry',
      title: 'Retry a flaky task',
      instructions: `<p>Write <code>retry(task, attempts)</code>. It calls the async function <code>task()</code>; if it rejects, it tries again, up to <code>attempts</code> calls in total. It resolves with the first success, or rejects with the <b>last</b> error. (No delay needed.)</p>`,
      starter: `async function retry(task, attempts) {

}`,
      hint: 'let lastError; for (let i = 0; i < attempts; i++) { try { return await task(); } catch (e) { lastError = e; } } throw lastError;',
      solution: `async function retry(task, attempts) {
  let lastError;
  for (let i = 0; i < attempts; i++) {
    try {
      return await task();
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
}`,
      tests: `
        test('succeeds on the third try', async () => { let n = 0; const t = async () => { n++; if (n < 3) throw new Error('no'); return 'yes'; }; assertEqual(await retry(t, 5), 'yes'); assertEqual(n, 3); });
        test('gives up after attempts', async () => { let n = 0; const t = async () => { n++; throw new Error('fail ' + n); }; await assertRejects(retry(t, 2), 'fail 2'); assertEqual(n, 2); });
      `
    },
    {
      id: 'ap-debounce',
      title: 'Write debounce',
      instructions: `<p>Write <code>debounce(fn, ms)</code>. The returned function delays calling <code>fn</code> until <code>ms</code> milliseconds have passed without another call; then it calls <code>fn</code> once with the <b>latest</b> arguments.</p>`,
      starter: `function debounce(fn, ms) {

}`,
      hint: 'let timer; return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };',
      solution: `function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
      tests: `
        test('only the last call runs', async () => {
          const calls = [];
          const d = debounce((x) => calls.push(x), 100);
          d(1); d(2); d(3);
          await sleep(150);
          assertEqual(calls, [3]);
        });
        test('separate bursts run separately', async () => {
          const calls = [];
          const d = debounce((x) => calls.push(x), 100);
          d('a'); await sleep(200); d('b'); await sleep(200);
          assertEqual(calls, ['a', 'b']);
        });
      `
    }
  ],
  mistakes: [
    'Forgetting to clear the timeout timer after a race, leaving timers running.',
    'Retrying forever, or retrying errors that will never succeed (like a 404).',
    'Retrying instantly in a tight loop instead of backing off.',
    'Using Promise.all on thousands of requests at once instead of a concurrency limit.',
    'Mixing up debounce (wait for quiet) and throttle (at most once per interval).'
  ],
  recap: [
    'Race a promise against a rejecting timer to add a timeout.',
    'Retry temporary failures with exponential backoff (and a limit).',
    'AbortController and its signal cancel work that is already running; fetch supports it directly.',
    'Debounce waits for a pause; throttle caps the rate.',
    'A concurrency limit runs at most N tasks at once.'
  ],
  project: {
    id: 'ap-project',
    title: 'Project: A resilient downloader',
    instructions: `<p>Write <code>downloadAll(urls, fetchOne, { limit = 2, attempts = 3 } = {})</code>:</p>
      <ul>
        <li><code>fetchOne(url)</code> is an async function that may reject.</li>
        <li>Run at most <code>limit</code> downloads at the same time.</li>
        <li>Retry each failed download up to <code>attempts</code> calls in total.</li>
        <li>Resolve with an array (same order as <code>urls</code>) of <code>{ url, ok: true, data }</code> or <code>{ url, ok: false, error: message }</code>. Never reject because of one bad URL.</li>
      </ul>`,
    starter: `async function downloadAll(urls, fetchOne, { limit = 2, attempts = 3 } = {}) {

}`,
    hint: 'Combine the pieces: an inner async function tryOne(url) that loops attempts times with try/catch, and a mapLimit-style set of lanes that pull the next index until none are left.',
    solution: `async function downloadAll(urls, fetchOne, { limit = 2, attempts = 3 } = {}) {
  async function tryOne(url) {
    let lastError;
    for (let i = 0; i < attempts; i++) {
      try {
        return { url, ok: true, data: await fetchOne(url) };
      } catch (e) {
        lastError = e;
      }
    }
    return { url, ok: false, error: lastError.message };
  }
  const results = new Array(urls.length);
  let next = 0;
  async function lane() {
    while (next < urls.length) {
      const i = next++;
      results[i] = await tryOne(urls[i]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, urls.length) }, lane));
  return results;
}`,
    tests: `
      test('all good', async () => {
        const res = await downloadAll(['a', 'b', 'c'], async (u) => u.toUpperCase());
        assertEqual(res, [{ url: 'a', ok: true, data: 'A' }, { url: 'b', ok: true, data: 'B' }, { url: 'c', ok: true, data: 'C' }]);
      });
      test('retries then succeeds, or reports the failure', async () => {
        const tries = {};
        const fetchOne = async (u) => {
          tries[u] = (tries[u] || 0) + 1;
          if (u === 'flaky' && tries[u] < 2) throw new Error('busy');
          if (u === 'broken') throw new Error('404');
          return u;
        };
        const res = await downloadAll(['flaky', 'broken'], fetchOne, { attempts: 3 });
        assertEqual(res, [{ url: 'flaky', ok: true, data: 'flaky' }, { url: 'broken', ok: false, error: '404' }]);
        assertEqual(tries.broken, 3);
      });
      test('respects the limit', async () => {
        let running = 0, peak = 0;
        const fetchOne = async (u) => { running++; peak = Math.max(peak, running); await sleep(50); running--; return u; };
        await downloadAll(['1', '2', '3', '4', '5'], fetchOne, { limit: 2 });
        assertEqual(peak, 2);
      });
      test('empty list', async () => assertEqual(await downloadAll([], async () => 1), []));
    `,
    stretch: ['Add exponential backoff between retries.', 'Accept an AbortSignal and stop starting new downloads when it fires.']
  },
  quiz: [
    { q: 'Which pattern fits search-as-you-type best?', options: ['Throttle', 'Debounce', 'Retry', 'Promise.all'], answer: 1, explain: 'Wait until the user pauses typing.' },
    { q: 'With exponential backoff and a base delay of 100 ms, how long is the third wait?', options: ['100 ms', '300 ms', '400 ms', '800 ms'], answer: 2, explain: '100, 200, 400...' },
    { q: 'How do you cancel a fetch that is in progress?', options: ['Call fetch.cancel()', 'Pass an AbortController signal and call abort()', 'Throw an error', 'You can not'], answer: 1, explain: 'fetch(url, { signal }) then controller.abort().' },
    { q: 'What does Promise.race give you?', options: ['All results', 'The first promise to settle', 'Only successes', 'The slowest result'], answer: 1, explain: 'First to settle, fulfilled or rejected.' }
  ]
});
