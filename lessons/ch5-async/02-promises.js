window.LESSONS.push({
  id: 'promises',
  title: 'Promises',
  summary: 'A clean way to say "I will give you a result later", and to chain steps together.',
  sections: [
    {
      heading: 'A promise is an IOU',
      html: `
        <p>A <b>Promise</b> is an object that stands for a result that is <b>not ready yet</b>, like a receipt for your coffee order. It is always in one of three states:</p>
        <ul>
          <li><b>pending</b>: still working</li>
          <li><b>fulfilled</b>: finished with a value</li>
          <li><b>rejected</b>: failed with an error</li>
        </ul>
        <p>Once a promise is fulfilled or rejected, it never changes again. You react to the result with <code>.then()</code> (success) and <code>.catch()</code> (failure).</p>`,
      examples: [
        {
          code: `const coffee = new Promise((resolve, reject) => {
  setTimeout(() => resolve("your coffee"), 500);
});

console.log("ordered");
coffee.then((result) => console.log("got " + result));
console.log("waiting...");`
        }
      ]
    },
    {
      heading: 'Making promises: resolve and reject',
      html: `
        <p>You create a promise with <code>new Promise((resolve, reject) =&gt; { ... })</code>. Inside, call <code>resolve(value)</code> when it works, or <code>reject(error)</code> when it fails. Usually you <b>wrap</b> an old callback-style function into a promise like this.</p>`,
      examples: [
        {
          code: `function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function checkAge(age) {
  return new Promise((resolve, reject) => {
    if (age >= 18) resolve("welcome");
    else reject(new Error("too young"));
  });
}

wait(200).then(() => console.log("waited 200 ms"));

checkAge(20).then((msg) => console.log(msg));
checkAge(10).catch((err) => console.log("Rejected:", err.message));`
        }
      ]
    },
    {
      heading: 'Chaining with then',
      html: `
        <p>Every <code>.then()</code> returns a <b>new promise</b>. Whatever you <code>return</code> becomes the value for the next <code>.then</code>. If you return another promise, the chain waits for it. This turns the "pyramid of doom" into a flat line. A single <code>.catch()</code> at the end handles an error from <b>any</b> step. <code>.finally()</code> always runs.</p>`,
      examples: [
        {
          code: `function getUser(id) {
  return new Promise((resolve) => setTimeout(() => resolve({ id, name: "Ada" }), 100));
}
function getOrders(user) {
  return new Promise((resolve) => setTimeout(() => resolve(["book", "pen"]), 100));
}

getUser(1)
  .then((user) => {
    console.log("user:", user.name);
    return getOrders(user);       // wait for this one too
  })
  .then((orders) => console.log("orders:", orders.join(", ")))
  .catch((error) => console.log("Something failed:", error.message))
  .finally(() => console.log("done"));`
        }
      ]
    },
    {
      heading: 'Doing many at once: Promise.all and friends',
      html: `
        <ul>
          <li><code>Promise.all([...])</code> waits for <b>all</b> to succeed and gives an array of results (in order). If any fails, it fails.</li>
          <li><code>Promise.allSettled([...])</code> waits for all and tells you what happened to each, never failing.</li>
          <li><code>Promise.race([...])</code> finishes as soon as the <b>first</b> one finishes.</li>
          <li><code>Promise.any([...])</code> gives the first one that <b>succeeds</b>.</li>
        </ul>
        <p>Running things at the same time is much faster than one after another.</p>`,
      examples: [
        {
          code: `const delay = (ms, value) => new Promise((res) => setTimeout(() => res(value), ms));
const fail = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error("nope")), ms));

Promise.all([delay(300, "a"), delay(100, "b"), delay(200, "c")])
  .then((values) => console.log("all:", values));      // ["a", "b", "c"]

Promise.race([delay(300, "slow"), delay(100, "fast")])
  .then((winner) => console.log("race:", winner));

Promise.allSettled([delay(10, "ok"), fail(10)])
  .then((results) => console.log(results.map((r) => r.status)));`
        }
      ]
    },
    {
      heading: 'Promise gotchas',
      html: `
        <ul>
          <li><b>Always return</b> inside <code>.then</code> if the next step needs the value.</li>
          <li>Always end a chain with <code>.catch()</code>. A rejected promise with no handler is an "unhandled rejection".</li>
          <li><code>Promise.resolve(value)</code> and <code>Promise.reject(error)</code> make already-finished promises, handy for tests and defaults.</li>
        </ul>`,
      examples: [
        {
          code: `Promise.resolve(1)
  .then((n) => n + 1)
  .then((n) => { console.log("forgot return:", n); })   // returns undefined!
  .then((n) => console.log("next gets", n));

Promise.reject(new Error("bad"))
  .catch((e) => "recovered from " + e.message)
  .then((text) => console.log(text));`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'pr-wait',
      title: 'Make a wait function',
      instructions: `<p>Finish <code>wait(ms, value)</code>. It returns a promise that is <b>fulfilled with <code>value</code></b> after <code>ms</code> milliseconds.</p>`,
      starter: `function wait(ms, value) {

}`,
      hint: 'return new Promise((resolve) => setTimeout(() => resolve(value), ms));',
      solution: `function wait(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}`,
      tests: `
        test('returns a promise', () => assert(wait(1, 'x') instanceof Promise, 'Return a Promise.'));
        test('resolves with the value', async () => assertEqual(await wait(100, 'hello'), 'hello'));
        test('waits before resolving', async () => {
          let done = false;
          wait(500, 1).then(() => { done = true; });
          await sleep(100);
          assertEqual(done, false);
          await sleep(500);
          assertEqual(done, true);
        });
      `
    },
    {
      id: 'pr-reject',
      title: 'Succeed or fail',
      instructions: `<p>Finish <code>divideLater(a, b)</code>. It returns a promise. If <code>b</code> is 0, <b>reject</b> with an <code>Error("Cannot divide by zero")</code>. Otherwise <b>resolve</b> with <code>a / b</code>.</p>`,
      starter: `function divideLater(a, b) {

}`,
      hint: 'return new Promise((resolve, reject) => { if (b === 0) reject(new Error("Cannot divide by zero")); else resolve(a / b); });',
      solution: `function divideLater(a, b) {
  return new Promise((resolve, reject) => {
    if (b === 0) {
      reject(new Error("Cannot divide by zero"));
    } else {
      resolve(a / b);
    }
  });
}`,
      tests: `
        test('resolves with the answer', async () => assertEqual(await divideLater(10, 4), 2.5));
        test('rejects for zero', async () => assertRejects(divideLater(1, 0), 'Cannot divide by zero'));
        test('rejects with an Error', async () => { try { await divideLater(1, 0); } catch (e) { assert(e instanceof Error, 'Reject with new Error(...)'); return; } throw new Error('It did not reject'); });
      `
    },
    {
      id: 'pr-chain',
      title: 'Chain the steps',
      instructions: `<p>The helpers <code>getUser(id)</code> and <code>getPosts(user)</code> are given (both return promises). Finish <code>postTitles(id)</code> so it returns a promise for the <b>array of post titles</b> of that user, by chaining <code>.then</code>.</p>`,
      starter: `const getUser = (id) => new Promise((res) => setTimeout(() => res({ id, name: 'User ' + id }), 50));
const getPosts = (user) => new Promise((res) => setTimeout(() => res([{ title: user.name + ' post 1' }, { title: user.name + ' post 2' }]), 50));

function postTitles(id) {

}`,
      hint: 'return getUser(id).then((user) => getPosts(user)).then((posts) => posts.map((p) => p.title));',
      solution: `const getUser = (id) => new Promise((res) => setTimeout(() => res({ id, name: 'User ' + id }), 50));
const getPosts = (user) => new Promise((res) => setTimeout(() => res([{ title: user.name + ' post 1' }, { title: user.name + ' post 2' }]), 50));

function postTitles(id) {
  return getUser(id)
    .then((user) => getPosts(user))
    .then((posts) => posts.map((p) => p.title));
}`,
      tests: `
        test('gives the titles', async () => assertEqual(await postTitles(7), ['User 7 post 1', 'User 7 post 2']));
        test('uses .then', () => assert(source.includes('.then('), 'Chain with .then().'));
      `
    },
    {
      id: 'pr-all',
      title: 'Run them together',
      instructions: `<p>Finish <code>loadAll(ids)</code>. For each id in the array it calls <code>loadItem(id)</code> (given; it takes 100 ms and returns a promise for the text <code>"item ID"</code>). All loads must run <b>at the same time</b>, and <code>loadAll</code> returns a promise for the array of results in order. Use <code>Promise.all</code>.</p>`,
      starter: `const loadItem = (id) => new Promise((res) => setTimeout(() => res('item ' + id), 100));

function loadAll(ids) {

}`,
      hint: 'return Promise.all(ids.map((id) => loadItem(id)));',
      solution: `const loadItem = (id) => new Promise((res) => setTimeout(() => res('item ' + id), 100));

function loadAll(ids) {
  return Promise.all(ids.map((id) => loadItem(id)));
}`,
      tests: `
        test('returns all the results in order', async () => assertEqual(await loadAll([3, 1, 2]), ['item 3', 'item 1', 'item 2']));
        test('runs at the same time (takes about 100ms, not 300ms)', async () => {
          const start = performance.now();
          await loadAll([1, 2, 3]);
          assert(performance.now() - start < 200, 'The loads should run together, not one after another.');
        });
        test('empty list', async () => assertEqual(await loadAll([]), []));
      `
    }
  ],
  mistakes: [
    'Forgetting to <code>return</code> inside <code>.then</code>, so the next step gets <code>undefined</code>.',
    'Not handling errors. Add <code>.catch()</code> at the end of every chain.',
    'Awaiting or chaining things one by one when they could run together with <code>Promise.all</code>.',
    'Calling <code>resolve</code> and thinking the function stops. Code after <code>resolve()</code> still runs, so <code>return</code> if needed.'
  ],
  recap: [
    'A promise is <b>pending</b>, then <b>fulfilled</b> (value) or <b>rejected</b> (error), once.',
    '<code>.then</code> handles success and returns a new promise, so you can chain. <code>.catch</code> handles errors, <code>.finally</code> always runs.',
    'Create with <code>new Promise((resolve, reject) =&gt; ...)</code>.',
    '<code>Promise.all</code> (all succeed), <code>allSettled</code> (all finish), <code>race</code> (first to finish), <code>any</code> (first to succeed).'
  ],
  quiz: [
    {
      q: 'Which are the three states of a promise?',
      options: ['start, run, stop', 'pending, fulfilled, rejected', 'open, closed, locked', 'waiting, done, error'],
      answer: 1,
      explain: 'A promise starts pending, then becomes fulfilled (success) or rejected (failure).'
    },
    {
      q: 'What does <code>Promise.all([a, b, c])</code> do if <code>b</code> rejects?',
      options: ['Waits for a and c, then resolves', 'It rejects as soon as b rejects', 'Ignores b', 'Resolves with undefined'],
      answer: 1,
      explain: 'Promise.all fails fast: one rejection makes the whole promise reject. Use allSettled to collect every outcome.'
    },
    {
      q: 'What does the next <code>.then</code> receive if the previous callback returned nothing?',
      options: ['The old value', 'undefined', 'null', 'An error'],
      answer: 1,
      explain: 'A function with no return gives undefined, which is passed along.'
    },
    {
      q: 'Which method always runs, whether the promise succeeded or failed?',
      options: ['.then', '.catch', '.finally', '.always'],
      answer: 2,
      explain: '.finally runs in both cases, which is perfect for clean-up such as hiding a loading spinner.'
    }
  ],
  project: {
    id: 'promises-project',
    title: 'Project: Retry and timeout helpers',
    instructions: `<p>Build helpers that make unreliable async work safer. All of them return promises.</p>
      <ol>
        <li><code>delay(ms, value)</code>: promise that resolves with <code>value</code> after <code>ms</code>.</li>
        <li><code>withTimeout(promise, ms)</code>: resolves/rejects like <code>promise</code>, but if it takes longer than <code>ms</code>, <b>reject</b> with <code>Error("Timed out")</code>. (Hint: <code>Promise.race</code>.)</li>
        <li><code>retry(fn, times)</code>: <code>fn</code> returns a promise. Call it; if it rejects, try again, up to <code>times</code> total attempts. Resolve with the first success. If all attempts fail, reject with the <b>last</b> error. (A recursive function with <code>.catch</code> works well.)</li>
        <li><code>mapLimit(items, fn)</code>: run <code>fn(item)</code> (returns a promise) for every item <b>one after another</b> (not together) and resolve with the array of results.</li>
      </ol>`,
    starter: `function delay(ms, value) {

}

function withTimeout(promise, ms) {

}

function retry(fn, times) {

}

function mapLimit(items, fn) {

}`,
    hint: 'retry: return fn().catch((error) => { if (times <= 1) throw error; return retry(fn, times - 1); }); mapLimit: use reduce to chain: items.reduce((chain, item) => chain.then((results) => fn(item).then((r) => [...results, r])), Promise.resolve([])).',
    solution: `function delay(ms, value) {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

function withTimeout(promise, ms) {
  const timeout = new Promise((_, reject) => {
    setTimeout(() => reject(new Error("Timed out")), ms);
  });
  return Promise.race([promise, timeout]);
}

function retry(fn, times) {
  return fn().catch((error) => {
    if (times <= 1) throw error;
    return retry(fn, times - 1);
  });
}

function mapLimit(items, fn) {
  return items.reduce(
    (chain, item) => chain.then((results) => fn(item).then((r) => [...results, r])),
    Promise.resolve([])
  );
}`,
    tests: `
      test('delay resolves with the value', async () => assertEqual(await delay(100, 'x'), 'x'));
      test('withTimeout passes a fast result through', async () => assertEqual(await withTimeout(delay(50, 'fast'), 200), 'fast'));
      test('withTimeout rejects a slow promise', async () => assertRejects(withTimeout(delay(500, 'slow'), 100), 'Timed out'));
      test('withTimeout passes a rejection through', async () => assertRejects(withTimeout(Promise.reject(new Error('inner')), 100), 'inner'));
      test('retry succeeds after failures', async () => {
        let attempts = 0;
        const result = await retry(() => { attempts++; return attempts < 3 ? Promise.reject(new Error('fail ' + attempts)) : Promise.resolve('ok'); }, 5);
        assertEqual([result, attempts], ['ok', 3]);
      });
      test('retry gives up and rejects with the last error', async () => {
        let attempts = 0;
        await assertRejects(retry(() => { attempts++; return Promise.reject(new Error('fail ' + attempts)); }, 3), 'fail 3');
        assertEqual(attempts, 3);
      });
      test('retry does not call again after a success', async () => {
        let attempts = 0;
        await retry(() => { attempts++; return Promise.resolve(1); }, 5);
        assertEqual(attempts, 1);
      });
      test('mapLimit keeps the order', async () => assertEqual(await mapLimit([3, 1, 2], (n) => delay(n * 10, n * 2)), [6, 2, 4]));
      test('mapLimit runs one at a time', async () => {
        let running = 0; let maxRunning = 0;
        await mapLimit([1, 2, 3], async (n) => { running++; maxRunning = Math.max(maxRunning, running); await delay(50); running--; return n; });
        assertEqual(maxRunning, 1);
      });
    `,
    stretch: [
      'Make <code>retry</code> wait a little between tries (try 100 ms, then 200 ms, then 400 ms).',
      'Write <code>mapPool(items, fn, limit)</code> that runs at most <code>limit</code> at once.'
    ]
  }
});
