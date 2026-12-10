window.LESSONS.push({
  id: 'iterators-generators',
  title: 'Iterators & Generators',
  summary: 'How for...of really works, and functions that can pause and resume.',
  sections: [
    {
      heading: 'What is iterable?',
      html: `
        <p>Arrays, strings, Maps and Sets all work in a <code>for...of</code> loop, with spread <code>[...x]</code>, and with destructuring. They share a secret agreement: they are <b>iterable</b>. An iterable has a special method named <code>[Symbol.iterator]()</code> that returns an <b>iterator</b>: an object with a <code>next()</code> method. Each call to <code>next()</code> gives <code>{ value, done }</code>.</p>`,
      examples: [
        {
          code: `const it = [10, 20][Symbol.iterator]();

console.log(it.next());   // { value: 10, done: false }
console.log(it.next());   // { value: 20, done: false }
console.log(it.next());   // { value: undefined, done: true }

for (const ch of "hi") console.log(ch);   // strings are iterable
console.log([..."abc"]);`
        }
      ]
    },
    {
      heading: 'Making your own iterable',
      html: `
        <p>Give your object a <code>[Symbol.iterator]()</code> method and it works everywhere iterables do. Here is a countdown, written by hand:</p>`,
      examples: [
        {
          code: `const countdown = {
  from: 3,
  [Symbol.iterator]() {
    let n = this.from;
    return {
      next() {
        if (n > 0) return { value: n--, done: false };
        return { value: undefined, done: true };
      }
    };
  }
};

for (const n of countdown) console.log(n);
console.log([...countdown]);`
        }
      ]
    },
    {
      heading: 'Generators: functions that pause',
      html: `
        <p>Writing iterators by hand is long. A <b>generator function</b> (<code>function*</code>) makes it easy. Inside, <code>yield value</code> <b>pauses</b> the function and hands out a value. When asked again, it <b>resumes</b> right after the <code>yield</code>.</p>
        <p>Calling a generator function does not run it. It returns an iterator, and runs step by step as you ask for values.</p>`,
      examples: [
        {
          code: `function* countdown(from) {
  while (from > 0) {
    yield from;
    from--;
  }
}

console.log([...countdown(3)]);   // [3, 2, 1]

function* steps() {
  console.log("step 1");
  yield "a";
  console.log("step 2");
  yield "b";
}
const gen = steps();
console.log("created");   // nothing ran yet
console.log(gen.next());
console.log(gen.next());
console.log(gen.next());`
        }
      ]
    },
    {
      heading: 'Infinite and lazy sequences',
      html: `
        <p>Because a generator only computes the next value when asked, it can describe an <b>infinite</b> list without using infinite memory. This is called <b>lazy</b> evaluation. Just never spread an infinite generator, and stop the loop with <code>break</code> or take only what you need.</p>`,
      examples: [
        {
          code: `function* naturals() {
  let n = 1;
  while (true) yield n++;
}

function* take(count, iterable) {
  let i = 0;
  for (const value of iterable) {
    if (i++ >= count) return;
    yield value;
  }
}

console.log([...take(5, naturals())]);   // [1, 2, 3, 4, 5]`
        }
      ]
    },
    {
      heading: 'yield*, two-way talk, and async generators',
      html: `
        <ul>
          <li><code>yield* other</code> hands out everything from another iterable.</li>
          <li><code>gen.next(value)</code> sends a value <b>into</b> the generator: it becomes the result of the paused <code>yield</code>.</li>
          <li><code>async function*</code> with <code>for await (... of ...)</code> yields values over time. It is great for streams of data.</li>
        </ul>`,
      examples: [
        {
          code: `function* inner() { yield 1; yield 2; }
function* outer() { yield 0; yield* inner(); yield 3; }
console.log([...outer()]);        // [0, 1, 2, 3]

function* chat() {
  const name = yield "What is your name?";
  yield "Nice to meet you, " + name;
}
const g = chat();
console.log(g.next().value);
console.log(g.next("Ada").value);

async function* ticker() {
  for (let i = 1; i <= 3; i++) {
    await new Promise((r) => setTimeout(r, 100));
    yield i;
  }
}
for await (const t of ticker()) console.log("tick", t);`
        }
      ]
    }
  ],
  exercises: [
    {
      id: 'ig-range',
      title: 'A range generator',
      instructions: `<p>Finish the generator <code>range(start, end)</code>. It yields the numbers from <code>start</code> up to and including <code>end</code>. So <code>[...range(2, 5)]</code> is <code>[2, 3, 4, 5]</code>.</p>`,
      starter: `function* range(start, end) {

}`,
      hint: 'for (let i = start; i <= end; i++) { yield i; }',
      solution: `function* range(start, end) {
  for (let i = start; i <= end; i++) {
    yield i;
  }
}`,
      tests: `
        test('yields the numbers', () => assertEqual([...range(2, 5)], [2, 3, 4, 5]));
        test('single number', () => assertEqual([...range(7, 7)], [7]));
        test('empty when start is above end', () => assertEqual([...range(5, 1)], []));
        test('is a generator', () => assertEqual(typeof range(1, 2).next, 'function'));
      `
    },
    {
      id: 'ig-fib',
      title: 'Fibonacci forever',
      instructions: `<p>Write the generator <code>fibonacci()</code> that yields the Fibonacci numbers <b>forever</b>: 0, 1, 1, 2, 3, 5, 8... (each is the sum of the two before). Then write <code>firstN(n, iterable)</code> that returns an array of the first <code>n</code> values of any iterable (use a loop with <code>break</code>).</p>`,
      starter: `function* fibonacci() {

}

function firstN(n, iterable) {

}`,
      hint: 'fibonacci: let a = 0, b = 1; while (true) { yield a; [a, b] = [b, a + b]; } firstN: loop over iterable, push, and break (or return) when you have n.',
      solution: `function* fibonacci() {
  let a = 0;
  let b = 1;
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}

function firstN(n, iterable) {
  const result = [];
  if (n <= 0) return result;
  for (const value of iterable) {
    result.push(value);
    if (result.length === n) break;
  }
  return result;
}`,
      tests: `
        test('first 8 Fibonacci numbers', () => assertEqual(firstN(8, fibonacci()), [0, 1, 1, 2, 3, 5, 8, 13]));
        test('firstN of an array', () => assertEqual(firstN(2, [9, 8, 7]), [9, 8]));
        test('firstN of fewer items', () => assertEqual(firstN(5, [1, 2]), [1, 2]));
        test('firstN 0', () => assertEqual(firstN(0, fibonacci()), []));
      `
    },
    {
      id: 'ig-iterable',
      title: 'Make an object iterable',
      instructions: `<p>The class <code>Playlist</code> holds songs in <code>this.songs</code>. Make it <b>iterable</b> by adding a generator method <code>*[Symbol.iterator]()</code> that yields each song. Then <code>[...playlist]</code> and <code>for...of</code> work.</p>`,
      starter: `class Playlist {
  constructor(songs) {
    this.songs = songs;
  }

  // add the iterator here
}`,
      hint: '*[Symbol.iterator]() { for (const song of this.songs) { yield song; } }   (or: yield* this.songs;)',
      solution: `class Playlist {
  constructor(songs) {
    this.songs = songs;
  }

  *[Symbol.iterator]() {
    yield* this.songs;
  }
}`,
      tests: `
        test('spread works', () => assertEqual([...new Playlist(['a', 'b'])], ['a', 'b']));
        test('for...of works', () => { const seen = []; for (const s of new Playlist(['x', 'y'])) seen.push(s); assertEqual(seen, ['x', 'y']); });
        test('Array.from works', () => assertEqual(Array.from(new Playlist([1, 2, 3])), [1, 2, 3]));
        test('empty playlist', () => assertEqual([...new Playlist([])], []));
      `
    },
    {
      id: 'ig-lazy',
      title: 'Lazy map and filter',
      instructions: `<p>Write two generators that work on <b>any iterable</b> without building arrays: <code>lazyMap(iterable, fn)</code> yields <code>fn(item)</code> for each item, and <code>lazyFilter(iterable, fn)</code> yields only the items where <code>fn(item)</code> is true.</p>`,
      starter: `function* lazyMap(iterable, fn) {

}

function* lazyFilter(iterable, fn) {

}`,
      hint: 'for (const item of iterable) { yield fn(item); } and for filter: if (fn(item)) yield item;',
      solution: `function* lazyMap(iterable, fn) {
  for (const item of iterable) {
    yield fn(item);
  }
}

function* lazyFilter(iterable, fn) {
  for (const item of iterable) {
    if (fn(item)) {
      yield item;
    }
  }
}`,
      tests: `
        function* naturals() { let n = 1; while (true) yield n++; }
        test('lazyMap', () => assertEqual([...lazyMap([1, 2, 3], (n) => n * 2)], [2, 4, 6]));
        test('lazyFilter', () => assertEqual([...lazyFilter([1, 2, 3, 4], (n) => n % 2 === 0)], [2, 4]));
        test('they work with infinite sources', () => {
          const evensSquared = lazyMap(lazyFilter(naturals(), (n) => n % 2 === 0), (n) => n * n);
          const out = [];
          for (const v of evensSquared) { out.push(v); if (out.length === 3) break; }
          assertEqual(out, [4, 16, 36]);
        });
        test('results are lazy (iterators, not arrays)', () => assertEqual(Array.isArray(lazyMap([1], (x) => x)), false));
      `
    }
  ],
  mistakes: [
    'Spreading an infinite generator, <code>[...naturals()]</code>, which never finishes.',
    'Forgetting the <code>*</code> in <code>function*</code>, or using <code>yield</code> inside a normal function.',
    'Reusing a generator that is already finished. Once <code>done</code> is true it stays done. Call the function again for a fresh one.',
    'Calling the generator function and expecting its code to run immediately. It runs only when you ask for values.'
  ],
  recap: [
    'An <b>iterable</b> has <code>[Symbol.iterator]()</code> returning an iterator with <code>next()</code> giving <code>{ value, done }</code>. That powers <code>for...of</code>, spread, and destructuring.',
    '<code>function*</code> with <code>yield</code> makes iterators easily. They pause and resume, so they can be lazy and even infinite.',
    '<code>yield*</code> delegates to another iterable. <code>async function*</code> and <code>for await</code> handle values arriving over time.'
  ],
  quiz: [
    {
      q: 'What does <code>next()</code> return?',
      options: ['The next value only', '{ value, done }', 'A promise', 'An array'],
      answer: 1,
      explain: 'next() returns an object with the value and a done flag telling if the sequence has ended.'
    },
    {
      q: 'What does <code>yield</code> do inside a generator?',
      options: ['Ends the program', 'Pauses and hands out a value', 'Throws an error', 'Starts a new thread'],
      answer: 1,
      explain: 'yield pauses the generator and gives a value to the caller. It continues from there on the next next().'
    },
    {
      q: 'Which of these is NOT iterable by default?',
      options: ['Array', 'String', 'Set', 'Plain object { a: 1 }'],
      answer: 3,
      explain: 'Plain objects have no Symbol.iterator. Use Object.keys, Object.values or Object.entries to loop over them.'
    },
    {
      q: 'Why can a generator describe an infinite list?',
      options: ['It stores infinite memory', 'It only computes the next value when asked', 'It runs in parallel', 'It cannot'],
      answer: 1,
      explain: 'Values are made on demand (lazily), so nothing infinite is ever stored.'
    }
  ],
  project: {
    id: 'iterators-generators-project',
    title: 'Project: Lazy data pipeline',
    instructions: `<p>Build a tiny toolkit like the ones data libraries use. Every function works on <b>any iterable</b> and is <b>lazy</b> (written as a generator, no big arrays).</p>
      <ol>
        <li><code>take(n, iterable)</code>: yields at most <code>n</code> items.</li>
        <li><code>chunk(size, iterable)</code>: yields arrays of <code>size</code> items (the last one may be shorter). <code>[...chunk(2, [1,2,3,4,5])]</code> is <code>[[1,2],[3,4],[5]]</code>.</li>
        <li><code>zip(a, b)</code>: yields <code>[itemFromA, itemFromB]</code> pairs, stopping when the shorter one ends. (Tip: get iterators with <code>a[Symbol.iterator]()</code> and call <code>next()</code> yourself.)</li>
        <li><code>pipeline(iterable, ...steps)</code>: each step is a function that takes an iterable and returns an iterable. Return the result of applying them in order (it is itself lazy; do not collect into an array).</li>
      </ol>`,
    starter: `function* take(n, iterable) {

}

function* chunk(size, iterable) {

}

function* zip(a, b) {

}

function pipeline(iterable, ...steps) {

}`,
    hint: 'chunk: keep let batch = []; for each item push; when batch.length === size, yield batch and start a new one; after the loop yield the leftovers if any. zip: const ia = a[Symbol.iterator](), ib = b[Symbol.iterator](); loop: const x = ia.next(), y = ib.next(); if (x.done || y.done) return; yield [x.value, y.value];',
    solution: `function* take(n, iterable) {
  if (n <= 0) return;
  let count = 0;
  for (const item of iterable) {
    yield item;
    if (++count >= n) return;
  }
}

function* chunk(size, iterable) {
  let batch = [];
  for (const item of iterable) {
    batch.push(item);
    if (batch.length === size) {
      yield batch;
      batch = [];
    }
  }
  if (batch.length > 0) yield batch;
}

function* zip(a, b) {
  const ia = a[Symbol.iterator]();
  const ib = b[Symbol.iterator]();
  while (true) {
    const x = ia.next();
    const y = ib.next();
    if (x.done || y.done) return;
    yield [x.value, y.value];
  }
}

function pipeline(iterable, ...steps) {
  return steps.reduce((current, step) => step(current), iterable);
}`,
    tests: `
      function* naturals() { let n = 1; while (true) yield n++; }
      test('take', () => assertEqual([...take(3, naturals())], [1, 2, 3]));
      test('take 0', () => assertEqual([...take(0, naturals())], []));
      test('take more than available', () => assertEqual([...take(10, [1, 2])], [1, 2]));
      test('take does not pull extra items', () => { let pulled = 0; function* src() { while (true) { pulled++; yield pulled; } } [...take(2, src())]; assert(pulled <= 2, 'take should stop after n items (pulled ' + pulled + ').'); });
      test('chunk', () => assertEqual([...chunk(2, [1, 2, 3, 4, 5])], [[1, 2], [3, 4], [5]]));
      test('chunk of an exact multiple', () => assertEqual([...chunk(2, [1, 2, 3, 4])], [[1, 2], [3, 4]]));
      test('chunk of nothing', () => assertEqual([...chunk(3, [])], []));
      test('zip', () => assertEqual([...zip(['a', 'b', 'c'], [1, 2])], [['a', 1], ['b', 2]]));
      test('zip an infinite with a finite', () => assertEqual([...zip(naturals(), 'xy')], [[1, 'x'], [2, 'y']]));
      test('pipeline', () => assertEqual([...pipeline(naturals(), (it) => take(6, it), (it) => chunk(2, it))], [[1, 2], [3, 4], [5, 6]]));
      test('pipeline is lazy', () => { const result = pipeline(naturals(), (it) => take(3, it)); assertEqual(Array.isArray(result), false); });
    `,
    stretch: [
      'Add <code>lazyUnique(iterable)</code> that skips values it has already seen.',
      'Add <code>cycle(iterable)</code> that repeats the items forever.'
    ]
  }
});
