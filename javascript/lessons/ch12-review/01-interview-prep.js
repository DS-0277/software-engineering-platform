window.LESSONS.push({
  id: 'interview-prep',
  title: 'JavaScript Interview Prep',
  summary: 'The JavaScript questions interviewers love: predicting output (event loop, closures, this, hoisting, coercion), building bind, curry, Promise.all and new yourself, and explaining how the language works.',
  sections: [
    {
      heading: 'What JavaScript interviews test',
      html: `
        <p>A JavaScript interview usually has three parts, and this course has covered all of them:</p>
        <ol>
          <li><b>"What does this print?"</b> Short snippets about the event loop, closures, <code>this</code>, hoisting and coercion. They check that you know how the language really behaves.</li>
          <li><b>"Build it yourself."</b> Write a small piece of the language or a common library from scratch: <code>bind</code>, <code>Promise.all</code>, debounce, deep equality, an event emitter.</li>
          <li><b>"Talk me through it."</b> Explain a concept out loud: prototypes, the difference between <code>==</code> and <code>===</code>, what a closure keeps alive, how modules load.</li>
        </ol>
        <p>The method is the same each time: say what you expect, explain <b>why</b> with the rule behind it, then check edge cases (<code>null</code>, <code>undefined</code>, <code>NaN</code>, empty arrays, an async error).</p>`,
      tip: 'Think out loud. Naming the rule ("var is function-scoped, so the closures share one binding") earns more than a lucky guess.'
    },
    {
      heading: 'What does this print?',
      html: `
        <p>Almost every "predict the output" question is one of five rules:</p>
        <table class="tbl">
          <tr><th>Topic</th><th>The rule</th></tr>
          <tr><td>Event loop</td><td>All synchronous code, then every microtask (promise callbacks, code after <code>await</code>), then one macrotask (a timer, an event), then microtasks again.</td></tr>
          <tr><td>Closures in loops</td><td><code>let</code> gives each iteration its own binding; <code>var</code> shares one for the whole function.</td></tr>
          <tr><td><code>this</code></td><td>Set by the call: <code>obj.f()</code> gives <code>obj</code>; a bare <code>f()</code> gives <code>undefined</code> in strict code; arrows keep the <code>this</code> of where they were written; <code>new</code> gives the new object.</td></tr>
          <tr><td>Hoisting</td><td>Function declarations are hoisted whole; <code>var</code> is hoisted as <code>undefined</code>; <code>let</code>, <code>const</code> and <code>class</code> are in the temporal dead zone until their line runs.</td></tr>
          <tr><td>Coercion</td><td><code>+</code> with a string joins strings; other maths operators convert to numbers; <code>==</code> converts, <code>===</code> never does; <code>NaN</code> equals nothing, not even itself.</td></tr>
        </table>`,
      examples: [
        {
          code: `console.log("1 sync");
setTimeout(() => console.log("5 timeout"), 0);
Promise.resolve().then(() => console.log("3 microtask"));
queueMicrotask(() => console.log("4 microtask"));
console.log("2 sync");

for (var i = 0; i < 3; i++) setTimeout(() => console.log("var:", i));
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let:", j));`
        },
        {
          code: `"use strict";
const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
  incLater() { return [1, 2].map(() => this.inc()); },   // arrow: this is counter
};
console.log(counter.inc());
console.log(counter.incLater());
const loose = counter.inc;
try { loose(); } catch (e) { console.log("bare call:", e.constructor.name); }
console.log(counter.inc.call({ count: 41 }));`
        }
      ]
    },
    {
      heading: 'Build it yourself: bind, curry and debounce',
      html: `
        <p>"Write your own" questions check that you understand what a built-in really does. The trick is usually a closure that remembers something, plus <code>apply</code> or <code>call</code> to control <code>this</code>.</p>`,
      examples: [
        {
          code: `function myBind(fn, thisArg, ...preset) {
  return function (...later) {
    return fn.apply(thisArg, [...preset, ...later]);
  };
}

function curry(fn) {
  return function curried(...args) {
    return args.length >= fn.length
      ? fn.apply(this, args)
      : (...more) => curried.apply(this, [...args, ...more]);
  };
}

const greet = function (greeting, mark) { return greeting + ", " + this.name + mark; };
console.log(myBind(greet, { name: "Ada" }, "Hello")("!"));

const add3 = curry((a, b, c) => a + b + c);
console.log(add3(1)(2)(3), add3(1, 2)(3), add3(1)(2, 3));`
        }
      ]
    },
    {
      heading: 'Talk me through it: prototypes and new',
      html: `
        <p>A favourite "explain" question: what does <code>new</code> actually do? Four steps: make an empty object, link its prototype to <code>Fn.prototype</code>, run <code>Fn</code> with <code>this</code> set to the object, and return the object (unless <code>Fn</code> returned an object of its own). Writing it shows you understand prototypes, <code>this</code> and classes at once.</p>`,
      examples: [
        {
          code: `function myNew(Fn, ...args) {
  const obj = Object.create(Fn.prototype);      // 1 and 2
  const result = Fn.apply(obj, args);            // 3
  return result !== null && typeof result === "object" ? result : obj;   // 4
}

function Point(x, y) { this.x = x; this.y = y; }
Point.prototype.len = function () { return Math.hypot(this.x, this.y); };

const p = myNew(Point, 3, 4);
console.log(p.len(), p instanceof Point, Object.getPrototypeOf(p) === Point.prototype);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ip-deep-equal',
      title: 'Deep equality',
      instructions: `<p><code>===</code> compares objects by reference. Write <code>deepEqual(a, b)</code> that compares by value:</p>
        <ul>
          <li>Primitives are equal if <code>Object.is</code> says so, except that <code>0</code> and <code>-0</code> count as equal. (So <code>NaN</code> equals <code>NaN</code>.)</li>
          <li>Arrays are equal if they have the same length and equal items in order. An array never equals a plain object.</li>
          <li>Plain objects are equal if they have the same own keys (in any order) with equal values.</li>
          <li>Nesting can be any depth.</li>
        </ul>`,
      starter: `function deepEqual(a, b) {

}`,
      hint: 'If either is not an object (or is null), return a === b || (a !== a && b !== b). If Array.isArray differs, false. Compare Object.keys lengths, then every key with recursion.',
      solution: `function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) {
    return Number.isNaN(a) && Number.isNaN(b);
  }
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k]));
}`,
      tests: `
        test('primitives', () => assertEqual([deepEqual(1, 1), deepEqual('a', 'b'), deepEqual(null, undefined)], [true, false, false]));
        test('NaN and -0', () => assertEqual([deepEqual(NaN, NaN), deepEqual(0, -0)], [true, true]));
        test('arrays', () => assertEqual([deepEqual([1, [2, 3]], [1, [2, 3]]), deepEqual([1, 2], [2, 1]), deepEqual([1], [1, 1])], [true, false, false]));
        test('objects, any key order', () => assert(deepEqual({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 })));
        test('missing or extra keys', () => assertEqual([deepEqual({ a: 1 }, { a: 1, b: 2 }), deepEqual({ a: undefined }, { b: undefined })], [false, false]));
        test('array is not an object', () => assertEqual(deepEqual([1], { 0: 1 }), false));
        test('null vs object', () => assertEqual(deepEqual(null, {}), false));
      `
    },
    {
      id: 'ip-debounce',
      title: 'Write your own debounce',
      instructions: `<p>Write <code>debounce(fn, ms)</code>. It returns a new function that waits until it has not been called for <code>ms</code> milliseconds, then calls <code>fn</code> once with the <b>latest</b> arguments and the same <code>this</code> the wrapper was called with. Also give the returned function a <code>cancel()</code> method that drops a pending call.</p>`,
      starter: `function debounce(fn, ms) {

}`,
      hint: 'Keep let timer in a closure. In the wrapper: clearTimeout(timer); timer = setTimeout(() => fn.apply(this, args), ms). Use a normal function (not an arrow) for the wrapper so this is the caller\'s, and an arrow inside setTimeout.',
      solution: `function debounce(fn, ms) {
  let timer = null;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn.apply(this, args);
    }, ms);
  }
  debounced.cancel = () => { clearTimeout(timer); timer = null; };
  return debounced;
}`,
      tests: `
        const wait = (ms) => new Promise((r) => setTimeout(r, ms));
        test('calls once with the latest arguments', async () => {
          const calls = []; const d = debounce((x) => calls.push(x), 30);
          d(1); d(2); d(3);
          assertEqual(calls, []);
          await wait(60);
          assertEqual(calls, [3]);
        });
        test('keeps this', async () => {
          const obj = { n: 7, seen: null, f: null };
          obj.f = debounce(function () { obj.seen = this.n; }, 10);
          obj.f();
          await wait(40);
          assertEqual(obj.seen, 7);
        });
        test('cancel drops the pending call', async () => {
          let count = 0; const d = debounce(() => count++, 20);
          d(); d.cancel();
          await wait(50);
          assertEqual(count, 0);
        });
        test('separate bursts call twice', async () => {
          let count = 0; const d = debounce(() => count++, 15);
          d(); await wait(40); d(); await wait(40);
          assertEqual(count, 2);
        });
      `
    },
    {
      id: 'ip-promise-all',
      title: 'Write your own Promise.all',
      instructions: `<p>Write <code>promiseAll(items)</code> that behaves like <code>Promise.all</code>: it resolves with all results <b>in the original order</b> (even if later ones finish first), rejects as soon as any one rejects, treats plain values as already resolved, and resolves to <code>[]</code> for an empty list. Do not call <code>Promise.all</code>.</p>`,
      starter: `function promiseAll(items) {

}`,
      hint: 'return new Promise((resolve, reject) => { ... }). Keep a results array and a counter. Promise.resolve(item).then((v) => { results[i] = v; if (++done === items.length) resolve(results); }, reject).',
      solution: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const results = new Array(items.length);
    let done = 0;
    if (items.length === 0) resolve(results);
    items.forEach((item, i) => {
      Promise.resolve(item).then((value) => {
        results[i] = value;
        done++;
        if (done === items.length) resolve(results);
      }, reject);
    });
  });
}`,
      tests: `
        const later = (v, ms) => new Promise((r) => setTimeout(() => r(v), ms));
        test('keeps order', async () => assertEqual(await promiseAll([later('a', 30), later('b', 10), 'c']), ['a', 'b', 'c']));
        test('empty', async () => assertEqual(await promiseAll([]), []));
        test('rejects on first failure', async () => { await assertRejects(() => promiseAll([later(1, 50), Promise.reject(new Error('boom'))])); });
        test('does not use Promise.all', () => assert(!/Promise\\.all\\b/.test(source), 'Build it without Promise.all'));
      `
    }
  ],
  mistakes: [
    'Guessing an output without naming the rule behind it.',
    'Forgetting that code after <code>await</code> runs later, as a microtask.',
    'Using an arrow function where you need the caller\'s <code>this</code> (or a normal function where you need the outer one).',
    'Comparing objects with <code>===</code> and expecting a value comparison.',
    'Skipping edge cases: <code>NaN</code>, <code>-0</code>, <code>null</code>, empty input, a rejected promise.'
  ],
  recap: [
    'Order of events: synchronous code, all microtasks, then one macrotask.',
    '<code>let</code> makes a binding per loop iteration; <code>var</code> shares one.',
    '<code>this</code> is set by the call; arrows borrow it from where they were written.',
    '"Build it yourself" answers are closures plus <code>apply</code>/<code>call</code>.',
    '<code>new</code> = create, link the prototype, run with this, return the object.'
  ],
  project: {
    id: 'ip-project',
    title: 'Project: An event emitter',
    instructions: `<p>Node's <code>EventEmitter</code> and the browser's <code>addEventListener</code> are built on the same idea, and "write one" is a classic JavaScript interview task. Write <code>class Emitter</code>:</p>
      <ul>
        <li><code>on(name, fn)</code> adds a listener and returns a function that removes it again.</li>
        <li><code>off(name, fn)</code> removes that listener (one copy, if it was added twice).</li>
        <li><code>once(name, fn)</code> adds a listener that removes itself after its first call. <code>off(name, fn)</code> with the original <code>fn</code> must also remove it before it runs.</li>
        <li><code>emit(name, ...args)</code> calls the listeners in the order they were added, with <code>this</code> set to the emitter, and returns <code>true</code> if there were any listeners. Removing a listener during an emit must not skip the others in that emit.</li>
        <li><code>listenerCount(name)</code> returns how many listeners an event has.</li>
      </ul>`,
    starter: `class Emitter {
  on(name, fn) {

  }

  off(name, fn) {

  }

  once(name, fn) {

  }

  emit(name, ...args) {

  }

  listenerCount(name) {

  }
}`,
    hint: 'Store a Map from name to an array of listeners. For once, add a wrapper and remember the original on it (wrapper.original = fn) so off can find it. In emit, loop over a copy of the array: [...list].',
    solution: `class Emitter {
  #events = new Map();

  on(name, fn) {
    if (!this.#events.has(name)) this.#events.set(name, []);
    this.#events.get(name).push(fn);
    return () => this.off(name, fn);
  }

  off(name, fn) {
    const list = this.#events.get(name);
    if (!list) return;
    const i = list.findIndex((l) => l === fn || l.original === fn);
    if (i !== -1) list.splice(i, 1);
  }

  once(name, fn) {
    const wrapper = (...args) => {
      this.off(name, wrapper);
      fn.apply(this, args);
    };
    wrapper.original = fn;
    return this.on(name, wrapper);
  }

  emit(name, ...args) {
    const list = this.#events.get(name);
    if (!list || list.length === 0) return false;
    for (const fn of [...list]) fn.apply(this, args);
    return true;
  }

  listenerCount(name) {
    return this.#events.get(name)?.length ?? 0;
  }
}`,
    tests: `
      test('on and emit, in order, with arguments', () => { const e = new Emitter(); const log = []; e.on('x', (a, b) => log.push('1:' + a + b)); e.on('x', (a) => log.push('2:' + a)); assertEqual(e.emit('x', 'p', 'q'), true); assertEqual(log, ['1:pq', '2:p']); });
      test('emit with no listeners returns false', () => assertEqual(new Emitter().emit('nothing'), false));
      test('this is the emitter', () => { const e = new Emitter(); let seen = null; e.on('x', function () { seen = this; }); e.emit('x'); assert(seen === e, 'this should be the emitter'); });
      test('on returns an unsubscribe function', () => { const e = new Emitter(); let n = 0; const stop = e.on('x', () => n++); e.emit('x'); stop(); e.emit('x'); assertEqual(n, 1); });
      test('off removes one copy', () => { const e = new Emitter(); let n = 0; const f = () => n++; e.on('x', f); e.on('x', f); e.off('x', f); e.emit('x'); assertEqual([n, e.listenerCount('x')], [1, 1]); });
      test('once fires once', () => { const e = new Emitter(); let n = 0; e.once('x', () => n++); e.emit('x'); e.emit('x'); assertEqual([n, e.listenerCount('x')], [1, 0]); });
      test('off with the original removes a once listener', () => { const e = new Emitter(); let n = 0; const f = () => n++; e.once('x', f); e.off('x', f); e.emit('x'); assertEqual(n, 0); });
      test('removing during emit skips nobody', () => { const e = new Emitter(); const log = []; e.once('x', () => log.push('a')); e.on('x', () => log.push('b')); e.emit('x'); assertEqual(log, ['a', 'b']); });
    `
  },
  quiz: [
    { q: 'What prints first: a <code>setTimeout(…, 0)</code> callback or a resolved promise\'s <code>.then</code> callback?', options: ['setTimeout', 'The promise callback (a microtask)', 'They run together', 'It is random'], answer: 1, explain: 'All microtasks run before the next macrotask.' },
    { q: '<code>for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));</code> prints...', options: ['0 1 2', '3 3 3', '2 2 2', 'Nothing'], answer: 1, explain: 'var shares one binding; the timers run after the loop ends.' },
    { q: 'Inside an arrow function, <code>this</code> is...', options: ['Always the global object', 'The this of the code where the arrow was written', 'The object before the dot', 'Always undefined'], answer: 1, explain: 'Arrows have no this of their own.' },
    { q: 'What does <code>1 + "2" - 1</code> give?', options: ['"121"', '11', '2', 'NaN'], answer: 1, explain: '"12" from string joining, then - converts back to a number: 11.' },
    { q: 'Which is NOT one of the steps of <code>new Fn()</code>?', options: ['Create an empty object', 'Link its prototype to Fn.prototype', 'Copy every method from Fn.prototype into the object', 'Run Fn with this set to the object'], answer: 2, explain: 'Methods are found through the prototype link, not copied.' }
  ]
});
