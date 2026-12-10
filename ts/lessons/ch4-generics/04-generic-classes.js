window.LESSONS.push({
  id: 'generic-classes',
  title: 'Generic Classes and Interfaces',
  summary: 'Write containers that work for any type: generic interfaces, generic classes, and generic methods, plus how to build a typed event emitter.',
  sections: [
    {
      heading: 'Generic interfaces and type aliases',
      html: `
        <p>Types can take type parameters too. You have used them all along: <code>Array&lt;T&gt;</code>, <code>Promise&lt;T&gt;</code>, <code>Map&lt;K, V&gt;</code>. Writing your own is the same idea as a generic function: name the parameter after the type name, then use it inside.</p>`,
      examples: [
        {
          code: ts`interface Box<T> {
  value: T;
  map<U>(fn: (value: T) => U): Box<U>;
}

function box<T>(value: T): Box<T> {
  return { value, map: (fn) => box(fn(value)) };
}

type Pair<A, B = A> = [A, B];
const p: Pair<number> = [1, 2];

const result = box(" hello ").map((s) => s.trim()).map((s) => s.length);
console.log(result.value, p);`,
          expect: '5 [ 1, 2 ]'
        }
      ]
    },
    {
      heading: 'Generic classes',
      html: `
        <p>A generic class puts the type parameter after the class name. Each instance fixes T, either from an explicit argument <code>new Stack&lt;number&gt;()</code> or by inference from the constructor arguments.</p>`,
      examples: [
        {
          code: ts`class Stack<T> {
  private items: T[] = [];

  push(item: T): this {
    this.items.push(item);
    return this;
  }
  pop(): T | undefined {
    return this.items.pop();
  }
  peek(): T | undefined {
    return this.items[this.items.length - 1];
  }
  get size(): number {
    return this.items.length;
  }
}

const numbers = new Stack<number>().push(1).push(2).push(3);
console.log(numbers.pop(), numbers.size);
numbers.push("four");          // error: string is not a number`,
          expectError: true
        }
      ],
      tip: 'Static members cannot use the class\'s type parameter: there is one static side for all instances, whatever their T.'
    },
    {
      heading: 'Inference from the constructor',
      html: `
        <p>If the constructor takes a T, TypeScript infers it, just like a function call:</p>`,
      examples: [
        {
          code: ts`class Labeled<T> {
  constructor(public label: string, public value: T) {}
  describe(): string {
    return this.label + " = " + JSON.stringify(this.value);
  }
}

const a = new Labeled("size", 42);              // Labeled<number>
const b = new Labeled("tags", ["x", "y"]);      // Labeled<string[]>
console.log(a.describe());
console.log(b.describe(), b.value.join("+"));`,
          expect: 'size = 42\ntags = ["x","y"] x+y'
        }
      ]
    },
    {
      heading: 'Generic methods inside a generic class',
      html: `
        <p>Methods may add their own type parameters on top of the class's. A <code>map</code> method that turns a <code>List&lt;T&gt;</code> into a <code>List&lt;U&gt;</code> needs both: T from the class and U from the method.</p>`,
      examples: [
        {
          code: ts`class List<T> {
  constructor(private readonly items: T[]) {}

  map<U>(fn: (item: T) => U): List<U> {
    return new List(this.items.map(fn));
  }
  filter(fn: (item: T) => boolean): List<T> {
    return new List(this.items.filter(fn));
  }
  toArray(): T[] {
    return [...this.items];
  }
}

const lengths = new List(["a", "bbb", "cc"]).map((s) => s.length).filter((n) => n > 1);
console.log(lengths.toArray());`,
          expect: '[ 3, 2 ]'
        }
      ]
    },
    {
      heading: 'Constraints on classes',
      html: `
        <p>Class type parameters can be constrained the same way. A <code>Repository&lt;T extends { id: number }&gt;</code> works for any entity with an id, and the class body can rely on <code>item.id</code>.</p>`,
      examples: [
        {
          code: ts`class Repository<T extends { id: number }> {
  private rows = new Map<number, T>();
  save(item: T): void { this.rows.set(item.id, item); }
  find(id: number): T | undefined { return this.rows.get(id); }
  all(): T[] { return [...this.rows.values()]; }
}

type Note = { id: number; text: string };
const notes = new Repository<Note>();
notes.save({ id: 1, text: "Buy milk" });
notes.save({ id: 1, text: "Buy oat milk" });
console.log(notes.all().length, notes.find(1)?.text);`,
          expect: '1 Buy oat milk'
        }
      ]
    },
    {
      heading: 'A typed event emitter',
      html: `
        <p>A classic use of generics with <code>keyof</code>: an event emitter where an <b>event map</b> says which events exist and what data each one carries. Typos in event names and wrong payloads become compile errors.</p>
        <pre>type Events = { login: { user: string }; logout: undefined };
const bus = new Emitter&lt;Events&gt;();
bus.on("login", (data) =&gt; data.user);   // data is { user: string }</pre>`,
      examples: [
        {
          code: ts`class Emitter<E extends Record<string, unknown>> {
  private handlers: { [K in keyof E]?: ((data: E[K]) => void)[] } = {};

  on<K extends keyof E>(event: K, fn: (data: E[K]) => void): void {
    (this.handlers[event] ??= []).push(fn);
  }
  emit<K extends keyof E>(event: K, data: E[K]): void {
    for (const fn of this.handlers[event] ?? []) fn(data);
  }
}

type Events = { login: { user: string }; progress: number };
const bus = new Emitter<Events>();
bus.on("login", (d) => console.log("hello", d.user));
bus.on("progress", (p) => console.log(p * 100 + "%"));
bus.emit("login", { user: "Ada" });
bus.emit("progress", 0.5);
bus.emit("progres", 1);          // error: typo in the event name`,
          expectError: true
        }
      ],
      tip: '<code>{ [K in keyof E]?: ... }</code> is a <b>mapped type</b>. You will learn to write them in Chapter 5.'
    }
  ],
  mistakes: [
    'Using the class type parameter in a static member.',
    'Forgetting the method-level type parameter (<code>map&lt;U&gt;</code>) and returning <code>List&lt;any&gt;</code>.',
    'Creating <code>new Stack()</code> with no type argument and nothing to infer from: T becomes <code>unknown</code>.'
  ],
  recap: [
    'Interfaces, type aliases and classes can all take type parameters.',
    'Class T is fixed per instance, explicitly or inferred from the constructor.',
    'Methods can add their own type parameters (<code>map&lt;U&gt;</code>).',
    'Constrain class parameters with extends, just like functions.',
    'An event map type plus <code>K extends keyof E</code> gives a fully typed emitter.'
  ],
  exercises: [
    {
      id: 'gk-queue',
      title: 'A generic queue',
      instructions: `<p>Make <code>Queue</code> generic: <code>enqueue(item: T)</code>, <code>dequeue(): T | undefined</code> (first in, first out) and a <code>length</code> getter.</p>`,
      starter: ts`class Queue {
  private items: any[] = [];
  enqueue(item: any): void {}
  dequeue(): any { return undefined; }
  get length(): number { return 0; }
}`,
      hint: 'class Queue<T> { private items: T[] = []; ... dequeue uses this.items.shift() }',
      solution: ts`class Queue<T> {
  private items: T[] = [];
  enqueue(item: T): void { this.items.push(item); }
  dequeue(): T | undefined { return this.items.shift(); }
  get length(): number { return this.items.length; }
}`,
      tests: ts`
const q = new Queue<string>();
// @check: dequeue returns T | undefined
const d = q.dequeue();
typeIs<Equal<typeof d, string | undefined>>();
// @check: enqueue only takes T
// @ts-expect-error
q.enqueue(1);
// @end
test('fifo', () => { const q2 = new Queue<number>(); q2.enqueue(1); q2.enqueue(2); assertEqual(q2.dequeue(), 1); assertEqual(q2.length, 1); });
`
    },
    {
      id: 'gk-result',
      title: 'Generic Result type',
      instructions: `<p>Create <code>type Result&lt;T, E = string&gt;</code> as a union of <code>{ ok: true; value: T }</code> and <code>{ ok: false; error: E }</code>. Then write <code>parseNumber(text: string): Result&lt;number&gt;</code> that fails with <code>"not a number"</code> when <code>Number(text)</code> is NaN (or the trimmed text is empty).</p>`,
      starter: ts`type Result = any;

function parseNumber(text: string): Result {
  return { ok: true, value: Number(text) };
}`,
      hint: 'type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };',
      solution: ts`type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

function parseNumber(text: string): Result<number> {
  const n = Number(text);
  if (text.trim() === "" || Number.isNaN(n)) return { ok: false, error: "not a number" };
  return { ok: true, value: n };
}`,
      tests: ts`
// @check: Result is a union with a default error type
typeIs<Equal<Result<number>, { ok: true; value: number } | { ok: false; error: string }>>();
typeIs<Equal<Extract<Result<1, Error>, { ok: false }>["error"], Error>>();
// @end
test('parseNumber', () => {
  assertEqual(parseNumber("42"), { ok: true, value: 42 });
  assertEqual(parseNumber("4x"), { ok: false, error: "not a number" });
  assertEqual(parseNumber("  "), { ok: false, error: "not a number" });
});
`
    },
    {
      id: 'gk-pair-map',
      title: 'A generic method',
      instructions: `<p>Add a method <code>mapValues&lt;U&gt;(fn: (value: V) =&gt; U): Registry&lt;U&gt;</code> to the generic <code>Registry&lt;V&gt;</code> class. It returns a new registry with every value transformed and the same keys.</p>`,
      starter: ts`class Registry<V> {
  private entries = new Map<string, V>();
  set(key: string, value: V): this { this.entries.set(key, value); return this; }
  get(key: string): V | undefined { return this.entries.get(key); }
}`,
      hint: 'const next = new Registry<U>(); for (const [k, v] of this.entries) next.set(k, fn(v)); return next;',
      solution: ts`class Registry<V> {
  private entries = new Map<string, V>();
  set(key: string, value: V): this { this.entries.set(key, value); return this; }
  get(key: string): V | undefined { return this.entries.get(key); }
  mapValues<U>(fn: (value: V) => U): Registry<U> {
    const next = new Registry<U>();
    for (const [k, v] of this.entries) next.set(k, fn(v));
    return next;
  }
}`,
      tests: ts`
const prices = new Registry<number>().set("pen", 2).set("ink", 9);
// @check: mapValues changes the value type
const labels = prices.mapValues((p) => "$" + p);
typeIs<Equal<typeof labels, Registry<string>>>();
// @end
test('mapValues', () => { assertEqual(labels.get("ink"), "$9"); assertEqual(prices.get("ink"), 9); });
`
    }
  ],
  quiz: [
    {
      q: 'How is T chosen for <code>new Labeled("x", 5)</code> where the constructor takes <code>value: T</code>?',
      options: ['It is any', 'Inferred as number', 'You must write it', 'It is unknown'],
      answer: 1,
      explain: 'Constructor arguments drive inference just like function calls.'
    },
    {
      q: 'Can a static method use the class\'s type parameter T?',
      options: ['Yes', 'No: the static side is shared by all instances', 'Only if T has a default', 'Only in interfaces'],
      answer: 1,
      explain: 'Static members belong to the class itself, which has no single T.'
    },
    {
      q: 'Why does <code>List&lt;T&gt;.map</code> need its own <code>&lt;U&gt;</code>?',
      options: ['It does not', 'Because the result item type can differ from T', 'For speed', 'Because methods cannot see T'],
      answer: 1,
      explain: 'U is the new item type, chosen per call.'
    },
    {
      q: 'In a typed emitter, what does <code>E[K]</code> give for <code>on&lt;K extends keyof E&gt;</code>?',
      options: ['The event name', 'The payload type for that event', 'A function', 'unknown'],
      answer: 1,
      explain: 'Indexed access reads the payload type from the event map.'
    }
  ],
  project: {
    id: 'gk-collection',
    title: 'Project: A typed undo/redo history',
    instructions: `<p>Build <code>class History&lt;T&gt;</code> that keeps a timeline of states:</p>
      <ul>
        <li><code>constructor(initial: T)</code>; <code>get current(): T</code></li>
        <li><code>push(state: T): void</code>: records a new state and clears the redo list</li>
        <li><code>undo(): T</code> and <code>redo(): T</code>: move back or forward if possible and return the current state (unchanged when nothing to undo/redo)</li>
        <li><code>get canUndo(): boolean</code>, <code>get canRedo(): boolean</code></li>
        <li><code>map&lt;U&gt;(fn: (state: T) =&gt; U): U[]</code>: apply fn to every past and current state, oldest first (not the redo states)</li>
      </ul>`,
    starter: ts`class History {
}
`,
    hint: 'Keep private past: T[] (current is the last item) and private future: T[]. undo moves the last of past into future, if past.length > 1.',
    solution: ts`class History<T> {
  private past: T[];
  private future: T[] = [];

  constructor(initial: T) {
    this.past = [initial];
  }
  get current(): T {
    return this.past[this.past.length - 1];
  }
  get canUndo(): boolean {
    return this.past.length > 1;
  }
  get canRedo(): boolean {
    return this.future.length > 0;
  }
  push(state: T): void {
    this.past.push(state);
    this.future = [];
  }
  undo(): T {
    if (this.canUndo) this.future.push(this.past.pop() as T);
    return this.current;
  }
  redo(): T {
    const next = this.future.pop();
    if (next !== undefined) this.past.push(next);
    return this.current;
  }
  map<U>(fn: (state: T) => U): U[] {
    return this.past.map(fn);
  }
}`,
    tests: ts`
const h = new History({ text: "" });
// @check: current keeps the state type
typeIs<Equal<typeof h.current, { text: string }>>();
// @check: push only takes T
() => {
  // @ts-expect-error
  h.push("plain text");
};
// @check: map changes the item type
const lens = h.map((s) => s.text.length);
typeIs<Equal<typeof lens, number[]>>();
// @end
test('push and undo', () => {
  const x = new History(0);
  x.push(1); x.push(2);
  assertEqual(x.undo(), 1);
  assertEqual(x.undo(), 0);
  assertEqual(x.undo(), 0);
  assertEqual(x.canUndo, false);
});
test('redo and clearing', () => {
  const x = new History("a");
  x.push("b"); x.undo();
  assertEqual(x.canRedo, true);
  assertEqual(x.redo(), "b");
  x.undo(); x.push("c");
  assertEqual(x.canRedo, false);
  assertEqual(x.map((s) => s.toUpperCase()), ["A", "C"]);
});
`,
    stretch: [
      'Add a <code>limit</code> constructor option that drops the oldest states when the history grows too long.',
      'Make <code>History</code> emit "change" events using the typed <code>Emitter</code> from this lesson.'
    ]
  }
});
