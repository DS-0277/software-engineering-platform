window.LESSONS.push({
  id: 'error-handling',
  title: 'Error Handling with Types',
  summary: 'Catch variables are unknown, custom error classes, error causes, never and exhaustive checks, and returning errors as values with a Result type.',
  sections: [
    {
      heading: 'The catch variable is unknown',
      html: `
        <p>In JavaScript you can <code>throw</code> anything: an Error, a string, a number, an object. So in strict TypeScript the variable in <code>catch (e)</code> has type <code>unknown</code>. You must check what it is before using it:</p>`,
      examples: [
        {
          code: ts`function risky(n: number): number {
  if (n < 0) throw new RangeError("n must be positive");
  if (n === 0) throw "zero is not allowed";        // a string! (bad practice, but legal)
  return Math.sqrt(n);
}

function describe(e: unknown): string {
  if (e instanceof Error) return e.name + ": " + e.message;
  return "Unknown error: " + String(e);
}

for (const n of [4, -1, 0]) {
  try { console.log(risky(n)); } catch (e) { console.log(describe(e)); }
}`,
          expect: '2\nRangeError: n must be positive\nUnknown error: zero is not allowed'
        },
        {
          code: ts`try {
  JSON.parse("{oops");
} catch (e) {
  console.log(e.message);     // error: e is unknown
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Custom error classes',
      html: `
        <p>Give each kind of failure its own class. Callers can then use <code>instanceof</code> to handle some errors and let others through, and the class can carry extra typed data.</p>`,
      examples: [
        {
          code: ts`class HttpError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "HttpError";
  }
  get isClientError(): boolean { return this.status >= 400 && this.status < 500; }
}

class ValidationError extends Error {
  constructor(public readonly field: string, message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function handle(e: unknown): string {
  if (e instanceof ValidationError) return "Fix the " + e.field + " field: " + e.message;
  if (e instanceof HttpError) return (e.isClientError ? "Request problem " : "Server problem ") + e.status;
  throw e;              // not ours: let it go up
}

console.log(handle(new ValidationError("email", "missing @")));
console.log(handle(new HttpError(503, "busy")));`,
          expect: 'Fix the email field: missing @\nServer problem 503'
        }
      ]
    },
    {
      heading: 'Wrapping errors with cause',
      html: `
        <p>When you catch a low-level error and throw a more meaningful one, keep the original as the <b>cause</b>: <code>new Error("message", { cause: original })</code>. Debugging tools show the whole chain.</p>`,
      examples: [
        {
          code: ts`function readConfig(text: string): { port: number } {
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new Error("Config file is not valid JSON", { cause: e });
  }
}

try {
  readConfig("{port: 80}");
} catch (e) {
  if (e instanceof Error) {
    console.log(e.message);
    console.log("because:", e.cause instanceof SyntaxError ? "a SyntaxError" : e.cause);
  }
}`,
          expect: 'Config file is not valid JSON\nbecause: a SyntaxError'
        }
      ]
    },
    {
      heading: 'never: code that cannot finish',
      html: `
        <p>A function that always throws (or never returns) has the return type <code>never</code>. TypeScript knows that code after a call to it cannot run, which helps narrowing. The same <code>never</code> powers <b>exhaustive checks</b> (Chapter 2): if a <code>switch</code> forgets a case, the leftover value is not <code>never</code> and you get an error.</p>`,
      examples: [
        {
          code: ts`function fail(message: string): never {
  throw new Error(message);
}

function assertNever(value: never): never {
  throw new Error("Unhandled case: " + JSON.stringify(value));
}

type Shape = { kind: "circle"; r: number } | { kind: "square"; size: number };

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.r ** 2;
    case "square": return s.size ** 2;
    default: return assertNever(s);
  }
}

function parsePort(text: string): number {
  const n = Number(text);
  if (!Number.isInteger(n)) fail("Not a port: " + text);
  return n;                           // fine: fail() never returns
}
console.log(area({ kind: "square", size: 3 }), parsePort("8080"));`,
          expect: '9 8080'
        }
      ]
    },
    {
      heading: 'Errors as values: the Result type',
      html: `
        <p>Exceptions are invisible in types: <code>parse(text): number</code> does not tell you it might throw. An alternative, popular in Rust, Go and functional code, is to <b>return</b> the error as part of a discriminated union. The caller cannot get the value without checking:</p>
        <pre>type Result&lt;T, E = Error&gt; = { ok: true; value: T } | { ok: false; error: E };</pre>
        <p>Use exceptions for truly unexpected problems (bugs, crashes) and Result for <b>expected</b> failures that callers should handle (invalid input, not found, permission denied).</p>`,
      examples: [
        {
          code: ts`type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };
const ok = <T,>(value: T): Result<T, never> => ({ ok: true, value });
const err = <E,>(error: E): Result<never, E> => ({ ok: false, error });

type AgeError = "empty" | "not a number" | "out of range";

function parseAge(text: string): Result<number, AgeError> {
  if (text.trim() === "") return err("empty");
  const n = Number(text);
  if (Number.isNaN(n)) return err("not a number");
  if (n < 0 || n > 150) return err("out of range");
  return ok(n);
}

for (const input of ["42", "", "abc", "200"]) {
  const r = parseAge(input);
  console.log(r.ok ? "age " + r.value : "error: " + r.error);
}`,
          expect: 'age 42\nerror: empty\nerror: not a number\nerror: out of range'
        }
      ]
    },
    {
      heading: 'Working with Results',
      html: `
        <p>A few small helpers make Results pleasant: <code>map</code> transforms the value if there is one, <code>andThen</code> chains another step that can fail, and <code>unwrapOr</code> gives a fallback. Errors pass through untouched, so you check once at the end.</p>`,
      examples: [
        {
          code: ts`type Result<T, E = string> = { ok: true; value: T } | { ok: false; error: E };

function map<T, U, E>(r: Result<T, E>, fn: (v: T) => U): Result<U, E> {
  return r.ok ? { ok: true, value: fn(r.value) } : r;
}
function andThen<T, U, E>(r: Result<T, E>, fn: (v: T) => Result<U, E>): Result<U, E> {
  return r.ok ? fn(r.value) : r;
}
function unwrapOr<T, E>(r: Result<T, E>, fallback: T): T {
  return r.ok ? r.value : fallback;
}

const parse = (s: string): Result<number> => (Number.isNaN(Number(s)) ? { ok: false, error: "NaN: " + s } : { ok: true, value: Number(s) });
const positive = (n: number): Result<number> => (n > 0 ? { ok: true, value: n } : { ok: false, error: "not positive" });

const a = map(andThen(parse("16"), positive), Math.sqrt);
const b = map(andThen(parse("-4"), positive), Math.sqrt);
console.log(a, b, unwrapOr(b, 0));`,
          expect: "{ ok: true, value: 4 } { ok: false, error: 'not positive' } 0"
        }
      ]
    }
  ],
  mistakes: [
    'Using <code>e.message</code> without checking <code>e instanceof Error</code>.',
    'Throwing strings or plain objects. Always throw Error (or a subclass) so you get a stack trace.',
    'Catching everything and hiding bugs. Handle what you expect and rethrow the rest.',
    'Mixing styles randomly. Pick: exceptions for the unexpected, Result for expected failures.'
  ],
  recap: [
    'catch variables are <code>unknown</code>; narrow with instanceof.',
    'Custom error classes carry typed data and let callers handle specific failures.',
    '<code>{ cause }</code> keeps the original error when you wrap it.',
    'Functions that always throw return <code>never</code>; assertNever gives exhaustive checks.',
    '<code>Result&lt;T, E&gt;</code> makes failures visible in the type; map/andThen/unwrapOr help compose.'
  ],
  exercises: [
    {
      id: 'eh-message',
      title: 'A safe error message',
      instructions: `<p>Write <code>errorMessage(e: unknown): string</code>: the message for an <code>Error</code>, the string itself for a string, the <code>message</code> property for an object that has a string <code>message</code>, and <code>"Unknown error"</code> otherwise.</p>`,
      starter: ts`function errorMessage(e: unknown): string {
  return "Unknown error";
}`,
      hint: 'instanceof Error; typeof e === "string"; typeof e === "object" && e !== null && "message" in e && typeof e.message === "string"',
      solution: ts`function errorMessage(e: unknown): string {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  if (typeof e === "object" && e !== null && "message" in e && typeof e.message === "string") return e.message;
  return "Unknown error";
}`,
      tests: ts`
test('Error', () => assertEqual(errorMessage(new TypeError("bad type")), "bad type"));
test('string', () => assertEqual(errorMessage("oops"), "oops"));
test('object with message', () => assertEqual(errorMessage({ message: "from server" }), "from server"));
test('others', () => { assertEqual(errorMessage(42), "Unknown error"); assertEqual(errorMessage(null), "Unknown error"); assertEqual(errorMessage({ message: 5 }), "Unknown error"); });
`
    },
    {
      id: 'eh-class',
      title: 'A NotFoundError',
      instructions: `<p>Create <code>class NotFoundError extends Error</code> with a readonly <code>resource: string</code> and <code>id: number</code>. Its message is <code>resource + " " + id + " was not found"</code> and its <code>name</code> is <code>"NotFoundError"</code>. Then <code>findUser(id)</code> must throw it for unknown ids.</p>`,
      starter: ts`const USERS = new Map([[1, "Ada"], [2, "Alan"]]);

function findUser(id: number): string {
  const user = USERS.get(id);
  if (user === undefined) throw new Error("not found");
  return user;
}`,
      hint: 'constructor(public readonly resource: string, public readonly id: number) { super(resource + " " + id + " was not found"); this.name = "NotFoundError"; }',
      solution: ts`const USERS = new Map([[1, "Ada"], [2, "Alan"]]);

class NotFoundError extends Error {
  constructor(public readonly resource: string, public readonly id: number) {
    super(resource + " " + id + " was not found");
    this.name = "NotFoundError";
  }
}

function findUser(id: number): string {
  const user = USERS.get(id);
  if (user === undefined) throw new NotFoundError("User", id);
  return user;
}`,
      tests: ts`
test('found', () => assertEqual(findUser(2), "Alan"));
test('NotFoundError', () => {
  try { findUser(7); assert(false, 'Should throw'); }
  catch (e) {
    assert(e instanceof NotFoundError, 'Throw a NotFoundError.');
    if (e instanceof NotFoundError) { assertEqual(e.message, "User 7 was not found"); assertEqual(e.id, 7); assertEqual(e.name, "NotFoundError"); }
  }
});
`
    },
    {
      id: 'eh-result',
      title: 'Return a Result',
      instructions: `<p>Rewrite <code>divide</code> so it never throws. It returns <code>Result&lt;number, "division by zero"&gt;</code>.</p>`,
      starter: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

function divide(a: number, b: number): number {
  if (b === 0) throw new Error("division by zero");
  return a / b;
}`,
      hint: 'if (b === 0) return { ok: false, error: "division by zero" }; return { ok: true, value: a / b };',
      solution: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };

function divide(a: number, b: number): Result<number, "division by zero"> {
  if (b === 0) return { ok: false, error: "division by zero" };
  return { ok: true, value: a / b };
}`,
      tests: ts`
// @check: returns a Result
typeIs<Equal<ReturnType<typeof divide>, Result<number, "division by zero">>>();
// @end
test('divide', () => { assertEqual(divide(10, 4), { ok: true, value: 2.5 }); assertEqual(divide(1, 0), { ok: false, error: "division by zero" }); });
`
    }
  ],
  quiz: [
    {
      q: 'What is the type of <code>e</code> in <code>catch (e)</code> with strict on?',
      options: ['Error', 'any', 'unknown', 'never'],
      answer: 2,
      explain: 'Anything can be thrown, so it is unknown (useUnknownInCatchVariables).'
    },
    {
      q: 'What is the return type of a function that always throws?',
      options: ['void', 'undefined', 'never', 'Error'],
      answer: 2,
      explain: 'It never returns, so never.'
    },
    {
      q: 'Why use a Result type instead of throwing?',
      options: ['It is faster', 'Expected failures become visible in the type, so callers must handle them', 'Exceptions do not work in TypeScript', 'It hides errors'],
      answer: 1,
      explain: 'The caller cannot read value without checking ok.'
    },
    {
      q: 'What should a catch block do with errors it does not know how to handle?',
      options: ['Ignore them', 'Log and continue always', 'Rethrow them', 'Return null'],
      answer: 2,
      explain: 'Handle what you expect; let the rest go up.'
    }
  ],
  project: {
    id: 'eh-transfer',
    title: 'Project: A bank transfer with typed failures',
    instructions: `<p>Implement transfers between accounts where every expected failure is a typed value.</p>
      <ol>
        <li><code>type TransferError = { kind: "not-found"; id: string } | { kind: "insufficient"; needed: number; available: number } | { kind: "invalid-amount"; amount: number }</code>.</li>
        <li><code>type Result&lt;T, E&gt;</code> as in the lesson.</li>
        <li><code>transfer(accounts: Map&lt;string, number&gt;, from: string, to: string, amount: number): Result&lt;Map&lt;string, number&gt;, TransferError&gt;</code>: returns a <b>new</b> map with updated balances. Checks in this order: amount must be &gt; 0 and finite; both accounts must exist (from first); enough money.</li>
        <li><code>explain(e: TransferError): string</code> with a <code>switch</code> and an exhaustive <code>assertNever</code>: <code>"No account acc-9"</code>, <code>"Needs 50, has 20"</code>, <code>"Invalid amount -5"</code>.</li>
      </ol>`,
    starter: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
`,
    hint: 'const next = new Map(accounts); next.set(from, balance - amount); next.set(to, next.get(to)! + amount); return { ok: true, value: next };',
    solution: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type TransferError =
  | { kind: "not-found"; id: string }
  | { kind: "insufficient"; needed: number; available: number }
  | { kind: "invalid-amount"; amount: number };

function transfer(accounts: Map<string, number>, from: string, to: string, amount: number): Result<Map<string, number>, TransferError> {
  if (!(amount > 0) || !Number.isFinite(amount)) return { ok: false, error: { kind: "invalid-amount", amount } };
  const fromBalance = accounts.get(from);
  if (fromBalance === undefined) return { ok: false, error: { kind: "not-found", id: from } };
  const toBalance = accounts.get(to);
  if (toBalance === undefined) return { ok: false, error: { kind: "not-found", id: to } };
  if (fromBalance < amount) return { ok: false, error: { kind: "insufficient", needed: amount, available: fromBalance } };
  const next = new Map(accounts);
  next.set(from, fromBalance - amount);
  next.set(to, toBalance + amount);
  return { ok: true, value: next };
}

function assertNever(value: never): never {
  throw new Error("Unhandled: " + JSON.stringify(value));
}

function explain(e: TransferError): string {
  switch (e.kind) {
    case "not-found": return "No account " + e.id;
    case "insufficient": return "Needs " + e.needed + ", has " + e.available;
    case "invalid-amount": return "Invalid amount " + e.amount;
    default: return assertNever(e);
  }
}`,
    tests: ts`
const accounts = new Map([["acc-1", 100], ["acc-2", 20]]);
// @check: transfer returns a Result
typeIs<Equal<ReturnType<typeof transfer>, Result<Map<string, number>, TransferError>>>();
// @end
test('success', () => {
  const r = transfer(accounts, "acc-1", "acc-2", 30);
  assert(r.ok, 'Should succeed');
  if (r.ok) { assertEqual(r.value.get("acc-1"), 70); assertEqual(r.value.get("acc-2"), 50); }
  assertEqual(accounts.get("acc-1"), 100);
});
test('errors', () => {
  assertEqual(transfer(accounts, "acc-1", "acc-9", 5), { ok: false, error: { kind: "not-found", id: "acc-9" } });
  assertEqual(transfer(accounts, "acc-2", "acc-1", 50), { ok: false, error: { kind: "insufficient", needed: 50, available: 20 } });
  assertEqual(transfer(accounts, "acc-1", "acc-2", -5), { ok: false, error: { kind: "invalid-amount", amount: -5 } });
  assertEqual(transfer(accounts, "acc-1", "acc-2", NaN).ok, false);
});
test('explain', () => {
  assertEqual(explain({ kind: "not-found", id: "acc-9" }), "No account acc-9");
  assertEqual(explain({ kind: "insufficient", needed: 50, available: 20 }), "Needs 50, has 20");
  assertEqual(explain({ kind: "invalid-amount", amount: -5 }), "Invalid amount -5");
});
`,
    stretch: [
      'Add a <code>"same-account"</code> error kind and see the compiler point you to <code>explain</code>.',
      'Write <code>transferAll(accounts, moves[])</code> that stops at the first error.'
    ]
  }
});
