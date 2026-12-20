(function () {
  window.LESSONS.push({
    id: 'stack-and-heap',
    title: 'How Programs Use Memory: Stack, Heap and Leaks',
    summary: 'The layout of a process\'s memory (code, data, heap and stack), how the stack grows and shrinks with function calls and what a stack overflow is, the heap and allocating memory, manual memory management versus garbage collection and ownership, and memory leaks: what they are and how to spot them.',
    sections: [
      {
        heading: 'A process\'s memory map',
        html: `
          <p>Inside its private virtual address space (lesson 3), every running program has the same basic regions:</p>
          <table class="tbl">
            <tr><th>Region</th><th>Holds</th></tr>
            <tr><td><b>Code</b> (text)</td><td>The machine instructions. Read-only and executable; shared between copies of the program.</td></tr>
            <tr><td><b>Data</b></td><td>Global variables and constants that exist for the whole run.</td></tr>
            <tr><td><b>Heap</b></td><td>Memory requested while the program runs: objects, arrays, strings, images. Grows as needed.</td></tr>
            <tr><td><b>Stack</b></td><td>The local variables and return addresses of the functions currently running. One stack per thread.</td></tr>
          </table>
          <p>Between the heap and the stack lies a huge unused gap of virtual addresses, which costs nothing until pages are actually touched.</p>`
      },
      {
        heading: 'The stack',
        html: `
          <p>When a function is called, the CPU pushes a <b>stack frame</b> holding its arguments, local variables and the address to return to. When the function returns, the frame is popped. It is like a stack of plates: last in, first out.</p>
          <ul>
            <li>It is extremely fast: allocating a frame just moves one register, the <b>stack pointer</b>.</li>
            <li>It is cleaned up automatically when functions return.</li>
            <li>It is small: typically 1 to 8 MB per thread.</li>
          </ul>
          <p>Recursion that never stops keeps pushing frames until the stack runs out: a <b>stack overflow</b>. In JavaScript you see <code>RangeError: Maximum call stack size exceeded</code>.</p>`,
        examples: [
          {
            code: `function depth(n) {
  try { return depth(n + 1); } catch (e) { return n; }   // keep calling until the stack is full
}
console.log('This JavaScript engine allows about', depth(0).toLocaleString(), 'nested calls');

function factorial(n) { return n <= 1 ? 1 : n * factorial(n - 1); }   // 5 frames for factorial(5)
console.log('5! =', factorial(5));`
          }
        ]
      },
      {
        heading: 'The heap',
        html: `
          <p>Data whose size is not known in advance, or that must outlive the function that created it, goes on the <b>heap</b>. In C a program calls <code>malloc</code> to ask for bytes and <code>free</code> to give them back; in JavaScript, Python or Java, every <code>new</code> object, array or string is placed on the heap for you.</p>
          <p>A <b>memory allocator</b> (part of the language runtime) keeps track of which heap areas are in use, and asks the OS for more pages when it runs out. Heap allocation is slower than the stack and can leave gaps (<b>fragmentation</b>), but it is flexible and can grow to gigabytes.</p>`
      },
      {
        heading: 'Who frees the memory?',
        html: `
          <table class="tbl">
            <tr><th>Approach</th><th>Languages</th><th>Trade-off</th></tr>
            <tr><td><b>Manual</b>: the programmer calls free</td><td>C, older C++</td><td>Fast and predictable, but forgetting causes leaks, and freeing too early causes crashes and security holes ("use after free").</td></tr>
            <tr><td><b>Garbage collection</b>: the runtime finds objects nothing refers to and frees them</td><td>JavaScript, Python, Java, C#, Go</td><td>Safe and easy, at the cost of some CPU time, extra memory and occasional pauses.</td></tr>
            <tr><td><b>Ownership and reference counting</b>: freed automatically when the last owner is done</td><td>Rust, Swift, modern C++</td><td>Safe without a collector, but the rules take learning.</td></tr>
          </table>
          <p>A garbage collector starts from the <b>roots</b> (global variables and everything on the stacks), follows every reference, and marks what it can reach. Anything unmarked is garbage and its memory is reused.</p>`
      },
      {
        heading: 'Memory leaks',
        html: `
          <p>A <b>memory leak</b> is memory a program no longer needs but never releases, so its usage grows and grows. Garbage-collected languages leak too, whenever something reachable keeps holding on to old data:</p>
          <ul>
            <li>A cache or list that only ever grows.</li>
            <li>Event listeners or timers that are never removed and keep their objects alive.</li>
            <li>A web page that keeps references to elements it has removed.</li>
          </ul>
          <p>Symptoms: an app's memory in Task Manager or Activity Monitor climbs steadily the longer it runs, until the system slows down or the app crashes. Restarting it "fixes" it for a while. Browser DevTools (Chapter 14) have a Memory panel with heap snapshots to find what is holding on.</p>`
      }
    ],
    mistakes: [
      'Thinking garbage collection makes leaks impossible: anything still referenced is kept.',
      'Putting huge data in local variables of deeply recursive functions: it can overflow the stack.',
      'Confusing the program\'s "heap" with the heap data structure: they share a name only.',
      'Thinking memory use that rises once and then stays flat is a leak: steady, endless growth is the sign.'
    ],
    recap: [
      'A process has code, data, heap and stack regions in its virtual address space.',
      'The stack holds function frames; it is fast, automatic and small; endless recursion overflows it.',
      'The heap holds dynamically sized and long-lived data, managed by an allocator.',
      'Memory is freed manually (C), by garbage collection (JS, Python, Java) or by ownership (Rust, Swift).',
      'A leak is memory kept but no longer needed; it shows as memory use that grows without limit.'
    ],
    exercises: [
      {
        id: 'heap-sort',
        kind: 'scenario',
        type: 'sort',
        title: 'Stack or heap?',
        instructions: '<p>Where does each piece of data live (in a typical language runtime)?</p>',
        buckets: ['Stack', 'Heap', 'Code'],
        items: [
          { text: 'The return address of the function now running', bucket: 'Stack', why: 'Part of its stack frame.' },
          { text: 'A 10 MB image loaded by a photo app', bucket: 'Heap', why: 'Large and long-lived.' },
          { text: 'The machine instructions of the program', bucket: 'Code', why: 'The read-only text region.' },
          { text: 'A small loop counter in a C function', bucket: 'Stack', why: 'A local variable.' },
          { text: 'A JavaScript array that grows as users are added', bucket: 'Heap', why: 'Objects and arrays live on the heap.' }
        ],
        hint: 'Function bookkeeping, dynamic data, or instructions?'
      },
      {
        id: 'heap-choice',
        kind: 'scenario',
        type: 'choice',
        title: 'Spot the leak',
        instructions: `<p>A web app's memory grows by about 2 MB every time a user opens and closes a dialog. The dialog code does this when it opens:</p>
          <pre class="code-block">window.addEventListener('resize', () => dialog.layout());</pre>
          <p>What is the most likely leak?</p>`,
        options: [
          { text: 'The resize listener is never removed, so it keeps each closed dialog (and everything it references) alive', why: 'Yes. The window holds the listener, the listener holds the dialog: still reachable, never collected.' },
          { text: 'JavaScript has no garbage collector', why: 'It does; but reachable objects are kept.' },
          { text: 'The stack is too small', why: 'That would cause a stack overflow, not slow growth.' },
          { text: 'Resizing the window uses swap', why: 'Unrelated.' }
        ],
        answer: 0,
        hint: 'What still refers to the old dialogs?'
      },
      {
        id: 'heap-code',
        title: 'Mark and sweep',
        instructions: `<p>Objects are given as a map from name to the list of names they reference, e.g. <code>{ a: ['b'], b: [], c: ['a'] }</code>. Write <code>reachable(heap, roots)</code> returning the set of names reachable from the <code>roots</code> array (sorted array), and <code>garbage(heap, roots)</code> returning the sorted names that are not reachable. References can form cycles.</p>`,
        starter: `function reachable(heap, roots) {
}

function garbage(heap, roots) {
}

const heap = { app: ['user', 'cache'], user: ['photo'], cache: [], photo: [], oldDialog: ['bigImage'], bigImage: [], x: ['y'], y: ['x'] };
console.log(reachable(heap, ['app']), garbage(heap, ['app']));`,
        solution: `function reachable(heap, roots) {
  const marked = new Set(), todo = [...roots];
  while (todo.length) {
    const n = todo.pop();
    if (marked.has(n)) continue;          // handles cycles
    marked.add(n);
    for (const ref of heap[n] || []) todo.push(ref);
  }
  return [...marked].sort();
}

function garbage(heap, roots) {
  const live = new Set(reachable(heap, roots));
  return Object.keys(heap).filter((k) => !live.has(k)).sort();
}

const heap = { app: ['user', 'cache'], user: ['photo'], cache: [], photo: [], oldDialog: ['bigImage'], bigImage: [], x: ['y'], y: ['x'] };
console.log(reachable(heap, ['app']), garbage(heap, ['app']));`,
        tests: `
          const heap = { app: ['user', 'cache'], user: ['photo'], cache: [], photo: [], oldDialog: ['bigImage'], bigImage: [], x: ['y'], y: ['x'] };
          test('reachable', () => assertEqual(reachable(heap, ['app']).join(), 'app,cache,photo,user'));
          test('garbage includes a cycle', () => assertEqual(garbage(heap, ['app']).join(), 'bigImage,oldDialog,x,y'));
          test('a leak: a root still points at the old dialog', () => assertEqual(garbage(heap, ['app', 'oldDialog']).join(), 'x,y'));
          test('cycle reachable from a root', () => assertEqual(reachable(heap, ['x']).join(), 'x,y'));
        `,
        hint: 'Use a Set for marked names and an array as a to-do list; skip names already marked so cycles stop.'
      }
    ],
    quiz: [
      { q: 'What lives on the stack?', options: ['Function frames: local variables and return addresses', 'Every object ever created', 'Files on disk', 'The operating system'], answer: 0, explain: 'One stack per thread.' },
      { q: 'A stack overflow usually comes from…', options: ['Recursion that never stops', 'Too many files', 'A full SSD', 'Too much RAM'], answer: 0, explain: 'Frames pile up until the stack runs out.' },
      { q: 'Which language uses garbage collection?', options: ['JavaScript', 'C', 'Assembly', 'None of them'], answer: 0, explain: 'Also Python, Java, C#, Go.' },
      { q: 'A garbage collector frees objects that…', options: ['Cannot be reached from any root', 'Are the oldest', 'Are the largest', 'Were created first'], answer: 0, explain: 'Mark from roots, sweep the rest.' },
      { q: 'A memory leak shows up as…', options: ['Memory use that keeps growing the longer the app runs', 'A sudden crash at start-up', 'A faster app', 'High CPU temperature'], answer: 0, explain: 'Restarting resets it.' },
      { q: '"Use after free" is a bug in…', options: ['Manual memory management', 'Garbage-collected code only', 'The GPU', 'The file system'], answer: 0, explain: 'A common source of security holes in C and C++.' }
    ],
    project: {
      id: 'heap-project',
      title: 'A tiny heap allocator',
      instructions: `<p>Write <code>makeHeap(size)</code> that manages a heap of <code>size</code> bytes and returns:</p>
        <ul>
          <li><code>alloc(n)</code>: find the <b>first</b> free gap of at least <code>n</code> bytes (lowest address first), reserve it, and return its start address; return <code>null</code> if no gap is big enough (even if the total free space is enough: fragmentation).</li>
          <li><code>free(addr)</code>: release the block that starts at <code>addr</code>; throw an error if no block starts there (a "double free" or bad pointer).</li>
          <li><code>stats()</code>: <code>{ used, free, largestGap }</code>.</li>
        </ul>
        <p>Tip: keep a list of used blocks <code>{ start, size }</code> sorted by start; the gaps are the spaces between them.</p>`,
      starter: `function makeHeap(size) {
}

const h = makeHeap(100);
const a = h.alloc(30), b = h.alloc(30), c = h.alloc(30);
h.free(b);
console.log(a, b, c, h.stats(), h.alloc(40), h.alloc(20));`,
      solution: `function makeHeap(size) {
  const blocks = [];                         // used blocks, sorted by start
  function gaps() {
    const out = [];
    let at = 0;
    for (const b of blocks) { if (b.start > at) out.push({ start: at, size: b.start - at }); at = b.start + b.size; }
    if (at < size) out.push({ start: at, size: size - at });
    return out;
  }
  return {
    alloc(n) {
      const g = gaps().find((gap) => gap.size >= n);
      if (!g) return null;
      blocks.push({ start: g.start, size: n });
      blocks.sort((x, y) => x.start - y.start);
      return g.start;
    },
    free(addr) {
      const i = blocks.findIndex((b) => b.start === addr);
      if (i < 0) throw new Error('bad free at ' + addr);
      blocks.splice(i, 1);
    },
    stats() {
      const used = blocks.reduce((t, b) => t + b.size, 0);
      return { used, free: size - used, largestGap: Math.max(0, ...gaps().map((g) => g.size)) };
    }
  };
}

const h = makeHeap(100);
const a = h.alloc(30), b = h.alloc(30), c = h.alloc(30);
h.free(b);
console.log(a, b, c, h.stats(), h.alloc(40), h.alloc(20));`,
      tests: `
        test('first fit addresses', () => { const h = makeHeap(100); assertEqual([h.alloc(30), h.alloc(30), h.alloc(30)].join(), '0,30,60'); });
        test('out of space', () => { const h = makeHeap(100); h.alloc(60); assertEqual(h.alloc(50), null); });
        test('reuses a freed gap', () => { const h = makeHeap(100); h.alloc(30); const b = h.alloc(30); h.alloc(30); h.free(b); assertEqual(h.alloc(20), 30); });
        test('fragmentation', () => { const h = makeHeap(100); h.alloc(30); const b = h.alloc(30); h.alloc(30); h.free(b); const s = h.stats(); assertEqual(s.free, 40); assertEqual(s.largestGap, 30); assertEqual(h.alloc(40), null); });
        test('double free throws', () => { const h = makeHeap(10); const a = h.alloc(5); h.free(a); assertThrows(() => h.free(a)); });
        test('stats when full', () => { const h = makeHeap(10); h.alloc(10); assertEqual(JSON.stringify(h.stats()), JSON.stringify({ used: 10, free: 0, largestGap: 0 })); });
      `,
      hint: 'Compute the gaps from the sorted used blocks each time: before the first block, between blocks, and after the last.'
    }
  });
})();
