(function () {
  window.LESSONS.push({
    id: 'concurrency',
    title: 'Concurrency: Race Conditions, Locks and Deadlock',
    summary: 'What goes wrong when things happen at once: concurrency versus parallelism, race conditions on shared data (and why count++ is not one step), critical sections and locks (mutexes), atomic operations, deadlock and its four conditions, and safer patterns: message passing, immutability and single-threaded event loops like JavaScript\'s.',
    sections: [
      {
        heading: 'Concurrency and parallelism',
        html: `
          <p><b>Concurrency</b> means several tasks are in progress at the same time, taking turns or overlapping. <b>Parallelism</b> means they truly run at the same instant on different cores. One core can do concurrency (by switching, lesson 3); parallelism needs several cores (Chapter 4).</p>
          <p>Both are everywhere: an OS juggles hundreds of threads, a web server handles thousands of requests, an app loads data while you keep scrolling. And both bring the same danger: tasks that <b>share data</b> can step on each other.</p>`
      },
      {
        heading: 'Race conditions',
        html: `
          <p>Two threads each add 1 to a shared counter that starts at 0. You expect 2. But <code>count++</code> is really three machine steps (Chapter 4):</p>
          <ol>
            <li><b>load</b> count from memory into a register,</li>
            <li><b>add</b> 1 to the register,</li>
            <li><b>store</b> the register back to memory.</li>
          </ol>
          <p>If thread A loads 0, then thread B loads 0 before A stores, both add 1 and both store 1. One update is lost. This is a <b>race condition</b>: the result depends on the exact timing of the threads, which changes from run to run. Race bugs are notorious because they may appear once in a million runs, only on a customer\'s machine, and vanish when you add debugging.</p>
          <p>Real examples: two people booking the last seat on a flight, two bank transfers updating one balance, two threads adding to the same list.</p>`,
        examples: [
          {
            code: `// Simulate two threads interleaving the three steps of count++
function run(schedule) {
  let count = 0; const reg = { A: 0, B: 0 };
  for (const [t, step] of schedule) {
    if (step === 'load') reg[t] = count;
    if (step === 'add') reg[t] += 1;
    if (step === 'store') count = reg[t];
  }
  return count;
}
const one = (t) => [[t, 'load'], [t, 'add'], [t, 'store']];
console.log('A then B:  ', run([...one('A'), ...one('B')]));
console.log('Interleaved:', run([['A', 'load'], ['B', 'load'], ['A', 'add'], ['B', 'add'], ['A', 'store'], ['B', 'store']]));`
          }
        ]
      },
      {
        heading: 'Locks and atomic operations',
        html: `
          <p>The part of the code that touches shared data is a <b>critical section</b>; only one thread should be inside it at a time. A <b>lock</b> (or <b>mutex</b>, for "mutual exclusion") enforces that:</p>
          <pre>lock.acquire()      // wait here if another thread holds it
count = count + 1   // critical section
lock.release()</pre>
          <p>Locks are built on <b>atomic</b> CPU instructions that read and change memory in one indivisible step (compare-and-swap, atomic add), which no other core can interrupt halfway. Simple counters can use an atomic add directly, without a lock.</p>
          <p>Locks have costs: threads waiting on a lock do nothing, so too much locking makes parallel code slow (Amdahl\'s law again, Chapter 4). And forgetting to release a lock, or taking locks in the wrong order, causes the next problem.</p>`
      },
      {
        heading: 'Deadlock',
        html: `
          <p>Thread 1 holds lock A and waits for lock B. Thread 2 holds lock B and waits for lock A. Neither can ever continue: a <b>deadlock</b>. The program freezes without crashing, using no CPU.</p>
          <p>Deadlock needs all four of these conditions at once:</p>
          <ol>
            <li><b>Mutual exclusion</b>: a resource can be held by only one thread.</li>
            <li><b>Hold and wait</b>: a thread holds one resource while waiting for another.</li>
            <li><b>No pre-emption</b>: resources cannot be taken away by force.</li>
            <li><b>Circular wait</b>: a cycle of threads, each waiting for the next.</li>
          </ol>
          <p>Break any one and deadlock cannot happen. The most common fix is to always take locks in the <b>same order</b> (always A before B), which makes a cycle impossible. Others: take all locks at once, or give up and retry after a timeout.</p>`
      },
      {
        heading: 'Safer ways to share',
        html: `
          <ul>
            <li><b>Don\'t share</b>: give each thread its own data and combine the results at the end.</li>
            <li><b>Message passing</b>: threads or processes send each other messages through queues instead of touching the same memory ("share memory by communicating"). Go channels, Erlang, web workers.</li>
            <li><b>Immutability</b>: data that never changes can be shared freely.</li>
            <li><b>A single-threaded event loop</b>: JavaScript runs your code on one thread and handles waiting (network, timers, files) with callbacks and <code>await</code>. Only one piece of your code runs at a time, so ordinary race conditions on variables cannot happen, though logic races between async steps still can.</li>
            <li><b>Databases and transactions</b> handle concurrent updates to shared records for you (the topic of its own course).</li>
          </ul>`
      }
    ],
    mistakes: [
      'Assuming count++ is a single, safe step when several threads share count.',
      'Testing concurrent code a few times and declaring it correct: races can be very rare.',
      'Taking locks in different orders in different places, which invites deadlock.',
      'Holding a lock while doing slow work (network, disk), which blocks every other thread.'
    ],
    recap: [
      'Concurrency is overlapping tasks; parallelism is running them at the same instant.',
      'A race condition is a result that depends on timing, such as lost updates from count++.',
      'Locks (mutexes) protect critical sections; they are built on atomic instructions.',
      'Deadlock needs mutual exclusion, hold and wait, no pre-emption and circular wait; a fixed lock order prevents it.',
      'Message passing, immutability and event loops avoid much shared-memory trouble.'
    ],
    exercises: [
      {
        id: 'conc-order',
        kind: 'scenario',
        type: 'order',
        title: 'Lose an update',
        instructions: '<p>Two threads add 1 to <code>count = 5</code>. Put the steps in an order that ends with <code>count = 6</code> instead of 7.</p>',
        items: [
          'Thread A loads count (5)',
          'Thread B loads count (5)',
          'Thread A adds 1 (6) and stores 6',
          'Thread B adds 1 (6) and stores 6'
        ],
        hint: 'Both must load before either stores.'
      },
      {
        id: 'conc-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Race, deadlock or fine?',
        instructions: '<p>Classify each situation.</p>',
        buckets: ['Race condition', 'Deadlock', 'Safe'],
        items: [
          { text: 'Two threads append to the same list without a lock and sometimes an item disappears', bucket: 'Race condition', why: 'Timing-dependent lost update.' },
          { text: 'Thread 1 locks accounts then logs; thread 2 locks logs then accounts; the app sometimes freezes', bucket: 'Deadlock', why: 'Opposite lock orders make a cycle.' },
          { text: 'Each thread sums its own part of an array, then the results are added at the end', bucket: 'Safe', why: 'Nothing shared while running.' },
          { text: 'Two people book the last seat and both get a confirmation', bucket: 'Race condition', why: 'Check-then-act without protection.' },
          { text: 'Threads send work to a queue that one worker processes', bucket: 'Safe', why: 'Message passing; the queue handles the locking.' }
        ],
        hint: 'Wrong answer sometimes = race. Stuck forever = deadlock.'
      },
      {
        id: 'conc-code',
        title: 'Interleave and lose updates',
        instructions: `<p>Write <code>runSchedule(schedule, start)</code> where <code>schedule</code> is a list of <code>[thread, step]</code> pairs with steps <code>'load'</code>, <code>'add'</code> and <code>'store'</code>, as in the example. Each thread has its own register. Return the final count. Then write <code>allResults(threads)</code> that tries <b>every</b> valid interleaving of <code>threads</code> threads each doing load, add, store once (each thread keeps its own order) and returns the sorted list of distinct final values, starting from 0.</p>`,
        starter: `function runSchedule(schedule, start) {
}

function allResults(threads) {
}

console.log(runSchedule([['A', 'load'], ['B', 'load'], ['A', 'add'], ['B', 'add'], ['A', 'store'], ['B', 'store']], 0), allResults(2));`,
        solution: `function runSchedule(schedule, start) {
  let count = start; const reg = {};
  for (const [t, step] of schedule) {
    if (step === 'load') reg[t] = count;
    else if (step === 'add') reg[t] += 1;
    else if (step === 'store') count = reg[t];
  }
  return count;
}

function allResults(threads) {
  const STEPS = ['load', 'add', 'store'], names = Array.from({ length: threads }, (_, i) => 'T' + i);
  const results = new Set();
  function go(progress, schedule) {
    if (progress.every((p) => p === 3)) { results.add(runSchedule(schedule, 0)); return; }
    progress.forEach((p, i) => {
      if (p < 3) { const next = progress.slice(); next[i]++; go(next, schedule.concat([[names[i], STEPS[p]]])); }
    });
  }
  go(new Array(threads).fill(0), []);
  return [...results].sort((a, b) => a - b);
}

console.log(runSchedule([['A', 'load'], ['B', 'load'], ['A', 'add'], ['B', 'add'], ['A', 'store'], ['B', 'store']], 0), allResults(2));`,
        tests: `
          test('interleaved loses one', () => assertEqual(runSchedule([['A', 'load'], ['B', 'load'], ['A', 'add'], ['B', 'add'], ['A', 'store'], ['B', 'store']], 0), 1));
          test('in turn is fine', () => assertEqual(runSchedule([['A', 'load'], ['A', 'add'], ['A', 'store'], ['B', 'load'], ['B', 'add'], ['B', 'store']], 5), 7));
          test('two threads: 1 or 2', () => assertEqual(allResults(2).join(), '1,2'));
          test('three threads: 1, 2 or 3', () => assertEqual(allResults(3).join(), '1,2,3'));
        `,
        hint: 'For allResults, recurse: at each point, any thread that has steps left may take its next step.'
      }
    ],
    quiz: [
      { q: 'Why can count++ lose updates with two threads?', options: ['It is three steps (load, add, store) that can interleave', 'Integers are too small', 'The CPU forgets', 'It only works on one core'], answer: 0, explain: 'Both may load the old value.' },
      { q: 'A mutex is used to…', options: ['Speed up the CPU', 'Let only one thread at a time into a critical section', 'Compress data', 'Start processes'], answer: 1, explain: 'Mutual exclusion.' },
      { q: 'Two threads each hold one lock and wait for the other\'s. This is…', options: ['A race condition', 'A deadlock', 'A context switch', 'An interrupt'], answer: 1, explain: 'Circular wait.' },
      { q: 'A simple, common way to prevent deadlock is…', options: ['Always take locks in the same order', 'Use more threads', 'Never use locks anywhere', 'Restart the computer often'], answer: 0, explain: 'No cycles possible.' },
      { q: 'Concurrency on a single core is possible because…', options: ['The core runs two instructions at once', 'The scheduler switches between tasks', 'It uses the GPU', 'It is not possible'], answer: 1, explain: 'Parallelism needs several cores.' },
      { q: 'Why do ordinary variable races not happen in plain JavaScript code?', options: ['JavaScript is compiled', 'Your code runs on a single thread with an event loop', 'Variables are always locked', 'Browsers forbid threads'], answer: 1, explain: 'Async logic races can still happen.' }
    ],
    project: {
      id: 'conc-project',
      title: 'Detect a deadlock',
      instructions: `<p>A snapshot of a system lists which thread <b>holds</b> which locks and which lock each thread is <b>waiting</b> for. Write <code>findDeadlock(holds, waits)</code>: <code>holds</code> maps lock → thread holding it; <code>waits</code> maps thread → the lock it waits for (missing means not waiting). Build the "waits-for" relation (thread T waits for the thread that holds the lock T wants) and return a list of threads in a cycle, starting from the alphabetically first thread in the cycle and following the waits; return an empty list if there is no deadlock.</p>`,
      starter: `function findDeadlock(holds, waits) {
}

console.log(findDeadlock({ A: 't1', B: 't2' }, { t1: 'B', t2: 'A' }));`,
      solution: `function findDeadlock(holds, waits) {
  const next = (t) => (waits[t] !== undefined ? holds[waits[t]] : undefined);
  const threads = Object.keys(waits).sort();
  for (const start of threads) {
    const seen = [];
    let t = start;
    while (t !== undefined && !seen.includes(t)) { seen.push(t); t = next(t); }
    if (t !== undefined) {
      const cycle = seen.slice(seen.indexOf(t));
      const first = cycle.slice().sort()[0];
      const i = cycle.indexOf(first);
      return cycle.slice(i).concat(cycle.slice(0, i));
    }
  }
  return [];
}

console.log(findDeadlock({ A: 't1', B: 't2' }, { t1: 'B', t2: 'A' }));`,
      tests: `
        test('classic two-thread deadlock', () => assertEqual(findDeadlock({ A: 't1', B: 't2' }, { t1: 'B', t2: 'A' }).join(), 't1,t2'));
        test('no deadlock', () => assertEqual(findDeadlock({ A: 't1', B: 't2' }, { t1: 'B' }).length, 0));
        test('three-way cycle', () => assertEqual(findDeadlock({ X: 'c', Y: 'a', Z: 'b' }, { a: 'Z', b: 'X', c: 'Y' }).join(), 'a,b,c'));
        test('a waiter outside the cycle', () => assertEqual(findDeadlock({ A: 't1', B: 't2', C: 't9' }, { t0: 'A', t1: 'B', t2: 'A' }).join(), 't1,t2'));
        test('waiting for a free lock', () => assertEqual(findDeadlock({}, { t1: 'A' }).length, 0));
      `,
      hint: 'From each waiting thread, follow "the holder of the lock I want" until you stop or revisit a thread.'
    }
  });
})();
