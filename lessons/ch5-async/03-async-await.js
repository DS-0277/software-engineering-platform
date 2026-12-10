window.LESSONS.push({
  id: 'async-await',
  title: 'async / await',
  summary: 'Write asynchronous code that reads like normal top-to-bottom code.',
  sections: [
    {
      heading: 'Two keywords, one big idea',
      html: `
        <p><code>async</code> and <code>await</code> are a nicer way to use promises.</p>
        <ul>
          <li>Put <code>async</code> before a function. That function now <b>always returns a promise</b>.</li>
          <li>Inside it, <code>await somePromise</code> <b>pauses that function</b> until the promise is done, then gives you the value. The rest of the program keeps running while it waits.</li>
        </ul>
        <p>The code looks like normal steps, one after the other.</p>`,
      examples: [
        {
          code: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function makeBreakfast() {
  console.log("start toast");
  await wait(300);
  console.log("toast ready");
  await wait(200);
  console.log("eggs ready");
  return "breakfast!";
}

makeBreakfast().then((result) => console.log(result));
console.log("(the rest of the program keeps going)");`
        }
      ],
      tip: 'In this app (and in modern modules) you can also use <code>await</code> at the top level of your code, outside any function.'
    },
    {
      heading: 'Error handling with try/catch',
      html: `
        <p>With <code>await</code>, a rejected promise <b>throws</b> an error at that line, so you can use the normal <code>try...catch</code> you already know.</p>`,
      examples: [
        {
          code: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function risky(shouldFail) {
  await wait(100);
  if (shouldFail) throw new Error("It broke");
  return "worked";
}

async function main() {
  try {
    console.log(await risky(false));
    console.log(await risky(true));
    console.log("never reached");
  } catch (error) {
    console.log("Caught:", error.message);
  } finally {
    console.log("cleanup");
  }
}
main();`
        }
      ]
    },
    {
      heading: 'One after another, or all together?',
      html: `
        <p>Each <code>await</code> waits before moving to the next line. That is right when a step needs the previous result. But if the steps are <b>independent</b>, waiting one by one wastes time. Start them all first, then await them together with <code>Promise.all</code>.</p>`,
      examples: [
        {
          code: `const task = (name, ms) => new Promise((res) => setTimeout(() => res(name), ms));

async function slow() {
  const start = performance.now();
  const a = await task("a", 300);
  const b = await task("b", 300);
  console.log("one by one:", a, b, Math.round(performance.now() - start), "ms");
}

async function fast() {
  const start = performance.now();
  const [a, b] = await Promise.all([task("a", 300), task("b", 300)]);
  console.log("together:", a, b, Math.round(performance.now() - start), "ms");
}

await slow();
await fast();`
        }
      ]
    },
    {
      heading: 'Loops and async work',
      html: `
        <ul>
          <li><code>for...of</code> with <code>await</code> inside runs the items <b>one by one</b> in order.</li>
          <li><code>array.forEach(async ...)</code> does <b>not</b> wait: <code>forEach</code> ignores the promises. Use <code>for...of</code>, or <code>Promise.all(array.map(async ...))</code>.</li>
        </ul>`,
      examples: [
        {
          code: `const wait = (ms) => new Promise((res) => setTimeout(res, ms));

const ids = [1, 2, 3];

for (const id of ids) {          // one by one, in order
  await wait(100);
  console.log("done", id);
}

const results = await Promise.all(ids.map(async (id) => {   // together
  await wait(100);
  return id * 10;
}));
console.log(results);`
        }
      ]
    },
    {
      heading: 'Async patterns you will use',
      html: `
        <ul>
          <li><b>Sleep:</b> <code>await wait(ms)</code>.</li>
          <li><b>Timeout:</b> <code>Promise.race([work, timeoutPromise])</code>.</li>
          <li><b>Async arrow functions:</b> <code>const load = async () =&gt; { ... }</code>.</li>
          <li><b>Async methods</b> in classes: <code>async load() { ... }</code>.</li>
          <li>Remember: calling an async function <b>without await</b> gives you a promise, not the value.</li>
        </ul>`,
      examples: [
        {
          code: `const getNumber = async () => 42;

console.log(getNumber());            // Promise { <state hidden> }: not 42!
console.log(await getNumber());      // 42

class Api {
  async load() {
    return { ok: true };
  }
}
console.log(await new Api().load());`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'aa-basic',
      title: 'Your first async function',
      instructions: `<p>Finish the <code>async</code> function <code>greetLater(name)</code>. It waits 200 ms (use the given <code>wait</code>), then returns <code>"Hello, NAME"</code>.</p>`,
      starter: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function greetLater(name) {

}`,
      hint: 'await wait(200); return "Hello, " + name;',
      solution: `const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function greetLater(name) {
  await wait(200);
  return "Hello, " + name;
}`,
      tests: `
        test('returns a promise', () => assert(greetLater('x') instanceof Promise, 'Make the function async.'));
        test('resolves with the greeting', async () => assertEqual(await greetLater('Ada'), 'Hello, Ada'));
        test('uses await', () => assert(source.includes('await wait'), 'Use await wait(200).'));
      `
    },
    {
      id: 'aa-catch',
      title: 'Handle the failure',
      instructions: `<p>The function <code>loadScore(id)</code> is given. It rejects when the id is negative. Finish <code>safeScore(id)</code>: it <code>await</code>s <code>loadScore(id)</code> and returns the score, but if it fails, it returns <code>-1</code> instead. Use <code>try/catch</code>.</p>`,
      starter: `async function loadScore(id) {
  if (id < 0) throw new Error("Bad id");
  return id * 10;
}

async function safeScore(id) {

}`,
      hint: 'try { return await loadScore(id); } catch (error) { return -1; }',
      solution: `async function loadScore(id) {
  if (id < 0) throw new Error("Bad id");
  return id * 10;
}

async function safeScore(id) {
  try {
    return await loadScore(id);
  } catch (error) {
    return -1;
  }
}`,
      tests: `
        test('good id', async () => assertEqual(await safeScore(5), 50));
        test('bad id gives -1', async () => assertEqual(await safeScore(-3), -1));
        test('zero is a valid id', async () => assertEqual(await safeScore(0), 0));
      `
    },
    {
      id: 'aa-sequence',
      title: 'Step by step',
      instructions: `<p>Finish <code>runInOrder(tasks)</code>. <code>tasks</code> is an array of functions that each return a promise. Run them <b>one after another</b> (wait for each to finish before starting the next) and return an array of the results.</p>`,
      starter: `async function runInOrder(tasks) {

}`,
      hint: 'const results = []; for (const task of tasks) { results.push(await task()); } return results;',
      solution: `async function runInOrder(tasks) {
  const results = [];
  for (const task of tasks) {
    results.push(await task());
  }
  return results;
}`,
      tests: `
        const w = (ms) => new Promise((r) => setTimeout(r, ms));
        test('returns results in order', async () => assertEqual(await runInOrder([async () => 1, async () => 2, async () => 3]), [1, 2, 3]));
        test('runs one at a time', async () => {
          const log = [];
          const mk = (name, ms) => async () => { log.push(name + ' start'); await w(ms); log.push(name + ' end'); return name; };
          await runInOrder([mk('a', 100), mk('b', 10)]);
          assertEqual(log, ['a start', 'a end', 'b start', 'b end']);
        });
        test('empty list', async () => assertEqual(await runInOrder([]), []));
      `
    },
    {
      id: 'aa-parallel',
      title: 'All together',
      instructions: `<p>Finish <code>sumAll(getters)</code>. <code>getters</code> is an array of functions that each return a promise for a number. Start <b>all of them at once</b>, wait for all results with <code>Promise.all</code>, and return the <b>sum</b>.</p>`,
      starter: `async function sumAll(getters) {

}`,
      hint: 'const numbers = await Promise.all(getters.map((get) => get())); return numbers.reduce((sum, n) => sum + n, 0);',
      solution: `async function sumAll(getters) {
  const numbers = await Promise.all(getters.map((get) => get()));
  return numbers.reduce((sum, n) => sum + n, 0);
}`,
      tests: `
        const later = (n, ms) => () => new Promise((r) => setTimeout(() => r(n), ms));
        test('sums the results', async () => assertEqual(await sumAll([later(1, 100), later(2, 100), later(3, 100)]), 6));
        test('runs together (about 100ms, not 300ms)', async () => {
          const start = performance.now();
          await sumAll([later(1, 100), later(2, 100), later(3, 100)]);
          assert(performance.now() - start < 200, 'Start all the getters before awaiting.');
        });
        test('empty list is 0', async () => assertEqual(await sumAll([]), 0));
      `
    }
  ],
  mistakes: [
    'Forgetting <code>await</code>: you then get a promise object instead of the value.',
    'Using <code>await</code> in a normal function. The function needs the <code>async</code> keyword.',
    'Awaiting independent tasks one by one, which makes the program slower than needed. Use <code>Promise.all</code>.',
    'Using <code>forEach</code> with <code>async</code> and expecting it to wait.'
  ],
  recap: [
    '<code>async</code> functions always return a promise. <code>await</code> pauses the function until a promise settles and gives you its value.',
    'Handle errors with <code>try/catch/finally</code>.',
    'Sequential: <code>await</code> in a <code>for...of</code> loop. Parallel: <code>await Promise.all([...])</code>.',
    'Never put <code>async</code> work inside <code>forEach</code>.'
  ],
  quiz: [
    {
      q: 'What does an <code>async</code> function return?',
      options: ['Its return value directly', 'A promise', 'undefined', 'A callback'],
      answer: 1,
      explain: 'Every async function wraps its result in a promise.'
    },
    {
      q: 'How do you catch an error from an awaited promise?',
      options: ['.catch() only', 'try...catch around the await', 'if (error)', 'You cannot'],
      answer: 1,
      explain: 'A rejected awaited promise throws at that line, so a normal try/catch works.'
    },
    {
      q: 'Which is faster for 3 independent 1-second tasks?',
      options: ['await each one in turn (about 3 s)', 'await Promise.all of all three (about 1 s)', 'They are the same', 'Neither can work'],
      answer: 1,
      explain: 'Promise.all starts them all at the same time, so the total is about as long as the slowest one.'
    },
    {
      q: 'Why does <code>items.forEach(async (x) =&gt; { await save(x); })</code> not wait for the saves?',
      options: ['forEach ignores the promises the callbacks return', 'save is too slow', 'await is not allowed in forEach', 'It does wait'],
      answer: 0,
      explain: 'forEach calls the callbacks and moves on. Use for...of, or await Promise.all(items.map(...)).'
    }
  ],
  project: {
    id: 'async-await-project',
    title: 'Project: Async job runner',
    instructions: `<p>Build a small job runner. A <b>job</b> is a function that returns a promise (it can resolve or reject).</p>
      <ol>
        <li><code>runJobs(jobs)</code>: run all jobs <b>at the same time</b> and return an array with one entry per job: <code>{ ok: true, value }</code> if it worked, or <code>{ ok: false, error: message }</code> if it failed. It must never throw, and must keep the jobs' order.</li>
        <li><code>runSequence(jobs)</code>: run the jobs <b>one by one</b>. <b>Stop at the first failure</b>. Return <code>{ done: N, error: message | null }</code> where N is how many jobs finished successfully.</li>
        <li><code>firstSuccess(jobs)</code>: start all jobs at once and resolve with the value of the <b>first one to succeed</b>. If all fail, reject with <code>Error("All jobs failed")</code>. (<code>Promise.any</code> gives an AggregateError, so catch and throw your own.)</li>
      </ol>`,
    starter: `async function runJobs(jobs) {

}

async function runSequence(jobs) {

}

async function firstSuccess(jobs) {

}`,
    hint: 'runJobs: await Promise.all(jobs.map(async (job) => { try { return { ok: true, value: await job() }; } catch (e) { return { ok: false, error: e.message }; } })).',
    solution: `async function runJobs(jobs) {
  return Promise.all(
    jobs.map(async (job) => {
      try {
        return { ok: true, value: await job() };
      } catch (error) {
        return { ok: false, error: error.message };
      }
    })
  );
}

async function runSequence(jobs) {
  let done = 0;
  for (const job of jobs) {
    try {
      await job();
      done++;
    } catch (error) {
      return { done, error: error.message };
    }
  }
  return { done, error: null };
}

async function firstSuccess(jobs) {
  try {
    return await Promise.any(jobs.map((job) => job()));
  } catch (error) {
    throw new Error("All jobs failed");
  }
}`,
    tests: `
      const ok = (value, ms = 50) => () => new Promise((r) => setTimeout(() => r(value), ms));
      const bad = (message, ms = 50) => () => new Promise((_, rej) => setTimeout(() => rej(new Error(message)), ms));
      test('runJobs reports successes and failures in order', async () => assertEqual(await runJobs([ok('a'), bad('boom'), ok('c')]), [{ ok: true, value: 'a' }, { ok: false, error: 'boom' }, { ok: true, value: 'c' }]));
      test('runJobs runs them together', async () => { const s = performance.now(); await runJobs([ok(1, 100), ok(2, 100), ok(3, 100)]); assert(performance.now() - s < 200, 'Run the jobs at the same time.'); });
      test('runJobs with no jobs', async () => assertEqual(await runJobs([]), []));
      test('runSequence runs everything when all pass', async () => assertEqual(await runSequence([ok(1), ok(2)]), { done: 2, error: null }));
      test('runSequence stops at the first failure', async () => {
        let thirdRan = false;
        const result = await runSequence([ok(1), bad('stop'), async () => { thirdRan = true; }]);
        assertEqual(result, { done: 1, error: 'stop' });
        assertEqual(thirdRan, false);
      });
      test('runSequence runs one at a time', async () => { const s = performance.now(); await runSequence([ok(1, 100), ok(2, 100)]); assert(performance.now() - s >= 190, 'Run the jobs one after another.'); });
      test('firstSuccess picks the first to succeed', async () => assertEqual(await firstSuccess([ok('slow', 300), ok('fast', 50), bad('x', 10)]), 'fast'));
      test('firstSuccess skips failures', async () => assertEqual(await firstSuccess([bad('a', 10), ok('b', 100)]), 'b'));
      test('firstSuccess rejects when all fail', async () => assertRejects(firstSuccess([bad('a'), bad('b')]), 'All jobs failed'));
    `,
    stretch: [
      'Add a <code>timeout</code> option to <code>runJobs</code> so a job that takes too long counts as failed.',
      'Add progress reporting: <code>runSequence(jobs, onProgress)</code> calls <code>onProgress(done, total)</code> after each job.'
    ]
  }
});
