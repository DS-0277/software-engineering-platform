window.LESSONS.push({
  id: 'iterators-generators',
  title: 'Iterators, Generators and using',
  summary: 'The Iterable protocol with types, generator functions and Generator<T, R, N>, lazy pipelines, and automatic clean-up with using and Symbol.dispose.',
  sections: [
    {
      heading: 'The iteration protocol',
      html: `
        <p><code>for...of</code>, spread <code>[...x]</code> and destructuring work on any <b>iterable</b>: an object with a <code>[Symbol.iterator]()</code> method that returns an <b>iterator</b>. An iterator has a <code>next()</code> method that returns <code>{ value, done }</code>.</p>
        <p>TypeScript describes this with three interfaces: <code>Iterable&lt;T&gt;</code>, <code>Iterator&lt;T&gt;</code> and <code>IteratorResult&lt;T&gt;</code>. Arrays, strings, Maps and Sets are all iterable.</p>`,
      examples: [
        {
          code: ts`class Countdown implements Iterable<number> {
  constructor(private from: number) {}

  [Symbol.iterator](): Iterator<number> {
    let current = this.from;
    return {
      next: (): IteratorResult<number> =>
        current > 0 ? { value: current--, done: false } : { value: undefined, done: true }
    };
  }
}

for (const n of new Countdown(3)) console.log(n);
console.log([...new Countdown(5)]);`,
          expect: '3\n2\n1\n[ 5, 4, 3, 2, 1 ]'
        }
      ]
    },
    {
      heading: 'Generators: iterators made easy',
      html: `
        <p>A <b>generator function</b> (<code>function*</code>) writes the same thing with <code>yield</code>. Each <code>yield</code> gives one value and pauses the function until the next one is asked for. Its return type is <code>Generator&lt;T&gt;</code>, which is also an <code>Iterable&lt;T&gt;</code>.</p>`,
      examples: [
        {
          code: ts`function* countdown(from: number): Generator<number> {
  for (let i = from; i > 0; i--) yield i;
}

function* idMaker(prefix: string): Generator<string, never> {
  let n = 1;
  while (true) yield prefix + n++;       // infinite: fine, values are made on demand
}

console.log([...countdown(3)]);
const ids = idMaker("user-");
console.log(ids.next().value, ids.next().value, ids.next().value);`,
          expect: '[ 3, 2, 1 ]\nuser-1 user-2 user-3'
        }
      ]
    },
    {
      heading: 'Generator<T, TReturn, TNext>',
      html: `
        <p>The full generator type has three parameters:</p>
        <ul>
          <li><code>T</code>: the type of values it <b>yields</b></li>
          <li><code>TReturn</code>: the type it <b>returns</b> at the end (the <code>value</code> when <code>done</code> is true)</li>
          <li><code>TNext</code>: the type you can <b>send in</b> with <code>next(x)</code>; it becomes the result of the <code>yield</code> expression</li>
        </ul>`,
      examples: [
        {
          code: ts`function* runningTotal(): Generator<number, string, number> {
  let total = 0;
  while (total < 100) {
    const added = yield total;       // added: number (from next(x))
    total += added;
  }
  return "limit reached at " + total;
}

const g = runningTotal();
g.next();                            // start: runs to the first yield
console.log(g.next(30).value);       // 30
console.log(g.next(50).value);       // 80
console.log(g.next(40));             // { value: 'limit reached at 120', done: true }`,
          expect: "30\n80\n{ value: 'limit reached at 120', done: true }"
        }
      ]
    },
    {
      heading: 'Lazy pipelines',
      html: `
        <p>Generic generator helpers can <b>map</b>, <b>filter</b> and <b>take</b> from any iterable lazily: nothing is computed until a value is needed, so they even work on infinite sequences. Types flow through each step.</p>`,
      examples: [
        {
          code: ts`function* naturals(): Generator<number> { let n = 1; while (true) yield n++; }

function* map<T, U>(items: Iterable<T>, fn: (x: T) => U): Generator<U> {
  for (const x of items) yield fn(x);
}
function* filter<T>(items: Iterable<T>, keep: (x: T) => boolean): Generator<T> {
  for (const x of items) if (keep(x)) yield x;
}
function* take<T>(items: Iterable<T>, n: number): Generator<T> {
  if (n <= 0) return;
  for (const x of items) { yield x; if (--n <= 0) return; }
}

const squares = map(naturals(), (n) => n * n);
const evenSquares = filter(squares, (n) => n % 2 === 0);
console.log([...take(evenSquares, 4)]);
const labels = [...take(map(naturals(), (n) => "#" + n), 3)];   // string[]
console.log(labels);`,
          expect: "[ 4, 16, 36, 64 ]\n[ '#1', '#2', '#3' ]"
        }
      ]
    },
    {
      heading: 'Clean-up with using',
      html: `
        <p>Resources like files, connections and locks must be released even when an error happens. Traditionally that is a <code>try/finally</code>. Modern JavaScript and TypeScript (5.2+) add <code>using</code>: a variable declared with <code>using</code> is <b>disposed automatically</b> when its block ends, by calling its <code>[Symbol.dispose]()</code> method. The type for such objects is <code>Disposable</code>; <code>await using</code> works with <code>AsyncDisposable</code>.</p>
        <p>Resources are disposed in reverse order, like a stack, and also when the block exits because of an error.</p>`,
      examples: [
        {
          code: ts`(Symbol as any).dispose ??= Symbol("Symbol.dispose");   // only for older browsers

function openFile(name: string): Disposable & { read(): string } {
  console.log("open", name);
  return {
    read: () => "contents of " + name,
    [Symbol.dispose]() { console.log("close", name); }
  };
}

function work(): void {
  using a = openFile("a.txt");
  using b = openFile("b.txt");
  console.log(a.read());
  throw new Error("something failed");
}

try { work(); } catch (e) { console.log("caught:", (e as Error).message); }`,
          expect: 'open a.txt\nopen b.txt\ncontents of a.txt\nclose b.txt\nclose a.txt\ncaught: something failed'
        }
      ],
      tip: 'Browsers and Node.js are still adding <code>Symbol.dispose</code>; TypeScript turns <code>using</code> into plain JavaScript, but the symbol must exist, hence the first line.'
    }
  ],
  mistakes: [
    'Spreading an infinite generator (<code>[...naturals()]</code>) never finishes. Always <code>take</code> first.',
    'Iterating a generator object twice: generators are single-use. Call the function again for a fresh one.',
    'Forgetting the first <code>next()</code> before sending values into a generator.',
    'Writing <code>Iterable</code> when you meant <code>Iterator</code> (the object with next).'
  ],
  recap: [
    'Iterable&lt;T&gt; has [Symbol.iterator](); Iterator&lt;T&gt; has next() returning IteratorResult&lt;T&gt;.',
    'function* with yield makes Generator&lt;T, TReturn, TNext&gt;.',
    'Generic generator helpers give lazy, typed pipelines (map, filter, take).',
    '<code>using x = ...</code> calls <code>x[Symbol.dispose]()</code> when the block ends, even on errors.'
  ],
  exercises: [
    {
      id: 'ig-range',
      title: 'A range generator',
      instructions: `<p>Write <code>range(start: number, end: number, step = 1): Generator&lt;number&gt;</code> that yields start, start + step, … while the number is less than end (or greater than end when step is negative). Throw <code>new RangeError("step cannot be 0")</code> for step 0.</p>`,
      starter: ts`function range(start: number, end: number, step = 1) {
  return [];
}`,
      hint: 'if (step === 0) throw ...; for (let i = start; step > 0 ? i < end : i > end; i += step) yield i;',
      solution: ts`function* range(start: number, end: number, step = 1): Generator<number> {
  if (step === 0) throw new RangeError("step cannot be 0");
  for (let i = start; step > 0 ? i < end : i > end; i += step) yield i;
}`,
      tests: ts`
// @check: range is a Generator<number>
typeIs<Equal<ReturnType<typeof range>, Generator<number>>>();
// @end
test('range', () => { assertEqual([...range(0, 5)], [0, 1, 2, 3, 4]); assertEqual([...range(0, 10, 3)], [0, 3, 6, 9]); assertEqual([...range(5, 0, -2)], [5, 3, 1]); });
test('step 0', () => assertThrows(() => [...range(0, 1, 0)], "step cannot be 0"));
`
    },
    {
      id: 'ig-chunk',
      title: 'Chunk any iterable',
      instructions: `<p>Write a generic generator <code>chunk&lt;T&gt;(items: Iterable&lt;T&gt;, size: number): Generator&lt;T[]&gt;</code> that yields arrays of up to <code>size</code> items. It must work on any iterable (a Set, a string, a generator).</p>`,
      starter: ts`function* chunk(items: any, size: number): Generator<any> {
}`,
      hint: 'let buf: T[] = []; for (const x of items) { buf.push(x); if (buf.length === size) { yield buf; buf = []; } } if (buf.length) yield buf;',
      solution: ts`function* chunk<T>(items: Iterable<T>, size: number): Generator<T[]> {
  let buf: T[] = [];
  for (const x of items) {
    buf.push(x);
    if (buf.length === size) {
      yield buf;
      buf = [];
    }
  }
  if (buf.length) yield buf;
}`,
      tests: ts`
// @check: chunk keeps the item type
const c = chunk("hello", 2);
typeIs<Equal<typeof c, Generator<string[]>>>();
// @end
test('chunk', () => { assertEqual([...c], [["h", "e"], ["l", "l"], ["o"]]); assertEqual([...chunk(new Set([1, 2, 3, 4]), 2)], [[1, 2], [3, 4]]); assertEqual([...chunk([], 3)], []); });
`
    },
    {
      id: 'ig-timer',
      title: 'A disposable timer',
      instructions: `<p>Write <code>timer(label: string, log: string[]): Disposable</code>. Creating it pushes <code>"start " + label</code>; disposing it pushes <code>"end " + label</code>. Then <code>measured</code> (given) logs both automatically with <code>using</code>.</p>`,
      starter: ts`(Symbol as any).dispose ??= Symbol("Symbol.dispose");

function timer(label: string, log: string[]) {
  log.push("start " + label);
}

function measured(log: string[]): number {
  using t = timer("sum", log);
  log.push("working");
  return 1 + 2;
}`,
      hint: 'return { [Symbol.dispose]() { log.push("end " + label); } };',
      solution: ts`(Symbol as any).dispose ??= Symbol("Symbol.dispose");

function timer(label: string, log: string[]): Disposable {
  log.push("start " + label);
  return {
    [Symbol.dispose]() {
      log.push("end " + label);
    }
  };
}

function measured(log: string[]): number {
  using t = timer("sum", log);
  log.push("working");
  return 1 + 2;
}`,
      tests: ts`
test('disposed after return', () => { const log: string[] = []; assertEqual(measured(log), 3); assertEqual(log, ["start sum", "working", "end sum"]); });
`
    }
  ],
  quiz: [
    {
      q: 'What makes an object usable in for...of?',
      options: ['A length property', 'A [Symbol.iterator]() method', 'Being an array', 'A next() method on the object itself'],
      answer: 1,
      explain: 'for...of asks for an iterator via Symbol.iterator.'
    },
    {
      q: 'In <code>Generator&lt;string, number, boolean&gt;</code>, what is number?',
      options: ['The yielded type', 'The return type', 'The type sent with next()', 'The index type'],
      answer: 1,
      explain: 'T, TReturn, TNext.'
    },
    {
      q: 'Why can a generator describe an infinite sequence?',
      options: ['It uses a lot of memory', 'Values are produced only when asked for', 'TypeScript limits it', 'It cannot'],
      answer: 1,
      explain: 'Generators are lazy.'
    },
    {
      q: 'When is a <code>using</code> variable disposed?',
      options: ['Never automatically', 'When its block ends, even if an error is thrown', 'When garbage collected', 'At the end of the program'],
      answer: 1,
      explain: 'Like try/finally, written once.'
    }
  ],
  project: {
    id: 'ig-log',
    title: 'Project: A lazy log analyzer',
    instructions: `<p>Process log lines lazily with typed generators.</p>
      <ol>
        <li><code>type Level = "INFO" | "WARN" | "ERROR"</code>; <code>type Entry = { time: string; level: Level; message: string }</code>.</li>
        <li><code>parse(lines: Iterable&lt;string&gt;): Generator&lt;Entry&gt;</code>: each line looks like <code>"10:00 ERROR Disk full"</code>; skip lines that do not have a valid level.</li>
        <li><code>where&lt;T&gt;(items: Iterable&lt;T&gt;, keep: (x: T) =&gt; boolean): Generator&lt;T&gt;</code> and <code>first&lt;T&gt;(items: Iterable&lt;T&gt;, n: number): T[]</code>.</li>
        <li><code>countBy(entries: Iterable&lt;Entry&gt;): Record&lt;Level, number&gt;</code>.</li>
      </ol>
      <p>A test checks that <code>first(parse(...), 1)</code> stops reading early.</p>`,
    starter: ts`type Level = "INFO" | "WARN" | "ERROR";
`,
    hint: 'parse: const [time, level, ...rest] = line.split(" "); if (level === "INFO" || level === "WARN" || level === "ERROR") yield { time, level, message: rest.join(" ") };',
    solution: ts`type Level = "INFO" | "WARN" | "ERROR";
type Entry = { time: string; level: Level; message: string };

const LEVELS: readonly string[] = ["INFO", "WARN", "ERROR"];
function isLevel(x: string): x is Level {
  return LEVELS.includes(x);
}

function* parse(lines: Iterable<string>): Generator<Entry> {
  for (const line of lines) {
    const [time, level, ...rest] = line.trim().split(" ");
    if (time && level && isLevel(level)) yield { time, level, message: rest.join(" ") };
  }
}

function* where<T>(items: Iterable<T>, keep: (x: T) => boolean): Generator<T> {
  for (const x of items) if (keep(x)) yield x;
}

function first<T>(items: Iterable<T>, n: number): T[] {
  const out: T[] = [];
  if (n <= 0) return out;
  for (const x of items) {
    out.push(x);
    if (out.length >= n) break;
  }
  return out;
}

function countBy(entries: Iterable<Entry>): Record<Level, number> {
  const counts: Record<Level, number> = { INFO: 0, WARN: 0, ERROR: 0 };
  for (const e of entries) counts[e.level]++;
  return counts;
}`,
    tests: ts`
const LINES = ["10:00 INFO Started", "10:01 WARN Disk 80%", "garbage", "10:02 ERROR Disk full", "10:03 DEBUG x", "10:04 ERROR Crash now"];
// @check: parse gives entries
const p = parse(LINES);
typeIs<Equal<typeof p, Generator<Entry>>>();
// @end
test('parse', () => assertEqual([...parse(LINES)].length, 4));
test('errors', () => assertEqual(first(where(parse(LINES), (e) => e.level === "ERROR"), 5).map((e) => e.message), ["Disk full", "Crash now"]));
test('countBy', () => assertEqual(countBy(parse(LINES)), { INFO: 1, WARN: 1, ERROR: 2 }));
test('lazy', () => {
  let read = 0;
  function* source() { for (const l of LINES) { read++; yield l; } }
  first(parse(source()), 1);
  assertEqual(read, 1);
});
`,
    stretch: [
      'Make an async version that reads lines from an <code>AsyncIterable&lt;string&gt;</code>.',
      'Add <code>groupBy</code> that collects messages per level.'
    ]
  }
});
