window.LESSONS.push({
  id: 'event-loop',
  title: 'Async & the Event Loop',
  summary: 'How JavaScript does many things "at once" with only one worker, using timers and callbacks.',
  sections: [
    {
      heading: 'One worker, one line at a time',
      html: `
        <p>JavaScript can do <b>one thing at a time</b>. Imagine a cook with only one pair of hands. If the cook stands and stares at the oven for 30 minutes, nothing else gets done.</p>
        <p>So when something slow happens (waiting for a timer, a file, or the internet), JavaScript does not stand and wait. It says "<b>tell me when it is ready</b>", puts the waiting job aside, and keeps going with other work. This style is called <b>asynchronous</b> (async) code.</p>`,
      examples: [
        {
          caption: 'Predict the order before you run it:',
          code: `console.log("1. start");

setTimeout(() => {
  console.log("3. timer finished");
}, 1000);

console.log("2. end of the script");`
        }
      ],
      tip: 'The timer waits in the background. The rest of the code does <b>not</b> wait for it, so "2" appears before "3". (In this app, waiting is sped up so you do not need to wait for a real second.)'
    },
    {
      heading: 'setTimeout and setInterval',
      html: `
        <ul>
          <li><code>setTimeout(fn, ms)</code> runs <code>fn</code> <b>once</b> after at least <code>ms</code> milliseconds (1000 ms = 1 second).</li>
          <li><code>setInterval(fn, ms)</code> runs <code>fn</code> <b>again and again</b> every <code>ms</code> milliseconds.</li>
          <li>Both return an id. Give it to <code>clearTimeout</code> or <code>clearInterval</code> to cancel.</li>
        </ul>`,
      examples: [
        {
          code: `let count = 0;
const id = setInterval(() => {
  count++;
  console.log("tick", count);
  if (count === 3) {
    clearInterval(id);      // stop it
    console.log("done");
  }
}, 500);`
        }
      ]
    },
    {
      heading: 'The event loop and the queues',
      html: `
        <p>Here is the idea in plain words. JavaScript has:</p>
        <ul>
          <li>The <b>call stack</b>: the code running right now.</li>
          <li>The <b>task queue</b>: a waiting line. Finished timers and events line up here.</li>
          <li>The <b>microtask queue</b>: a VIP line for promise callbacks (next lesson).</li>
        </ul>
        <p>The <b>event loop</b> is a loop that checks: "Is the call stack empty? Then run <b>all microtasks</b>, then take <b>one task</b> from the queue." This is why a timer with <code>0</code> delay still runs <b>after</b> the current code finishes.</p>`,
      examples: [
        {
          caption: 'A famous puzzle. Guess the order, then run it:',
          code: `console.log("A");

setTimeout(() => console.log("B: timeout 0"), 0);

Promise.resolve().then(() => console.log("C: promise"));

console.log("D");`
        }
      ]
    },
    {
      heading: 'Callbacks and "callback hell"',
      html: `
        <p>The oldest way to handle async work is a <b>callback</b>: a function you hand over to be called when the work is done. It works, but when steps depend on each other the code drifts to the right in a "pyramid of doom". Promises and <code>async/await</code> (next lessons) fix that.</p>`,
      examples: [
        {
          code: `function getUser(id, callback) {
  setTimeout(() => callback({ id, name: "Ada" }), 100);
}
function getOrders(user, callback) {
  setTimeout(() => callback(["book", "pen"]), 100);
}

getUser(1, (user) => {
  getOrders(user, (orders) => {
    console.log(user.name + " ordered " + orders.join(" and "));
  });
});`
        }
      ]
    },
    {
      heading: 'Blocking: the one thing to avoid',
      html: `
        <p>Async code only helps if you do not hog the single worker. A very long loop <b>blocks</b> everything: in a browser the page freezes, and timers cannot fire. Break big jobs into small pieces, or move them to a Web Worker.</p>`,
      examples: [
        {
          code: `setTimeout(() => console.log("timer (wanted at 0 ms)"), 0);

const start = performance.now();
while (performance.now() - start < 50) {
  // busy-waiting for 50 ms: nothing else can run
}
console.log("loop finished, now the timer may run");`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'el-delay',
      title: 'Delayed message',
      instructions: `<p>Finish <code>delayedMessage(text, ms, callback)</code>. After <code>ms</code> milliseconds, it must call <code>callback</code> with the text uppercased. It returns nothing.</p>`,
      starter: `function delayedMessage(text, ms, callback) {

}`,
      hint: 'setTimeout(() => callback(text.toUpperCase()), ms);',
      solution: `function delayedMessage(text, ms, callback) {
  setTimeout(() => callback(text.toUpperCase()), ms);
}`,
      tests: `
        test('calls back with uppercase text', async () => {
          let got = null;
          delayedMessage('hi', 100, (t) => { got = t; });
          await sleep(150);
          assertEqual(got, 'HI');
        });
        test('does not call back too early', async () => {
          let got = null;
          delayedMessage('hi', 500, (t) => { got = t; });
          await sleep(100);
          assertEqual(got, null);
          await sleep(500);
        });
      `
    },
    {
      id: 'el-countdown',
      title: 'Countdown',
      instructions: `<p>Finish <code>countdown(from, onTick, onDone)</code>. Every 1000 ms it calls <code>onTick(number)</code> with the number going <b>down</b> from <code>from</code> to 1, and after the last tick it calls <code>onDone()</code>. Use <code>setInterval</code> and stop it with <code>clearInterval</code>.</p>`,
      starter: `function countdown(from, onTick, onDone) {

}`,
      hint: 'let n = from; const id = setInterval(() => { onTick(n); n--; if (n === 0) { clearInterval(id); onDone(); } }, 1000);',
      solution: `function countdown(from, onTick, onDone) {
  let n = from;
  const id = setInterval(() => {
    onTick(n);
    n--;
    if (n === 0) {
      clearInterval(id);
      onDone();
    }
  }, 1000);
}`,
      tests: `
        test('ticks down and then finishes', async () => {
          const events = [];
          countdown(3, (n) => events.push(n), () => events.push('done'));
          await sleep(3500);
          assertEqual(events, [3, 2, 1, 'done']);
        });
        test('does not tick forever', async () => {
          let ticks = 0;
          countdown(2, () => ticks++, () => {});
          await sleep(10000);
          assertEqual(ticks, 2);
        });
      `
    },
    {
      id: 'el-order',
      title: 'Predict the order',
      instructions: `<p>The array <code>order</code> records what happens. Without changing the existing lines, <b>add one line</b> so the final order is <code>["sync 1", "sync 2", "timer"]</code>. Right now the timer is missing from the end. Add a <code>setTimeout</code> (0 ms) that pushes <code>"timer"</code>.</p>`,
      starter: `const order = [];

order.push("sync 1");
// add your setTimeout line here
order.push("sync 2");`,
      hint: 'setTimeout(() => order.push("timer"), 0); (even with 0 ms, it runs after all the normal code)',
      solution: `const order = [];

order.push("sync 1");
setTimeout(() => order.push("timer"), 0);
order.push("sync 2");`,
      tests: `
        test('the timer comes last', async () => {
          await sleep(10);
          assertEqual(order, ['sync 1', 'sync 2', 'timer']);
        });
        test('uses setTimeout', () => assert(source.includes('setTimeout'), 'Use setTimeout.'));
      `
    },
    {
      id: 'el-debounce',
      title: 'Debounce',
      instructions: `<p>Finish <code>debounce(fn, ms)</code>. It returns a function that waits <code>ms</code> milliseconds after the <b>last</b> call before running <code>fn</code>. If it is called again during the wait, the wait <b>restarts</b>. (Useful for search boxes: do not search on every key press.) Pass the arguments of the last call to <code>fn</code>.</p>`,
      starter: `function debounce(fn, ms) {

}`,
      hint: 'Keep let timer in the closure. In the returned function: clearTimeout(timer); timer = setTimeout(() => fn(...args), ms);',
      solution: `function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}`,
      tests: `
        test('runs once after the last call', async () => {
          const calls = [];
          const d = debounce((x) => calls.push(x), 100);
          d(1); d(2); d(3);
          await sleep(250);
          assertEqual(calls, [3]);
        });
        test('restarts the wait on every call', async () => {
          const calls = [];
          const d = debounce((x) => calls.push(x), 100);
          d('a');
          await sleep(60);
          d('b');
          await sleep(60);
          assertEqual(calls, []);
          await sleep(100);
          assertEqual(calls, ['b']);
        });
        test('can run again later', async () => {
          let n = 0;
          const d = debounce(() => n++, 50);
          d(); await sleep(100); d(); await sleep(100);
          assertEqual(n, 2);
        });
      `
    }
  ],
  mistakes: [
    'Expecting code after <code>setTimeout</code> to wait. It does not: only the callback is delayed.',
    'Forgetting <code>clearInterval</code>, so an interval runs forever.',
    'Calling the function instead of passing it: <code>setTimeout(fn(), 1000)</code> runs <code>fn</code> immediately. Write <code>setTimeout(fn, 1000)</code> or <code>setTimeout(() =&gt; fn(), 1000)</code>.',
    'Blocking the single worker with a huge loop, which freezes everything else.'
  ],
  recap: [
    'JavaScript runs one thing at a time. Slow work is started and finished later through callbacks.',
    '<code>setTimeout</code> runs once later, <code>setInterval</code> repeats. Cancel with <code>clearTimeout</code>/<code>clearInterval</code>.',
    'The event loop runs the current code, then <b>all microtasks (promises)</b>, then one <b>task (timer)</b>, and repeats.',
    'Callbacks work but nest badly. Promises and <code>async/await</code> are the cleaner tools.'
  ],
  quiz: [
    {
      q: 'What is printed? <code>console.log("A"); setTimeout(() =&gt; console.log("B"), 0); console.log("C");</code>',
      options: ['A B C', 'A C B', 'B A C', 'C B A'],
      answer: 1,
      explain: 'Even with 0 ms, the timer callback waits until the current code is finished. So: A, C, then B.'
    },
    {
      q: 'Which runs first when the call stack is empty?',
      options: ['A timer callback', 'A promise callback (microtask)', 'They run at the same time', 'Whichever was written first'],
      answer: 1,
      explain: 'Microtasks (promise callbacks) run before the next task (timer callback).'
    },
    {
      q: 'How do you stop a <code>setInterval</code>?',
      options: ['stopInterval(id)', 'clearInterval(id)', 'return false inside it', 'delete id'],
      answer: 1,
      explain: 'setInterval returns an id. Pass that id to clearInterval to stop it.'
    },
    {
      q: 'What problem is "callback hell"?',
      options: ['Callbacks run too slowly', 'Deeply nested callbacks are hard to read', 'Callbacks cannot get arguments', 'Callbacks only work in browsers'],
      answer: 1,
      explain: 'When each step needs the last one, callbacks nest deeper and deeper, making the code hard to follow.'
    }
  ],
  project: {
    id: 'event-loop-project',
    title: 'Project: Scheduler toolkit',
    instructions: `<p>Build three timing tools used in real apps.</p>
      <ol>
        <li><code>throttle(fn, ms)</code>: returns a function that calls <code>fn</code> <b>immediately</b>, but ignores any further calls for the next <code>ms</code> milliseconds. (Used for scroll events: do not run the handler too often.) Return the result of the last real call.</li>
        <li><code>makeTimer(ms, onFinish)</code>: returns an object with <code>start()</code>, <code>cancel()</code>, and <code>isRunning()</code>. <code>start()</code> begins a countdown that calls <code>onFinish</code> after <code>ms</code> (starting again while running restarts it). <code>cancel()</code> stops it without calling <code>onFinish</code>. <code>isRunning()</code> tells whether it is counting.</li>
        <li><code>poll(check, every, maxTries, callback)</code>: call <code>check()</code> every <code>every</code> ms, up to <code>maxTries</code> times. As soon as <code>check()</code> returns something truthy, stop and call <code>callback(null, value)</code>. If it never does, call <code>callback(new Error("Timed out"))</code> after the last try.</li>
      </ol>`,
    starter: `function throttle(fn, ms) {

}

function makeTimer(ms, onFinish) {

}

function poll(check, every, maxTries, callback) {

}`,
    hint: 'throttle: remember let blockedUntil = 0 and compare with Date.now(). makeTimer: keep let id = null; on finish set id = null. poll: use setInterval, count tries, and clearInterval when done.',
    solution: `function throttle(fn, ms) {
  let blockedUntil = 0;
  let lastResult;
  return function (...args) {
    const now = Date.now();
    if (now >= blockedUntil) {
      blockedUntil = now + ms;
      lastResult = fn(...args);
    }
    return lastResult;
  };
}

function makeTimer(ms, onFinish) {
  let id = null;
  return {
    start() {
      clearTimeout(id);
      id = setTimeout(() => {
        id = null;
        onFinish();
      }, ms);
    },
    cancel() {
      clearTimeout(id);
      id = null;
    },
    isRunning() {
      return id !== null;
    }
  };
}

function poll(check, every, maxTries, callback) {
  let tries = 0;
  const id = setInterval(() => {
    tries++;
    const value = check();
    if (value) {
      clearInterval(id);
      callback(null, value);
    } else if (tries >= maxTries) {
      clearInterval(id);
      callback(new Error("Timed out"));
    }
  }, every);
}`,
    tests: `
      test('throttle runs the first call right away', () => { let n = 0; const t = throttle(() => ++n, 100); t(); assertEqual(n, 1); });
      test('throttle ignores calls inside the window', async () => {
        const seen = []; const t = throttle((x) => seen.push(x), 100);
        t(1); t(2); t(3);
        await sleep(50); t(4);
        assertEqual(seen, [1]);
      });
      test('throttle allows a call after the window', async () => {
        const seen = []; const t = throttle((x) => seen.push(x), 100);
        t(1); await sleep(150); t(2);
        assertEqual(seen, [1, 2]);
      });
      test('timer finishes', async () => { let done = 0; const t = makeTimer(100, () => done++); t.start(); assertEqual(t.isRunning(), true); await sleep(150); assertEqual([done, t.isRunning()], [1, false]); });
      test('timer can be cancelled', async () => { let done = 0; const t = makeTimer(100, () => done++); t.start(); t.cancel(); await sleep(200); assertEqual([done, t.isRunning()], [0, false]); });
      test('starting again restarts the timer', async () => { let done = 0; const t = makeTimer(100, () => done++); t.start(); await sleep(60); t.start(); await sleep(60); assertEqual(done, 0); await sleep(100); assertEqual(done, 1); });
      test('poll succeeds', async () => {
        let n = 0; let result = null;
        poll(() => (++n === 3 ? 'found' : null), 100, 10, (err, value) => { result = [err, value]; });
        await sleep(1000);
        assertEqual(result, [null, 'found']);
        assertEqual(n, 3);
      });
      test('poll times out', async () => {
        let result = null; let n = 0;
        poll(() => { n++; return false; }, 100, 4, (err) => { result = err; });
        await sleep(1000);
        assertEqual(n, 4);
        assertEqual(result && result.message, 'Timed out');
      });
    `,
    stretch: [
      'Make <code>throttle</code> also run the <b>last</b> ignored call once the window ends.',
      'Add an <code>onTick(secondsLeft)</code> callback to <code>makeTimer</code>.'
    ]
  }
});
