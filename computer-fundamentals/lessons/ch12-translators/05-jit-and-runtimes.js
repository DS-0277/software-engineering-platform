(function () {
  window.LESSONS.push({
    id: 'jit-and-runtimes',
    title: 'JIT Compilers and Runtimes',
    summary: 'Just-in-time compilation: start by interpreting, find the hot code, compile it to machine code while the program runs, and back out when assumptions break. Then what a runtime provides (memory management, garbage collection, standard libraries, threads) and the trade-offs of reference counting, tracing collectors and manual memory.',
    sections: [
      {
        heading: 'The best of both',
        html: `
          <p>Interpreters start instantly but run slowly; compilers run fast but need a build step and know nothing about how the program is really used. A <b>just-in-time (JIT) compiler</b> does both, <b>while the program runs</b>:</p>
          <ol>
            <li>Start by interpreting the bytecode, and count how often each function and loop runs.</li>
            <li>When a piece becomes <b>hot</b> (say, run thousands of times), compile it to machine code in the background.</li>
            <li>From then on, jump straight into the fast machine code.</li>
          </ol>
          <p>Java\'s HotSpot VM, .NET, and every browser\'s JavaScript engine (Chrome\'s V8, Firefox\'s SpiderMonkey, Safari\'s JavaScriptCore) work this way. That is why the same JavaScript can be 10 to 100 times faster after it has "warmed up".</p>`
      },
      {
        heading: 'Guessing and backing out',
        html: `
          <p>A JIT has one big advantage over an ahead-of-time compiler: it can watch the program. If a JavaScript function <code>add(a, b)</code> has been called a million times and <code>a</code> and <code>b</code> were always small whole numbers, the JIT can compile a version that just does one integer addition, with a quick check at the start.</p>
          <p>If one day someone calls <code>add("4", 2)</code>, the check fails, and the engine <b>deoptimises</b>: it throws away the fast version, goes back to the interpreter, and may later compile a more general version. This is why code that keeps the same types in the same places tends to run faster in JavaScript.</p>`
      },
      {
        heading: 'What a runtime does',
        html: `
          <p>A <b>runtime</b> is the support code that runs alongside your program. Even C has a small one; Java, C#, Python, JavaScript and Go have large ones. It provides:</p>
          <ul>
            <li><b>Memory management</b>: getting memory from the OS and giving back what is no longer used (garbage collection).</li>
            <li>The <b>standard library</b>: strings, lists, maths, files, network, dates.</li>
            <li><b>Threads</b> and scheduling (Go\'s runtime runs thousands of lightweight "goroutines" on a few OS threads).</li>
            <li><b>Error handling</b>: exceptions and stack traces that name the line where things went wrong.</li>
            <li>The interpreter or JIT itself, for languages that use one.</li>
          </ul>`
      },
      {
        heading: 'Garbage collection',
        html: `
          <p>Programs keep creating objects on the heap (Chapter 6). Someone has to free the ones nobody uses any more:</p>
          <table class="tbl">
            <tr><th>Approach</th><th>How</th><th>Used by</th><th>Trade-off</th></tr>
            <tr><td><b>Manual</b></td><td>The programmer calls <code>free</code></td><td>C, older C++</td><td>Fast, but forgetting causes leaks and freeing twice causes crashes and security holes</td></tr>
            <tr><td><b>Ownership</b></td><td>The compiler works out when each value is no longer used</td><td>Rust, modern C++ (smart pointers)</td><td>No collector at run time; stricter rules to learn</td></tr>
            <tr><td><b>Reference counting</b></td><td>Each object counts who points to it; at 0 it is freed</td><td>Swift, Python (plus a cycle detector)</td><td>Freed at once; cycles need extra help</td></tr>
            <tr><td><b>Tracing GC</b></td><td>Every so often, start from variables in use, mark everything reachable, free the rest</td><td>Java, C#, JavaScript, Go</td><td>Easy for programmers; uses extra memory and can pause briefly</td></tr>
          </table>
          <p>Modern collectors are <b>generational</b> (most objects die young, so check new objects often and old ones rarely) and mostly <b>concurrent</b>, keeping pauses to milliseconds or less.</p>`
      },
      {
        heading: 'Ahead of time, just in time, or both',
        html: `
          <ul>
            <li>JIT needs <b>warm-up</b> time and extra memory for the compiler, which matters for short-lived programs and phones.</li>
            <li>Some systems forbid creating machine code at run time for security: iOS does not allow most apps to JIT, so apps there are compiled ahead of time.</li>
            <li>So platforms mix: Android compiles apps ahead of time when they are installed or while the phone is idle, guided by profiles of which code is hot; .NET and Java can compile ahead of time for fast start-up (native images); Python 3.13 added an experimental JIT.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Benchmarking a JIT language with a single short run, before it has warmed up.',
      'Mixing types in hot JavaScript code (sometimes a number, sometimes a string), which causes deoptimisation.',
      'Thinking garbage collection means memory leaks are impossible: objects you keep referring to are never freed.',
      'Assuming manual memory management is always faster: bugs cost far more than a modern GC.'
    ],
    recap: [
      'A JIT interprets first, finds hot code and compiles it to machine code while running.',
      'JITs specialise on observed types and deoptimise when a guess breaks.',
      'Runtimes provide memory management, libraries, threads and error handling.',
      'Memory: manual, ownership, reference counting, tracing GC (generational, concurrent).',
      'Platforms mix ahead-of-time and JIT for start-up, memory, security and speed.'
    ],
    exercises: [
      {
        id: 'jit-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'How is memory freed?',
        instructions: '<p>Sort each language by its main way of freeing memory.</p>',
        buckets: ['Manual', 'Ownership checked by the compiler', 'Reference counting', 'Tracing garbage collector'],
        items: [
          { text: 'C', bucket: 'Manual', why: 'malloc and free.' },
          { text: 'Rust', bucket: 'Ownership checked by the compiler', why: 'The borrow checker.' },
          { text: 'Swift', bucket: 'Reference counting', why: 'ARC: automatic reference counting.' },
          { text: 'Java', bucket: 'Tracing garbage collector', why: 'The JVM\'s collectors.' },
          { text: 'JavaScript', bucket: 'Tracing garbage collector', why: 'V8 uses a generational collector.' },
          { text: 'Go', bucket: 'Tracing garbage collector', why: 'A concurrent collector.' }
        ],
        hint: 'Who decides when memory is freed: you, the compiler, a counter, or a collector?'
      },
      {
        id: 'jit-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Fair benchmarks',
        instructions: '<p>Ada times a Java function once and it takes 200 ms. Run 1,000 times in a loop, each call takes 3 ms. Why?</p>',
        options: [
          { text: 'At first the JVM interpreted it; after it got hot, the JIT compiled it to machine code', why: 'Warm-up.' },
          { text: 'The computer got faster', why: 'It did not.' },
          { text: 'The loop skips the function', why: 'It still runs.' },
          { text: 'Garbage collection made it faster', why: 'GC does not speed code up.' }
        ],
        answer: 0,
        hint: 'What changes inside the VM as a function runs many times?'
      },
      {
        id: 'jit-code',
        title: 'A hot-code counter',
        instructions: `<p>Write <code>makeJIT(threshold)</code> returning an object with <code>call(name, fn, ...args)</code>, which runs <code>fn(...args)</code> and counts calls per name. After a name has been called <code>threshold</code> times, the next calls count as <b>compiled</b>. Also give it <code>stats()</code> returning <code>{ interpreted, compiled, hot }</code>: how many calls ran each way, and a sorted list of hot names. Calls must still return the function\'s result.</p>`,
        starter: `function makeJIT(threshold) {
}

const vm = makeJIT(3);
for (let i = 0; i < 5; i++) vm.call('add', (a, b) => a + b, i, 1);
vm.call('greet', () => 'hi');
console.log(vm.stats());`,
        solution: `function makeJIT(threshold) {
  const counts = {};
  let interpreted = 0, compiled = 0;
  return {
    call(name, fn, ...args) {
      counts[name] = (counts[name] || 0) + 1;
      if (counts[name] > threshold) compiled++;
      else interpreted++;
      return fn(...args);
    },
    stats() {
      const hot = Object.keys(counts).filter((n) => counts[n] >= threshold).sort();
      return { interpreted, compiled, hot };
    }
  };
}

const vm = makeJIT(3);
for (let i = 0; i < 5; i++) vm.call('add', (a, b) => a + b, i, 1);
vm.call('greet', () => 'hi');
console.log(vm.stats());`,
        tests: `
          test('result', () => assertEqual(makeJIT(2).call('add', (a, b) => a + b, 2, 3), 5));
          test('counts', () => { const vm = makeJIT(3); for (let i = 0; i < 5; i++) vm.call('add', (a, b) => a + b, i, 1); vm.call('greet', () => 'hi'); const s = vm.stats(); assertEqual(s.interpreted + '/' + s.compiled, '4/2'); });
          test('hot list', () => { const vm = makeJIT(2); vm.call('b', () => 0); vm.call('b', () => 0); vm.call('a', () => 0); vm.call('a', () => 0); vm.call('c', () => 0); assertEqual(vm.stats().hot.join(), 'a,b'); });
          test('threshold 0 compiles at once', () => { const vm = makeJIT(0); vm.call('x', () => 1); assertEqual(vm.stats().compiled, 1); });
        `,
        hint: 'Keep a count per name. A call is "compiled" when the count, including this call, is above the threshold.'
      }
    ],
    quiz: [
      { q: 'A JIT compiler compiles code…', options: ['Before the program is shipped', 'While the program runs, focusing on hot code', 'Only on servers', 'Never'], answer: 1, explain: 'Just in time.' },
      { q: 'What is deoptimisation?', options: ['Deleting the program', 'Throwing away fast compiled code when its assumptions stop holding and falling back to slower code', 'Turning off the GPU', 'Compressing files'], answer: 1, explain: 'For example, a number argument suddenly becomes a string.' },
      { q: 'A tracing garbage collector frees objects that…', options: ['Are oldest', 'Cannot be reached from any variable still in use', 'Are largest', 'Were created by other threads'], answer: 1, explain: 'Mark the reachable, sweep the rest.' },
      { q: 'Why can reference counting alone leak memory?', options: ['It is too fast', 'Objects that point to each other in a cycle never reach a count of 0', 'It only works on numbers', 'It needs a GPU'], answer: 1, explain: 'Python adds a cycle detector.' },
      { q: 'Why do most iOS apps not use a JIT?', options: ['iPhones are too slow', 'The platform forbids creating new machine code at run time for security', 'Swift has no compiler', 'Apple prefers interpreters'], answer: 1, explain: 'Apps are compiled ahead of time.' },
      { q: 'Which language checks memory safety with ownership at compile time instead of a garbage collector?', options: ['Java', 'Python', 'Rust', 'JavaScript'], answer: 2, explain: 'The borrow checker.' }
    ],
    project: {
      id: 'jit-project',
      title: 'Mark and sweep',
      instructions: `<p>Simulate a tracing garbage collector. The heap is an object mapping each object id to the list of ids it points to, for example <code>{ a: ['b'], b: [], c: ['a'], d: ['d'] }</code>. The <b>roots</b> are the ids held by variables in use. Write <code>collect(heap, roots)</code> returning <code>{ kept, freed }</code>: sorted arrays of ids that are reachable from the roots (following pointers any number of steps) and ids that are not. Self-references and cycles must not loop forever.</p>`,
      starter: `function collect(heap, roots) {
}

const heap = { a: ['b'], b: [], c: ['a'], d: ['d'], e: ['f'], f: ['e'] };
console.log(collect(heap, ['c']));`,
      solution: `function collect(heap, roots) {
  const marked = new Set();
  const stack = [...roots];
  while (stack.length) {
    const id = stack.pop();
    if (marked.has(id) || !(id in heap)) continue;
    marked.add(id);
    for (const next of heap[id]) stack.push(next);
  }
  const ids = Object.keys(heap).sort();
  return { kept: ids.filter((id) => marked.has(id)), freed: ids.filter((id) => !marked.has(id)) };
}

const heap = { a: ['b'], b: [], c: ['a'], d: ['d'], e: ['f'], f: ['e'] };
console.log(collect(heap, ['c']));`,
      tests: `
        const heap = { a: ['b'], b: [], c: ['a'], d: ['d'], e: ['f'], f: ['e'] };
        test('kept', () => assertEqual(collect(heap, ['c']).kept.join(), 'a,b,c'));
        test('freed includes cycles', () => assertEqual(collect(heap, ['c']).freed.join(), 'd,e,f'));
        test('a cycle reachable from a root is kept', () => assertEqual(collect(heap, ['e']).kept.join(), 'e,f'));
        test('no roots frees everything', () => assertEqual(collect(heap, []).freed.length, 6));
        test('several roots', () => assertEqual(collect(heap, ['b', 'd']).kept.join(), 'b,d'));
      `,
      hint: 'Mark with a stack (or recursion) and a Set of visited ids, so cycles stop. Then everything not marked is freed.'
    }
  });
})();
