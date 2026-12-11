window.LESSONS.push({
  id: 'memory-gc',
  title: 'Memory & Garbage Collection',
  summary: 'Where values live, how JavaScript frees memory you no longer need, the common ways programs leak memory, and the weak collections that help avoid it.',
  sections: [
    {
      heading: 'Stack and heap',
      html: `
        <p>A running program uses two areas of memory:</p>
        <ul>
          <li>The <b>stack</b> holds call frames: each call's local variables and where to return to. It is small, fast and cleaned up automatically when a function returns.</li>
          <li>The <b>heap</b> is a big pool where objects, arrays, functions and closures' environments live. Things there stay as long as something still refers to them.</li>
        </ul>
        <p>You never free memory yourself in JavaScript. A <b>garbage collector</b> (GC) does it for you. Your job is to not hold on to things you no longer need.</p>`
    },
    {
      heading: 'Reachability: what the GC keeps',
      html: `
        <p>The garbage collector keeps every value that is <b>reachable</b>: you can get to it by following references from a <b>root</b>. Roots include global variables and the local variables of functions that are currently running.</p>
        <p>Modern engines use <b>mark-and-sweep</b>: start from the roots, <b>mark</b> everything you can reach by following references, then <b>sweep</b> (free) everything that was not marked. This handles cycles (two objects pointing at each other) naturally: if nothing outside reaches the pair, both are freed.</p>
        <p>Engines also split the heap by age ("generational" GC), because most objects die young. New objects are checked often and quickly; old survivors less often.</p>`,
      examples: [
        {
          code: `let user = { name: "Ada" };   // reachable through the variable user
let admin = user;               // two references to one object
user = null;                    // still reachable through admin
console.log(admin.name);
admin = null;                   // now unreachable: the GC may free it

function makePair() {
  const a = {}, b = {};
  a.friend = b; b.friend = a;   // a cycle
  return "done";
}
console.log(makePair());        // after returning, the cycle is unreachable and can be freed`
        }
      ]
    },
    {
      heading: 'Common memory leaks',
      html: `
        <p>A <b>leak</b> is memory that is still reachable even though the program will never use it again. In JavaScript they come from a few repeat offenders:</p>
        <ol>
          <li><b>Growing collections</b>: a cache, Map or array that is added to forever and never cleaned.</li>
          <li><b>Forgotten timers</b>: a <code>setInterval</code> whose callback keeps big data alive. Always <code>clearInterval</code>.</li>
          <li><b>Event listeners</b> that are never removed, especially on elements or objects that live a long time.</li>
          <li><b>Closures</b> that capture more than they need (a whole big object instead of one field).</li>
          <li><b>Detached DOM</b>: elements removed from the page but still stored in a variable or array.</li>
        </ol>`,
      examples: [
        {
          caption: 'A cache with a limit, so it can not grow forever:',
          code: `const cache = new Map();
const LIMIT = 3;
function remember(key, value) {
  if (cache.size >= LIMIT) {
    const oldest = cache.keys().next().value;   // Maps keep insertion order
    cache.delete(oldest);
  }
  cache.set(key, value);
}
["a", "b", "c", "d", "e"].forEach((k, i) => remember(k, i));
console.log([...cache.keys()]);   // only the 3 newest`
        }
      ]
    },
    {
      heading: 'WeakMap and WeakSet',
      html: `
        <p>A <b>WeakMap</b> is a Map whose keys must be objects and are held <b>weakly</b>: if the key object is not reachable from anywhere else, the entry can be collected. That makes WeakMaps perfect for attaching extra data to objects you do not own, without keeping those objects alive.</p>
        <p>The price: you can not list a WeakMap's keys or ask its size, because entries may vanish at any moment. <b>WeakSet</b> is the same idea for sets ("have I seen this object?").</p>`,
      examples: [
        {
          code: `const clickCounts = new WeakMap();
function trackClick(button) {
  clickCounts.set(button, (clickCounts.get(button) || 0) + 1);
}
let saveBtn = { id: "save" };
trackClick(saveBtn); trackClick(saveBtn);
console.log(clickCounts.get(saveBtn));   // 2
saveBtn = null;   // when the button object is gone, its count can be collected too

const seen = new WeakSet();
const order = { id: 7 };
seen.add(order);
console.log(seen.has(order), seen.has({ id: 7 }));   // true false`
        }
      ]
    },
    {
      heading: 'WeakRef and FinalizationRegistry',
      html: `
        <p><code>new WeakRef(obj)</code> holds an object without keeping it alive; <code>ref.deref()</code> gives the object back, or <code>undefined</code> if it was collected. <code>FinalizationRegistry</code> lets you run a callback some time after an object is collected.</p>
        <p>These are advanced tools with no timing guarantees: the GC runs whenever it wants, maybe never. Use them only for optional caches, never for program logic that must happen.</p>`,
      examples: [
        {
          code: `const big = { data: new Array(1000).fill("x") };
const ref = new WeakRef(big);
console.log(ref.deref() === big);   // true while big is still reachable
console.log(typeof WeakRef, typeof FinalizationRegistry);`
        }
      ],
      tip: 'To find real leaks, use the Memory panel in the browser dev tools: take a heap snapshot, use the app, take another, and compare what grew.'
    }
  ],
  exercises: [
    {
      id: 'mem-lru',
      title: 'A size-limited cache',
      instructions: `<p>Write <code>createCache(limit)</code> returning <code>{ get(key), set(key, value), size() }</code>. When adding a <b>new</b> key would go over the limit, delete the <b>oldest</b> key first. (A Map remembers insertion order: <code>map.keys().next().value</code> is the oldest.)</p>`,
      starter: `function createCache(limit) {

}`,
      hint: 'const map = new Map(); set(key, value) { if (!map.has(key) && map.size >= limit) map.delete(map.keys().next().value); map.set(key, value); }',
      solution: `function createCache(limit) {
  const map = new Map();
  return {
    get(key) { return map.get(key); },
    set(key, value) {
      if (!map.has(key) && map.size >= limit) map.delete(map.keys().next().value);
      map.set(key, value);
    },
    size() { return map.size; }
  };
}`,
      tests: `
        test('keeps at most limit items', () => { const c = createCache(2); c.set('a', 1); c.set('b', 2); c.set('c', 3); assertEqual(c.size(), 2); assertEqual(c.get('a'), undefined); assertEqual(c.get('c'), 3); });
        test('updating a key does not evict', () => { const c = createCache(2); c.set('a', 1); c.set('b', 2); c.set('a', 9); assertEqual(c.get('b'), 2); assertEqual(c.get('a'), 9); });
      `
    },
    {
      id: 'mem-weak',
      title: 'Private data with a WeakMap',
      instructions: `<p>Write <code>setSecret(obj, value)</code> and <code>getSecret(obj)</code> that store a secret for any object <b>without adding a property to it</b>. Use a WeakMap so objects can still be garbage collected.</p>`,
      starter: `// your WeakMap here

function setSecret(obj, value) {

}

function getSecret(obj) {

}`,
      hint: 'const secrets = new WeakMap(); setSecret: secrets.set(obj, value); getSecret: return secrets.get(obj);',
      solution: `const secrets = new WeakMap();

function setSecret(obj, value) {
  secrets.set(obj, value);
}

function getSecret(obj) {
  return secrets.get(obj);
}`,
      tests: `
        test('stores and reads', () => { const o = {}; setSecret(o, 42); assertEqual(getSecret(o), 42); });
        test('no property is added', () => { const o = {}; setSecret(o, 1); assertEqual(Object.keys(o), []); });
        test('different objects, different secrets', () => { const a = {}, b = {}; setSecret(a, 'x'); assertEqual(getSecret(b), undefined); });
        test('uses a WeakMap', () => assert(source.includes('WeakMap'), 'Use a WeakMap.'));
      `
    },
    {
      id: 'mem-timer',
      title: 'Stop the leaking timer',
      instructions: `<p><code>startPolling(onTick)</code> calls <code>onTick</code> every 100 ms forever. Change it to <b>return a stop function</b> that clears the interval, so callers can clean up.</p>`,
      starter: `function startPolling(onTick) {
  setInterval(onTick, 100);
}`,
      hint: 'const id = setInterval(onTick, 100); return () => clearInterval(id);',
      solution: `function startPolling(onTick) {
  const id = setInterval(onTick, 100);
  return () => clearInterval(id);
}`,
      tests: `
        test('ticks until stopped', async () => {
          let ticks = 0;
          const stop = startPolling(() => ticks++);
          await sleep(350);
          stop();
          const at = ticks;
          await sleep(500);
          assertEqual(at, 3);
          assertEqual(ticks, 3, 'It kept ticking after stop().');
        });
      `
    }
  ],
  mistakes: [
    'Caching everything in a Map with no limit.',
    'Starting intervals or listeners without a way to stop or remove them.',
    'Using a normal Map keyed by DOM elements or objects that come and go, instead of a WeakMap.',
    'Relying on WeakRef or FinalizationRegistry timing for important logic.'
  ],
  recap: [
    'Call frames live on the stack; objects live on the heap.',
    'The GC frees what is no longer reachable from the roots (mark-and-sweep), cycles included.',
    'Leaks are things still reachable but never used: endless caches, timers, listeners, detached DOM.',
    'WeakMap and WeakSet hold object keys weakly, so they do not keep them alive.'
  ],
  project: {
    id: 'mem-project',
    title: 'Project: An event bus that cleans up',
    instructions: `<p>Write <code>createBus()</code> with:</p>
      <ul>
        <li><code>on(name, fn)</code>: subscribe; it returns an <b>unsubscribe</b> function.</li>
        <li><code>emit(name, data)</code>: call every listener for that name with <code>data</code>.</li>
        <li><code>count(name)</code>: how many listeners that name has.</li>
      </ul>
      <p>When the last listener for a name unsubscribes, delete that name from the bus completely (so empty lists do not pile up).</p>`,
    starter: `function createBus() {

}`,
    hint: 'Use a Map from name to a Set of functions. In the unsubscribe function: set.delete(fn); if (set.size === 0) map.delete(name);',
    solution: `function createBus() {
  const listeners = new Map();
  return {
    on(name, fn) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(fn);
      return () => {
        const set = listeners.get(name);
        if (!set) return;
        set.delete(fn);
        if (set.size === 0) listeners.delete(name);
      };
    },
    emit(name, data) {
      for (const fn of listeners.get(name) || []) fn(data);
    },
    count(name) { return listeners.has(name) ? listeners.get(name).size : 0; },
    names() { return [...listeners.keys()]; }
  };
}`,
    tests: `
      test('emit calls listeners', () => { const bus = createBus(); const got = []; bus.on('msg', (d) => got.push(d)); bus.emit('msg', 1); bus.emit('msg', 2); assertEqual(got, [1, 2]); });
      test('unsubscribe stops calls', () => { const bus = createBus(); let n = 0; const off = bus.on('x', () => n++); bus.emit('x'); off(); bus.emit('x'); assertEqual(n, 1); });
      test('count goes back to 0', () => { const bus = createBus(); const off1 = bus.on('x', () => {}); const off2 = bus.on('x', () => {}); assertEqual(bus.count('x'), 2); off1(); off2(); assertEqual(bus.count('x'), 0); });
      test('unsubscribing twice is safe', () => { const bus = createBus(); const off = bus.on('x', () => {}); off(); off(); assertEqual(bus.count('x'), 0); });
    `,
    stretch: ['Add <code>once(name, fn)</code> that unsubscribes itself after the first call.']
  },
  quiz: [
    { q: 'When can the garbage collector free an object?', options: ['When you set it to null', 'When it is no longer reachable from any root', 'After 60 seconds', 'When the function that made it returns'], answer: 1, explain: 'Reachability is what counts.' },
    { q: 'Two objects point at each other, and nothing else points at them. What happens?', options: ['They leak forever', 'Mark-and-sweep frees both', 'An error is thrown', 'Only one is freed'], answer: 1, explain: 'Unreachable cycles are collected.' },
    { q: 'Why can you not get the size of a WeakMap?', options: ['It is a bug', 'Entries may disappear at any time', 'It is always 0', 'It is private'], answer: 1, explain: 'Collection can happen at any moment.' },
    { q: 'Which is a common leak?', options: ['A local variable', 'A setInterval that is never cleared', 'A const number', 'A pure function'], answer: 1, explain: 'Its callback (and what it captures) stays alive forever.' }
  ]
});
