window.LESSONS.push({
  id: 'async-ts',
  title: 'Typed Async Code',
  summary: 'Promise<T>, async functions, typing data from fetch, Promise.all with tuples, timeouts and retries as generic helpers, and async iteration.',
  sections: [
    {
      heading: 'Promise<T>',
      html: `
        <p>A promise is a value that arrives later. Its type says <b>what</b> arrives: <code>Promise&lt;number&gt;</code> will give a number. <code>await</code> unwraps it, so <code>await</code> on a <code>Promise&lt;number&gt;</code> gives a <code>number</code>.</p>
        <p>An <code>async</code> function <b>always</b> returns a promise. If its body returns a <code>string</code>, its return type is <code>Promise&lt;string&gt;</code>. Writing the return type yourself documents the function and catches mistakes.</p>
        <p>(Timers in this course run on a pretend clock, so waiting is instant.)</p>`,
      examples: [
        {
          code: ts`function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function loadName(id: number): Promise<string> {
  await delay(500);
  return id === 1 ? "Ada" : "Unknown";
}

const pending = loadName(1);        // Promise<string>
const name = await pending;         // string
console.log(name.toUpperCase());`,
          expect: 'ADA'
        },
        {
          code: ts`async function count(): Promise<number> {
  return "three";          // error: string is not number
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Forgotten await',
      html: `
        <p>A classic bug is forgetting <code>await</code>. TypeScript catches most of them because a <code>Promise&lt;User&gt;</code> does not have a <code>name</code> property:</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string };
async function getUser(): Promise<User> {
  return { id: 1, name: "Ada" };
}

async function greet(): Promise<string> {
  const user = getUser();          // forgot await
  return "Hello " + user.name;     // error: name does not exist on Promise<User>
}`,
          expectError: true
        }
      ],
      tip: 'In real projects, the linter rule <code>no-floating-promises</code> also catches promises that are created and never awaited.'
    },
    {
      heading: 'Typing data from fetch',
      html: `
        <p><code>response.json()</code> returns <code>Promise&lt;any&gt;</code>: TypeScript cannot know what a server sends. Two honest options:</p>
        <ol>
          <li><b>Validate</b> it (the safest; see the runtime validation lesson).</li>
          <li>Treat it as <code>unknown</code> and narrow, or state the expected type in <b>one</b> place, a small typed wrapper, so the rest of the code is typed.</li>
        </ol>
        <p>The course's pretend server at <code>https://api.example.com</code> has <code>/users</code>, <code>/users/1</code>, <code>/todos</code>, <code>/error</code> (500) and <code>/fail</code> (network error).</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; city: string };

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return (await res.json()) as T;     // the one place we trust the server
}

const users = await getJson<User[]>("https://api.example.com/users");
console.log(users.map((u) => u.name).join(", "));
const one = await getJson<User>("https://api.example.com/users/2");
console.log(one.city);`,
          expect: 'Ada Lovelace, Alan Turing, Grace Hopper\nManchester'
        }
      ]
    },
    {
      heading: 'Running things in parallel',
      html: `
        <p><code>Promise.all</code> keeps the <b>position</b> of each type: give it a tuple of different promises and you get a tuple of results with the right type in each slot. <code>Promise.allSettled</code> gives a result object per promise, a discriminated union on <code>status</code>. <code>Promise.race</code> and <code>Promise.any</code> give the union of the possible results.</p>`,
      examples: [
        {
          code: ts`const wait = <T,>(ms: number, value: T) => new Promise<T>((r) => setTimeout(() => r(value), ms));

const [n, s, flags] = await Promise.all([wait(300, 42), wait(100, "hi"), wait(200, [true, false])]);
console.log(n.toFixed(1), s.toUpperCase(), flags.length);   // number, string, boolean[]

const results = await Promise.allSettled([wait(50, "ok"), Promise.reject(new Error("nope"))]);
for (const r of results) {
  if (r.status === "fulfilled") console.log("value:", r.value);
  else console.log("reason:", (r.reason as Error).message);
}`,
          expect: '42.0 HI 2\nvalue: ok\nreason: nope'
        }
      ],
      tip: 'The <code>&lt;T,&gt;</code> with a comma is only needed for arrow functions in .tsx files; in .ts files <code>&lt;T&gt;</code> works too.'
    },
    {
      heading: 'Generic async helpers',
      html: `
        <p>Generics shine for async helpers that wrap <b>any</b> async work and keep its result type: a timeout, a retry, a cache.</p>`,
      examples: [
        {
          code: ts`function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timed out after " + ms + "ms")), ms);
    work.then(
      (value) => { clearTimeout(timer); resolve(value); },
      (error) => { clearTimeout(timer); reject(error); }
    );
  });
}

async function retry<T>(fn: () => Promise<T>, attempts: number): Promise<T> {
  let lastError: unknown;
  for (let i = 1; i <= attempts; i++) {
    try { return await fn(); } catch (e) { lastError = e; console.log("attempt", i, "failed"); }
  }
  throw lastError;
}

const slow = fetch("https://api.example.com/slow").then((r) => r.json());
try { await withTimeout(slow, 1000); } catch (e) { console.log((e as Error).message); }

let calls = 0;
const value = await retry(async () => { calls++; if (calls < 3) throw new Error("flaky"); return calls * 10; }, 5);
console.log("got", value);`,
          expect: 'Timed out after 1000ms\nattempt 1 failed\nattempt 2 failed\ngot 30'
        }
      ]
    },
    {
      heading: 'Async iteration',
      html: `
        <p>An <code>async function*</code> (async generator) produces values over time. Its type is <code>AsyncGenerator&lt;T&gt;</code>, and <code>for await...of</code> reads it. This is great for paging through an API one page at a time.</p>`,
      examples: [
        {
          code: ts`async function* pages(total: number, size: number): AsyncGenerator<number[]> {
  for (let start = 1; start <= total; start += size) {
    await new Promise((r) => setTimeout(r, 100));     // pretend network
    const page: number[] = [];
    for (let i = start; i < start + size && i <= total; i++) page.push(i);
    yield page;
  }
}

for await (const page of pages(7, 3)) {
  console.log("page", page);
}`,
          expect: 'page [ 1, 2, 3 ]\npage [ 4, 5, 6 ]\npage [ 7 ]'
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting <code>await</code>; you then hold a Promise, not the value.',
    'Trusting <code>res.json()</code> blindly all over the code. Wrap it in one typed function, or validate it.',
    'Giving an async function a non-Promise return type (<code>async function f(): number</code> is an error).',
    'Running independent requests one after another instead of with <code>Promise.all</code>.'
  ],
  recap: [
    '<code>Promise&lt;T&gt;</code> is a T that arrives later; await unwraps it.',
    'An async function returns <code>Promise&lt;ReturnValue&gt;</code>.',
    '<code>res.json()</code> is <code>any</code>: put the trust (or validation) in one place.',
    'Promise.all keeps tuple positions; allSettled gives a union on status.',
    'Generic helpers like <code>withTimeout&lt;T&gt;</code> and <code>retry&lt;T&gt;</code> keep result types.',
    'async generators + <code>for await</code> stream values.'
  ],
  exercises: [
    {
      id: 'as-fix',
      title: 'Fix the async types',
      instructions: `<p><code>totalPrice</code> has the wrong return type and is missing an <code>await</code>. Fix both so it returns the sum of the prices.</p>`,
      starter: ts`type Item = { name: string; price: number };

async function loadCart(): Promise<Item[]> {
  return [{ name: "Pen", price: 2 }, { name: "Ink", price: 9 }];
}

async function totalPrice(): number {
  const items = loadCart();
  return items.reduce((sum, item) => sum + item.price, 0);
}`,
      hint: 'async function totalPrice(): Promise<number> { const items = await loadCart(); ... }',
      solution: ts`type Item = { name: string; price: number };

async function loadCart(): Promise<Item[]> {
  return [{ name: "Pen", price: 2 }, { name: "Ink", price: 9 }];
}

async function totalPrice(): Promise<number> {
  const items = await loadCart();
  return items.reduce((sum, item) => sum + item.price, 0);
}`,
      tests: ts`
// @check: returns Promise<number>
typeIs<Equal<ReturnType<typeof totalPrice>, Promise<number>>>();
// @end
test('total', async () => assertEqual(await totalPrice(), 11));
`
    },
    {
      id: 'as-users',
      title: 'Load users in parallel',
      instructions: `<p>Write <code>loadUsers(ids: number[]): Promise&lt;User[]&gt;</code> that fetches <code>https://api.example.com/users/{id}</code> for every id <b>in parallel</b> and returns them in the same order. If any response is not ok, reject with <code>new Error("User " + id + " not found")</code>.</p>`,
      starter: ts`type User = { id: number; name: string; city: string };

async function loadUsers(ids: number[]): Promise<User[]> {
  return [];
}`,
      hint: 'return Promise.all(ids.map(async (id) => { const res = await fetch(...); if (!res.ok) throw ...; return (await res.json()) as User; }));',
      solution: ts`type User = { id: number; name: string; city: string };

async function loadUsers(ids: number[]): Promise<User[]> {
  return Promise.all(
    ids.map(async (id) => {
      const res = await fetch("https://api.example.com/users/" + id);
      if (!res.ok) throw new Error("User " + id + " not found");
      return (await res.json()) as User;
    })
  );
}`,
      tests: ts`
test('order', async () => assertEqual((await loadUsers([3, 1])).map((u) => u.name), ["Grace Hopper", "Ada Lovelace"]));
test('parallel', async () => { const t0 = Date.now(); await loadUsers([1, 2, 3]); assert(Date.now() - t0 < 250, 'Fetch the users at the same time with Promise.all.'); });
test('missing user', async () => { await assertRejects(loadUsers([1, 9]), "User 9 not found"); });
`
    },
    {
      id: 'as-first',
      title: 'First successful result',
      instructions: `<p>Write <code>firstOk&lt;T&gt;(tasks: (() =&gt; Promise&lt;T&gt;)[]): Promise&lt;T | undefined&gt;</code> that runs the tasks <b>one after another</b> and returns the first result that does not throw, or <code>undefined</code> if all fail.</p>`,
      starter: ts`async function firstOk(tasks: (() => Promise<any>)[]): Promise<any> {
  return undefined;
}`,
      hint: 'for (const task of tasks) { try { return await task(); } catch { /* next */ } } return undefined;',
      solution: ts`async function firstOk<T>(tasks: (() => Promise<T>)[]): Promise<T | undefined> {
  for (const task of tasks) {
    try {
      return await task();
    } catch {
      // try the next one
    }
  }
  return undefined;
}`,
      tests: ts`
const fail = async (): Promise<number> => { throw new Error("x"); };
// @check: keeps T
const p = firstOk([fail, async () => 7]);
typeIs<Equal<typeof p, Promise<number | undefined>>>();
// @end
test('first ok', async () => assertEqual(await p, 7));
test('all fail', async () => assertEqual(await firstOk([fail, fail]), undefined));
test('stops early', async () => { let ran = 0; await firstOk([async () => { ran++; return 1; }, async () => { ran++; return 2; }]); assertEqual(ran, 1); });
`
    }
  ],
  quiz: [
    {
      q: 'What is the return type of <code>async function f() { return 5; }</code>?',
      options: ['number', 'Promise<number>', 'Promise<void>', 'any'],
      answer: 1,
      explain: 'Async functions always return a promise of their return value.'
    },
    {
      q: 'What type does <code>res.json()</code> give?',
      options: ['unknown', 'Promise<any>', 'object', 'Promise<JSON>'],
      answer: 1,
      explain: 'The DOM types say Promise<any>, so you must add the type or validate.'
    },
    {
      q: 'What is the type of <code>await Promise.all([p1, p2])</code> where p1: Promise&lt;number&gt;, p2: Promise&lt;string&gt;?',
      options: ['(number | string)[]', '[number, string]', 'any[]', 'Promise<[number, string]>'],
      answer: 1,
      explain: 'Promise.all keeps each position\'s type.'
    },
    {
      q: 'How do you read values from an AsyncGenerator?',
      options: ['for...in', 'for await...of', '.map()', 'Promise.all only'],
      answer: 1,
      explain: 'for await...of awaits each value.'
    }
  ],
  project: {
    id: 'as-dashboard',
    title: 'Project: A typed dashboard loader',
    instructions: `<p>Load a small dashboard from the pretend API.</p>
      <ol>
        <li>Types: <code>User = { id: number; name: string; city: string }</code>, <code>Todo = { id: number; title: string; done: boolean }</code>.</li>
        <li><code>getJson&lt;T&gt;(path: string): Promise&lt;T&gt;</code>: fetches <code>"https://api.example.com" + path</code>, throws <code>new Error("HTTP " + status)</code> when not ok.</li>
        <li><code>loadDashboard(): Promise&lt;Dashboard&gt;</code> where <code>Dashboard = { users: number; cities: string[]; openTodos: string[] }</code>: load <code>/users</code> and <code>/todos</code> <b>in parallel</b>; cities sorted A–Z; openTodos are titles of todos not done.</li>
        <li><code>safeLoad(): Promise&lt;{ ok: true; data: Dashboard } | { ok: false; error: string }&gt;</code> that never rejects.</li>
      </ol>`,
    starter: ts`type User = { id: number; name: string; city: string };
type Todo = { id: number; title: string; done: boolean };
`,
    hint: 'const [users, todos] = await Promise.all([getJson<User[]>("/users"), getJson<Todo[]>("/todos")]);',
    solution: ts`type User = { id: number; name: string; city: string };
type Todo = { id: number; title: string; done: boolean };
type Dashboard = { users: number; cities: string[]; openTodos: string[] };

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch("https://api.example.com" + path);
  if (!res.ok) throw new Error("HTTP " + res.status);
  return (await res.json()) as T;
}

async function loadDashboard(): Promise<Dashboard> {
  const [users, todos] = await Promise.all([getJson<User[]>("/users"), getJson<Todo[]>("/todos")]);
  return {
    users: users.length,
    cities: users.map((u) => u.city).sort(),
    openTodos: todos.filter((t) => !t.done).map((t) => t.title)
  };
}

async function safeLoad(): Promise<{ ok: true; data: Dashboard } | { ok: false; error: string }> {
  try {
    return { ok: true, data: await loadDashboard() };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}`,
    tests: ts`
// @check: getJson is generic
const g = getJson<{ a: number }>("/x");
typeIs<Equal<typeof g, Promise<{ a: number }>>>();
// @end
test('dashboard', async () => assertEqual(await loadDashboard(), { users: 3, cities: ["London", "Manchester", "New York"], openTodos: ["Build a project", "Share it with a friend"] }));
test('parallel', async () => { const t0 = Date.now(); await loadDashboard(); assert(Date.now() - t0 < 150, 'Load users and todos at the same time.'); });
test('getJson errors', async () => { await assertRejects(getJson("/error"), "HTTP 500"); });
test('safeLoad', async () => assertEqual((await safeLoad()).ok, true));
`,
    stretch: [
      'Add a 1 second timeout with your <code>withTimeout</code> helper and try <code>/slow</code>.',
      'Cache <code>getJson</code> results per path in a <code>Map&lt;string, Promise&lt;unknown&gt;&gt;</code>.'
    ]
  }
});
