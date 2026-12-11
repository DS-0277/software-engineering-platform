window.LESSONS.push({
  id: 'async-patterns',
  title: 'Typed Async Patterns',
  summary: 'Async tools that real apps need, typed so the results flow through: cancelling with AbortSignal, a Deferred promise, typing promisify with infer, mapping with a concurrency limit, and a cache for async functions that keeps their exact signature.',
  sections: [
    {
      heading: 'Cancelling work with AbortSignal',
      html: `
        <p>The standard way to cancel async work in JavaScript is an <code>AbortController</code>. You pass its <code>signal</code> (type <code>AbortSignal</code>) into the work; calling <code>controller.abort(reason)</code> fires the signal's <code>abort</code> event and sets <code>signal.aborted</code>. <code>fetch</code> and many libraries accept <code>{ signal }</code>. Typed helpers should accept an optional <code>signal?: AbortSignal</code> too.</p>`,
      examples: [
        {
          code: ts`function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
}

async function countdown(from: number, signal: AbortSignal): Promise<string> {
  for (let i = from; i > 0; i--) {
    console.log(i);
    await delay(100, signal);
  }
  return "lift off";
}

const controller = new AbortController();
setTimeout(() => controller.abort(new Error("cancelled by user")), 250);
try {
  console.log(await countdown(5, controller.signal));
} catch (e) {
  console.log((e as Error).message);
}`,
          expect: '5\n4\n3\ncancelled by user'
        }
      ]
    },
    {
      heading: 'A Deferred<T>: a promise you resolve later',
      html: `
        <p>Sometimes the code that creates a promise is not the code that settles it: a request waiting for a reply message, a test waiting for an event. A <b>Deferred</b> bundles a promise with its <code>resolve</code> and <code>reject</code>. Modern runtimes ship this as <code>Promise.withResolvers&lt;T&gt;()</code>; here is a typed version you can write yourself.</p>`,
      examples: [
        {
          code: ts`interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
}

function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const pending = new Map<number, Deferred<string>>();
function request(id: number): Promise<string> {
  const d = deferred<string>();
  pending.set(id, d);
  return d.promise;
}
function onReply(id: number, body: string) { pending.get(id)?.resolve(body); pending.delete(id); }

const reply = request(7);
setTimeout(() => onReply(7, "pong"), 30);
console.log(await reply);`,
          expect: 'pong'
        }
      ]
    },
    {
      heading: 'Typing promisify with infer',
      html: `
        <p>Old Node-style APIs take a callback as their <b>last</b> argument: <code>(err, value) =&gt; void</code>. A <code>promisify</code> turns them into promise functions. Its type is a nice use of variadic tuples and <code>infer</code>: split the parameters into "everything before the callback" (<code>A</code>) and the callback's value type (<code>T</code>), and return <code>(...args: A) =&gt; Promise&lt;T&gt;</code>.</p>`,
      examples: [
        {
          code: ts`type Callback<T> = (err: Error | null, value?: T) => void;

type Promisified<F> =
  F extends (...args: [...infer A, Callback<infer T>]) => void ? (...args: A) => Promise<T> : never;

function promisify<F extends (...args: any[]) => void>(fn: F): Promisified<F> {
  return ((...args: unknown[]) =>
    new Promise((resolve, reject) => fn(...args, (err: Error | null, value?: unknown) => (err ? reject(err) : resolve(value))))) as Promisified<F>;
}

// An old callback API
function readSetting(name: string, fallback: number, cb: Callback<number>): void {
  setTimeout(() => (name === "bad" ? cb(new Error("no such setting")) : cb(null, name.length * fallback)), 10);
}

const readSettingAsync = promisify(readSetting);   // (name: string, fallback: number) => Promise<number>
console.log(await readSettingAsync("volume", 2));
try { await readSettingAsync("bad", 1); } catch (e) { console.log((e as Error).message); }`,
          expect: '12\nno such setting'
        }
      ]
    },
    {
      heading: 'Mapping with a concurrency limit',
      html: `
        <p><code>Promise.all(items.map(work))</code> starts <b>everything at once</b>. With 10,000 items that floods a server. A <code>mapLimit</code> helper runs at most N at a time and still returns results <b>in input order</b>, typed as <code>Promise&lt;R[]&gt;</code>.</p>`,
      examples: [
        {
          code: ts`async function mapLimit<T, R>(items: readonly T[], limit: number, fn: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  async function worker(): Promise<void> {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

let running = 0, peak = 0;
const sizes = await mapLimit(["a.txt", "bb.txt", "ccc.txt", "d.txt", "ee.txt"], 2, async (name) => {
  running++; peak = Math.max(peak, running);
  await new Promise((r) => setTimeout(r, name.length * 10));
  running--;
  return name.length;
});
console.log(sizes, "peak:", peak);`,
          expect: '[ 5, 6, 7, 5, 6 ] peak: 2'
        }
      ]
    },
    {
      heading: 'Wrapping async functions without losing their type',
      html: `
        <p>A wrapper such as a cache, a logger or a rate limiter should return a function with the <b>same parameters and result</b> as the one it wraps. Constrain <code>F extends (...args: any[]) =&gt; Promise&lt;any&gt;</code> and use <code>Parameters&lt;F&gt;</code> and <code>ReturnType&lt;F&gt;</code>. Caching the <b>promise</b> (not the value) also shares one request between callers that ask at the same time.</p>`,
      examples: [
        {
          code: ts`function cacheAsync<F extends (...args: any[]) => Promise<unknown>>(fn: F): (...args: Parameters<F>) => ReturnType<F> {
  const cache = new Map<string, ReturnType<F>>();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      const p = fn(...args) as ReturnType<F>;
      cache.set(key, p);
      p.catch(() => cache.delete(key));        // do not cache failures
    }
    return cache.get(key)!;
  };
}

let calls = 0;
const getUser = cacheAsync(async (id: number) => { calls++; return { id, name: "user " + id }; });
const [a, b] = await Promise.all([getUser(1), getUser(1)]);   // one call, shared
const c = await getUser(2);
console.log(a.name, b === a, c.name, "calls:", calls);`,
          expect: 'user 1 true user 2 calls: 2'
        }
      ]
    }
  ],
  mistakes: [
    'Accepting a signal but never checking <code>signal.aborted</code> or listening for <code>abort</code>.',
    'Starting thousands of requests with Promise.all instead of limiting concurrency.',
    'Caching resolved values instead of promises, so parallel callers each start a request.',
    'Caching rejected promises forever.',
    'Typing wrappers as <code>(...args: any[]) =&gt; Promise&lt;any&gt;</code> and losing the signature.'
  ],
  recap: [
    'AbortController and AbortSignal are the standard way to cancel async work.',
    'A Deferred&lt;T&gt; separates creating a promise from settling it.',
    '<code>[...infer A, Callback&lt;infer T&gt;]</code> types promisify.',
    'mapLimit runs N at a time and keeps results in order.',
    'Parameters&lt;F&gt; and ReturnType&lt;F&gt; let wrappers keep the exact signature.'
  ],
  exercises: [
    {
      id: 'ap-abortable',
      title: 'Make a poll loop cancellable',
      instructions: `<p>Write <code>poll&lt;T&gt;(check: () =&gt; Promise&lt;T | undefined&gt;, everyMs: number, signal: AbortSignal): Promise&lt;T&gt;</code>. It calls <code>check</code>, and if the result is <code>undefined</code>, waits <code>everyMs</code> and tries again. It resolves with the first defined result. If the signal aborts, it rejects with <code>signal.reason</code> (check before every attempt and while waiting).</p>`,
      starter: ts`async function poll<T>(check: () => Promise<T | undefined>, everyMs: number, signal: AbortSignal): Promise<T> {
  throw new Error("not done");
}`,
      hint: 'Write a delay(ms, signal) that rejects on abort (like the lesson). Loop: signal.throwIfAborted(); const v = await check(); if (v !== undefined) return v; await delay(everyMs, signal).',
      solution: ts`function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(signal.reason);
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => { clearTimeout(timer); reject(signal.reason); }, { once: true });
  });
}

async function poll<T>(check: () => Promise<T | undefined>, everyMs: number, signal: AbortSignal): Promise<T> {
  while (true) {
    if (signal.aborted) throw signal.reason;
    const value = await check();
    if (value !== undefined) return value;
    await delay(everyMs, signal);
  }
}`,
      tests: ts`
test('resolves on the third try', async () => {
  let n = 0;
  const v = await poll(async () => (++n >= 3 ? "ready " + n : undefined), 100, new AbortController().signal);
  assertEqual(v, "ready 3");
});
test('cancels while waiting', async () => {
  const c = new AbortController();
  let n = 0;
  setTimeout(() => c.abort(new Error("stop")), 250);
  await assertRejects(() => poll(async () => { n++; return undefined; }, 100, c.signal), "stop");
  assertEqual(n, 3);
});
// @check: the result type comes from check
const p = poll(async () => 42 as number | undefined, 10, new AbortController().signal);
typeIs<Equal<typeof p, Promise<number>>>();
// @end
`
    },
    {
      id: 'ap-settle',
      title: 'Split successes and failures',
      instructions: `<p>Write <code>settle&lt;T&gt;(promises: Promise&lt;T&gt;[])</code> that resolves to <code>{ values: T[]; errors: string[] }</code>: the fulfilled values in order, and the messages of the rejected ones (use <code>String(reason)</code> unless the reason is an <code>Error</code>, then use its <code>message</code>). Use <code>Promise.allSettled</code> and its discriminated union.</p>`,
      starter: ts`async function settle<T>(promises: Promise<T>[]): Promise<{ values: T[]; errors: string[] }> {
  return { values: [], errors: [] };
}`,
      hint: 'for (const r of await Promise.allSettled(promises)) { if (r.status === "fulfilled") values.push(r.value); else errors.push(...); }',
      solution: ts`async function settle<T>(promises: Promise<T>[]): Promise<{ values: T[]; errors: string[] }> {
  const values: T[] = [];
  const errors: string[] = [];
  for (const r of await Promise.allSettled(promises)) {
    if (r.status === "fulfilled") values.push(r.value);
    else errors.push(r.reason instanceof Error ? r.reason.message : String(r.reason));
  }
  return { values, errors };
}`,
      tests: ts`
test('splits', async () => {
  const out = await settle([Promise.resolve(1), Promise.reject(new Error("boom")), Promise.resolve(3), Promise.reject("plain")]);
  assertEqual(out, { values: [1, 3], errors: ["boom", "plain"] });
});
`
    }
  ],
  quiz: [
    { q: 'How do you cancel a fetch in progress?', options: ['fetch.cancel()', 'Pass { signal } from an AbortController and call abort()', 'Throw inside then()', 'You cannot'], answer: 1, explain: 'AbortController is the standard cancellation tool.' },
    { q: 'In <code>F extends (...args: [...infer A, Callback&lt;infer T&gt;]) =&gt; void</code>, what is A?', options: ['The callback', 'All parameters before the callback', 'The return type', 'The error type'], answer: 1, explain: 'The variadic pattern splits off the last parameter.' },
    { q: 'Why cache the promise rather than the resolved value?', options: ['Promises are smaller', 'Callers that ask at the same time share one request', 'Values cannot be cached', 'It is required by TypeScript'], answer: 1, explain: 'The first caller stores the promise immediately.' },
    { q: 'What does <code>Promise.all(items.map(work))</code> do with 10,000 items?', options: ['Runs 10 at a time', 'Starts all 10,000 at once', 'Runs them one by one', 'Throws'], answer: 1, explain: 'Use a concurrency limit for big batches.' }
  ],
  project: {
    id: 'ap-project',
    title: 'Project: A typed job queue',
    instructions: `<p>Build <code>class JobQueue</code> that runs async jobs with a concurrency limit, retries and cancellation:</p>
      <ul>
        <li><code>new JobQueue(concurrency)</code>.</li>
        <li><code>add&lt;T&gt;(job: (signal: AbortSignal) =&gt; Promise&lt;T&gt;, options?: { retries?: number }): Promise&lt;T&gt;</code>. The returned promise has the job's own result type. A failing job is tried again up to <code>retries</code> extra times (default 0).</li>
        <li>At most <code>concurrency</code> jobs run at once; the rest wait in order.</li>
        <li><code>cancelAll(reason)</code>: aborts the signal given to running jobs, and rejects every waiting job with <code>reason</code>.</li>
        <li><code>stats()</code> returns <code>{ running, waiting, done, failed }</code>.</li>
      </ul>`,
    starter: ts`class JobQueue {
  constructor(private concurrency: number) {}
}`,
    hint: 'Keep a queue of { start: () => void, fail: (reason) => void }. add() returns new Promise<T>((resolve, reject) => { push an entry whose start runs the job with retries, then resolves/rejects and calls this.pump() }). pump() starts entries while running < concurrency. Use one AbortController for running jobs and replace it after cancelAll.',
    solution: ts`type Entry = { start: () => void; fail: (reason: unknown) => void };

class JobQueue {
  private waiting: Entry[] = [];
  private running = 0;
  private done = 0;
  private failed = 0;
  private controller = new AbortController();

  constructor(private concurrency: number) {}

  add<T>(job: (signal: AbortSignal) => Promise<T>, options: { retries?: number } = {}): Promise<T> {
    const retries = options.retries ?? 0;
    return new Promise<T>((resolve, reject) => {
      const start = async () => {
        this.running++;
        const signal = this.controller.signal;
        let lastError: unknown;
        let ok = false;
        let value!: T;
        for (let attempt = 0; attempt <= retries && !signal.aborted; attempt++) {
          try { value = await job(signal); ok = true; break; } catch (e) { lastError = e; }
        }
        this.running--;
        if (ok) { this.done++; resolve(value); }
        else { this.failed++; reject(signal.aborted ? signal.reason : lastError); }
        this.pump();
      };
      this.waiting.push({ start, fail: reject });
      this.pump();
    });
  }

  private pump(): void {
    while (this.running < this.concurrency && this.waiting.length > 0) {
      this.waiting.shift()!.start();
    }
  }

  cancelAll(reason: unknown): void {
    this.controller.abort(reason);
    this.controller = new AbortController();
    const dropped = this.waiting.splice(0);
    for (const e of dropped) { this.failed++; e.fail(reason); }
  }

  stats() {
    return { running: this.running, waiting: this.waiting.length, done: this.done, failed: this.failed };
  }
}`,
    tests: ts`
const sleepFor = (ms: number, signal: AbortSignal) => new Promise<void>((res, rej) => {
  const t = setTimeout(res, ms);
  signal.addEventListener("abort", () => { clearTimeout(t); rej(signal.reason); }, { once: true });
});
test('limits and keeps types', async () => {
  const q = new JobQueue(2);
  let peak = 0, now = 0;
  const job = (v: number) => async (s: AbortSignal) => { now++; peak = Math.max(peak, now); await sleepFor(50, s); now--; return v * 2; };
  const results = await Promise.all([q.add(job(1)), q.add(job(2)), q.add(job(3)), q.add(async () => "text")]);
  assertEqual([results, peak, q.stats()], [[2, 4, 6, "text"], 2, { running: 0, waiting: 0, done: 4, failed: 0 }]);
});
test('retries', async () => {
  const q = new JobQueue(1);
  let tries = 0;
  const v = await q.add(async () => { tries++; if (tries < 3) throw new Error("flaky"); return "ok"; }, { retries: 2 });
  assertEqual([v, tries], ["ok", 3]);
  await assertRejects(() => q.add(async () => { throw new Error("always"); }, { retries: 1 }), "always");
});
test('cancelAll', async () => {
  const q = new JobQueue(1);
  const a = q.add((s) => sleepFor(100, s));
  const b = q.add(async () => "never");
  setTimeout(() => q.cancelAll(new Error("shutdown")), 20);
  await assertRejects(() => a, "shutdown");
  await assertRejects(() => b, "shutdown");
  assertEqual(q.stats(), { running: 0, waiting: 0, done: 0, failed: 2 });
});
// @check: add keeps the job's result type
const q2 = new JobQueue(1);
const r = q2.add(async () => ({ id: 1 }));
typeIs<Equal<typeof r, Promise<{ id: number }>>>();
// @end
`
  }
});
