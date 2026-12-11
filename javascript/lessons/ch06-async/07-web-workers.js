window.LESSONS.push({
  id: 'web-workers',
  title: 'Web Workers: Real Parallel Work',
  summary: 'Move heavy work off the main thread so the page stays smooth: creating workers, passing messages, copying versus transferring data, and when a worker is worth it.',
  sections: [
    {
      heading: 'Why the page freezes',
      html: `
        <p>All your page's JavaScript, plus layout, painting and handling clicks, runs on <b>one thread</b>: the <b>main thread</b>. Async code (promises, timers, fetch) only helps with <i>waiting</i>. It does not help with <b>heavy calculation</b>: a loop that takes 2 seconds blocks the main thread for 2 seconds, and the page cannot scroll, animate or respond to clicks.</p>
        <p>A <b>Web Worker</b> is a separate thread with its own JavaScript environment. Heavy work there runs truly in parallel, and the page stays smooth.</p>`,
      examples: [
        {
          caption: 'Heavy work on the main thread blocks everything else, even a timer that should fire at 0 ms:',
          code: `setTimeout(() => console.log("timer finally ran"), 0);

const start = Date.now();
let count = 0;
for (let n = 2; n < 60000; n++) {
  let prime = true;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
  if (prime) count++;
}
console.log(count + " primes found; the timer had to wait for this loop");`
        }
      ]
    },
    {
      heading: 'Creating a worker and talking to it',
      html: `
        <p>A worker runs a separate script file. You talk to it only with <b>messages</b>:</p>
        <ul>
          <li>Page side: <code>const worker = new Worker("worker.js")</code>, then <code>worker.postMessage(data)</code> to send and <code>worker.onmessage = (e) =&gt; ...</code> to receive (<code>e.data</code>).</li>
          <li>Worker side: <code>self.onmessage = (e) =&gt; { ... self.postMessage(result); }</code>.</li>
          <li><code>worker.terminate()</code> stops it immediately.</li>
        </ul>
        <p>Workers can use timers, fetch, and most data APIs, but <b>not the DOM</b>: no <code>document</code>, no <code>window</code>. They send results back and the main thread updates the page.</p>`,
      examples: [
        {
          caption: 'main.js (runs in a real page, not in this sandbox):',
          noRun: true,
          code: `const worker = new Worker("primes-worker.js");

worker.onmessage = (event) => {
  console.log("Primes found:", event.data.count);
  worker.terminate();
};
worker.onerror = (event) => console.error("Worker failed:", event.message);

worker.postMessage({ limit: 5_000_000 });   // the page stays responsive meanwhile`
        },
        {
          caption: 'primes-worker.js:',
          noRun: true,
          code: `self.onmessage = (event) => {
  const { limit } = event.data;
  let count = 0;
  for (let n = 2; n < limit; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break; }
    if (prime) count++;
  }
  self.postMessage({ count });
};`
        }
      ],
      tip: 'This course\'s own Run button uses a worker! That is how it can stop an infinite loop after 5 seconds without freezing the lesson page.'
    },
    {
      heading: 'Messages are copied',
      html: `
        <p>Threads do not share variables. Data you post is copied with the <b>structured clone</b> algorithm (the same one <code>structuredClone</code> uses): objects, arrays, Maps, Dates and typed arrays are copied; functions, DOM elements and class methods can not be sent.</p>
        <p>You can try message passing right here with a <code>MessageChannel</code>: two connected ports that work exactly like a worker's messaging.</p>`,
      examples: [
        {
          code: `const { port1, port2 } = new MessageChannel();
port2.onmessage = (e) => {
  console.log("port2 received:", e.data);
  e.data.list.push("changed on the other side");
  port2.close();
};
const original = { list: ["a", "b"], when: new Date(0) };
port1.postMessage(original);
setTimeout(() => {
  console.log("original is untouched:", original.list);
  port1.close();
}, 50);`
        }
      ]
    },
    {
      heading: 'Transferring big data',
      html: `
        <p>Copying a 100 MB buffer takes time. Instead you can <b>transfer</b> it: <code>postMessage(data, [buffer])</code> moves the <code>ArrayBuffer</code> to the other side instantly, and the sender's copy becomes empty (its length drops to 0). It is like handing over a box instead of photocopying its contents.</p>`,
      examples: [
        {
          code: `const { port1, port2 } = new MessageChannel();
const bytes = new Uint8Array(1_000_000).fill(7);
port2.onmessage = (e) => {
  console.log("received", e.data.byteLength, "bytes");
  port2.close();
};
port1.postMessage(bytes.buffer, [bytes.buffer]);   // transfer, not copy
console.log("sender's buffer is now", bytes.buffer.byteLength, "bytes");
setTimeout(() => port1.close(), 50);`
        }
      ]
    },
    {
      heading: 'When to use a worker',
      html: `
        <p>Use a worker for CPU-heavy work that would block for more than about 50 ms: image and video processing, parsing big files, compression, encryption, physics simulations, search indexes. Do <b>not</b> bother for waiting on the network (async already handles that) or for small tasks: creating a worker and copying data has a cost.</p>
        <table class="tbl">
          <tr><th>Kind</th><th>What it is for</th></tr>
          <tr><td>Dedicated Worker</td><td>Background work for one page (this lesson).</td></tr>
          <tr><td>Shared Worker</td><td>One worker shared by several tabs of the same site.</td></tr>
          <tr><td>Service Worker</td><td>A proxy between the page and the network: offline support, caching, push notifications.</td></tr>
        </table>`
    }
  ],
  exercises: [
    {
      id: 'ww-request',
      title: 'Request and response over a channel',
      instructions: `<p>Write <code>askDouble(n)</code> that returns a promise. Inside, create a <code>MessageChannel</code>. Make <code>port2</code> act as a "worker" that replies with the number doubled. Send <code>n</code> from <code>port1</code>, and resolve with the reply. Close both ports when done.</p>`,
      starter: `function askDouble(n) {

}`,
      hint: 'return new Promise((resolve) => { const { port1, port2 } = new MessageChannel(); port2.onmessage = (e) => port2.postMessage(e.data * 2); port1.onmessage = (e) => { resolve(e.data); port1.close(); port2.close(); }; port1.postMessage(n); });',
      solution: `function askDouble(n) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port2.onmessage = (e) => port2.postMessage(e.data * 2);
    port1.onmessage = (e) => {
      resolve(e.data);
      port1.close();
      port2.close();
    };
    port1.postMessage(n);
  });
}`,
      tests: `
        test('doubles', async () => assertEqual(await askDouble(21), 42));
        test('uses a MessageChannel', () => assert(source.includes('MessageChannel'), 'Use a MessageChannel.'));
      `
    },
    {
      id: 'ww-chunk',
      title: 'Split work into chunks',
      instructions: `<p>Workers often split a big job into pieces. Write <code>chunk(list, size)</code> that splits an array into arrays of at most <code>size</code> items. <code>chunk([1,2,3,4,5], 2)</code> → <code>[[1,2],[3,4],[5]]</code>.</p>`,
      starter: `function chunk(list, size) {

}`,
      hint: 'const out = []; for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size)); return out;',
      solution: `function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}`,
      tests: `
        test('uneven', () => assertEqual(chunk([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]));
        test('even', () => assertEqual(chunk([1, 2, 3, 4], 2), [[1, 2], [3, 4]]));
        test('empty', () => assertEqual(chunk([], 3), []));
      `
    }
  ],
  mistakes: [
    'Expecting async/await to make heavy calculations non-blocking. Only a worker runs them in parallel.',
    'Trying to use <code>document</code> or <code>window</code> inside a worker.',
    'Posting functions or DOM elements, which can not be cloned.',
    'Using a worker for tiny tasks, where the setup and copying cost more than the work.'
  ],
  recap: [
    'The main thread does JavaScript, layout and painting; long calculations freeze the page.',
    'A Web Worker runs a separate script on another thread; you talk to it with postMessage and onmessage.',
    'Messages are copied with structured clone; ArrayBuffers can be transferred instead.',
    'Workers have no DOM. Use them for CPU-heavy work over about 50 ms.'
  ],
  project: {
    id: 'ww-project',
    title: 'Project: A pretend worker pool',
    instructions: `<p>Simulate the main-thread side of a worker pool. Write <code>runInPool(jobs, poolSize, runJob)</code>:</p>
      <ul>
        <li><code>jobs</code> is an array of inputs. <code>runJob(input)</code> returns a promise of the result (in real life, this would post the input to a worker and wait for its reply).</li>
        <li>Keep at most <code>poolSize</code> jobs running at once (one per "worker").</li>
        <li>Resolve with the results in the <b>same order</b> as <code>jobs</code>.</li>
        <li>Also log <code>"worker K took job I"</code> (K from 0 to poolSize-1, I the job index) whenever a worker starts a job.</li>
      </ul>`,
    starter: `async function runInPool(jobs, poolSize, runJob) {

}

// try it: jobs are "milliseconds of work"
runInPool([3, 1, 2], 2, (ms) => new Promise((r) => setTimeout(() => r(ms * 10), ms * 100))).then(console.log);`,
    hint: 'Create poolSize async "worker" loops, each with its own number K. Each loop takes the next index while one is left, logs, awaits runJob, and stores the result at that index.',
    solution: `async function runInPool(jobs, poolSize, runJob) {
  const results = new Array(jobs.length);
  let next = 0;
  async function worker(k) {
    while (next < jobs.length) {
      const i = next++;
      console.log("worker " + k + " took job " + i);
      results[i] = await runJob(jobs[i]);
    }
  }
  const workers = [];
  for (let k = 0; k < Math.min(poolSize, jobs.length); k++) workers.push(worker(k));
  await Promise.all(workers);
  return results;
}

runInPool([3, 1, 2], 2, (ms) => new Promise((r) => setTimeout(() => r(ms * 10), ms * 100))).then(console.log);`,
    tests: `
      test('results in order', async () => assertEqual(await runInPool([3, 1, 2], 2, async (x) => x * 10), [30, 10, 20]));
      test('never more than poolSize at once', async () => {
        let running = 0, peak = 0;
        await runInPool([1, 2, 3, 4, 5, 6], 3, async (x) => { running++; peak = Math.max(peak, running); await sleep(30); running--; return x; });
        assertEqual(peak, 3);
      });
      test('logs which worker took each job', () => {
        const lines = output();
        assert(lines.includes('worker 0 took job 0') && lines.includes('worker 1 took job 1'), 'Log "worker K took job I" when a job starts.');
      });
    `,
    stretch: ['Stop and reject everything if any job fails (like Promise.all).']
  },
  quiz: [
    { q: 'What problem does a Web Worker solve?', options: ['Slow networks', 'Heavy calculations freezing the page', 'Memory leaks', 'CSS layout'], answer: 1, explain: 'It runs code on another thread.' },
    { q: 'Can a worker change the DOM directly?', options: ['Yes', 'No, it has no document', 'Only in Chrome', 'Only with permission'], answer: 1, explain: 'It sends a message and the main thread updates the page.' },
    { q: 'How is a normal message to a worker delivered?', options: ['By reference', 'As a structured clone copy', 'As a JSON string', 'It is not delivered'], answer: 1, explain: 'Both sides get separate copies.' },
    { q: 'What happens to an ArrayBuffer after you transfer it?', options: ['Both sides share it', 'The sender\'s copy becomes empty', 'It is copied twice', 'It is deleted on both sides'], answer: 1, explain: 'Ownership moves to the receiver.' }
  ]
});
