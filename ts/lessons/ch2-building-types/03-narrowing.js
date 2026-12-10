window.LESSONS.push({
  id: 'narrowing',
  title: 'Narrowing',
  summary: 'How TypeScript follows your if statements to work out a more precise type: typeof, truthiness, equality, in, instanceof, type predicates and assertion functions.',
  sections: [
    {
      heading: 'What is narrowing?',
      html: `
        <p>TypeScript reads your code the way you do. When you write <code>if (typeof x === "string")</code>, it knows that <b>inside</b> that block <code>x</code> is a string, and after a <code>return</code> it knows that the rest of the function only runs when it was not. This is called <b>narrowing</b>, and the machinery behind it is <b>control flow analysis</b>.</p>
        <p>Narrowing is how you go from a wide type (a union, <code>unknown</code>, something that might be <code>null</code>) to the exact type you need, with no assertions and full safety. Step through it in the widget below.</p>`,
      examples: [
        {
          code: ts`function padLeft(value: string, padding: string | number): string {
  // here padding is string | number
  if (typeof padding === "number") {
    // here padding is number
    return " ".repeat(padding) + value;
  }
  // here padding is string (the number case returned above)
  return padding + value;
}

console.log("[" + padLeft("hi", 3) + "]");
console.log("[" + padLeft("hi", ">> ") + "]");`,
          expect: '[   hi]\n[>> hi]'
        }
      ]
    },
    {
      heading: 'typeof guards',
      html: `
        <p>JavaScript's <code>typeof</code> returns one of: <code>"string"</code>, <code>"number"</code>, <code>"bigint"</code>, <code>"boolean"</code>, <code>"symbol"</code>, <code>"undefined"</code>, <code>"object"</code>, <code>"function"</code>. TypeScript understands all of them.</p>
        <p>Watch out for one famous JavaScript quirk: <code>typeof null</code> is <code>"object"</code>. TypeScript knows this, so after <code>typeof x === "object"</code> the type still includes <code>null</code>.</p>`,
      examples: [
        {
          code: ts`function describe(x: string[] | string | null): string {
  if (typeof x === "object") {
    // x is string[] | null here (typeof null is "object"!)
    if (x === null) return "nothing";
    return "list of " + x.length;
  }
  return "text: " + x;
}
console.log(describe(["a", "b"]), "|", describe("hey"), "|", describe(null));`,
          expect: 'list of 2 | text: hey | nothing'
        }
      ]
    },
    {
      heading: 'Truthiness and equality',
      html: `
        <p>An <code>if (x)</code> check removes <code>null</code> and <code>undefined</code> (and other falsy values). Comparing with <code>===</code> or <code>!==</code> narrows both sides: after <code>if (a === b)</code> TypeScript knows they have a common type.</p>
        <p>Careful: <code>if (count)</code> also rejects <code>0</code>, and <code>if (name)</code> rejects <code>""</code>. When 0 or the empty string are valid, compare with <code>!== undefined</code> or <code>!= null</code> (which removes both null and undefined).</p>`,
      examples: [
        {
          code: ts`function greet(name?: string | null) {
  if (name) {
    return "Hi " + name.toUpperCase();   // string (and not "")
  }
  return "Hi stranger";
}

function show(count: number | undefined) {
  if (count != null) return "count = " + count.toFixed(0);  // 0 is kept
  return "no count";
}
console.log(greet("li"), "|", greet(null), "|", show(0), "|", show(undefined));`,
          expect: 'Hi LI | Hi stranger | count = 0 | no count'
        }
      ]
    },
    {
      heading: 'The in operator',
      html: `
        <p><code>"prop" in obj</code> checks whether an object has a property. For a union of object types, TypeScript narrows to the members that have (or might have) that property.</p>`,
      examples: [
        {
          code: ts`type Fish = { swim: () => string };
type Bird = { fly: () => string };

function move(animal: Fish | Bird): string {
  if ("swim" in animal) return animal.swim();   // Fish
  return animal.fly();                          // Bird
}

console.log(move({ swim: () => "splash" }), move({ fly: () => "flap" }));`,
          expect: 'splash flap'
        }
      ]
    },
    {
      heading: 'instanceof',
      html: `
        <p>For values made by a class, <code>x instanceof ClassName</code> narrows to that class. It is commonly used for <code>Date</code>, <code>Error</code>, <code>Map</code> and your own classes.</p>`,
      examples: [
        {
          code: ts`function toDate(value: Date | string | number): Date {
  if (value instanceof Date) return value;     // Date
  return new Date(value);                      // string | number
}

function errorText(e: unknown): string {
  if (e instanceof Error) return e.name + ": " + e.message;
  return "Unknown problem: " + String(e);
}

console.log(toDate("2024-01-02T00:00:00Z").getUTCFullYear());
console.log(errorText(new RangeError("too big")), "|", errorText("oops"));`,
          expect: '2024\nRangeError: too big | Unknown problem: oops'
        }
      ]
    },
    {
      heading: 'Narrowing by assignment and control flow',
      html: `
        <p>Assigning a value narrows a variable until it is assigned again. And because TypeScript follows <code>return</code>, <code>throw</code>, <code>break</code> and <code>continue</code>, "early exit" checks at the top of a function narrow everything below them. This style (handle the special cases first, then the main path) keeps code flat and fully typed.</p>`,
      examples: [
        {
          code: ts`function firstWord(text: string | undefined): string {
  if (text === undefined) throw new Error("no text");
  if (text.trim() === "") return "";
  // from here on, text is a (non-empty) string
  return text.trim().split(/\s+/)[0];
}

let value: string | number = "start";   // declared wide...
value = 42;                              // ...narrowed to number by assignment
console.log(value.toFixed(1), firstWord("  hello world  "));`,
          expect: '42.0 hello'
        }
      ]
    },
    {
      heading: 'Type predicates: your own type guards',
      html: `
        <p>When the check is more complicated, put it in a function whose return type is a <b>type predicate</b>: <code>value is Type</code>. It returns a boolean at run time, and tells TypeScript "when I return true, the argument is that type".</p>
        <p>The predicate is a promise you make; TypeScript does not verify that your check is correct, so keep these functions small and careful. A great use is <code>.filter</code>: with a type guard, <code>filter</code> changes the array's type.</p>`,
      examples: [
        {
          code: ts`type User = { name: string; email: string };

function isUser(value: unknown): value is User {
  return typeof value === "object" && value !== null &&
    typeof (value as User).name === "string" &&
    typeof (value as User).email === "string";
}

const data: unknown = JSON.parse('{"name":"Ada","email":"ada@example.com"}');
if (isUser(data)) {
  console.log(data.name, "<" + data.email + ">");   // data: User
}

const mixed = ["a", null, "b", undefined, "c"];
const strings = mixed.filter((x): x is string => typeof x === "string");  // string[]
console.log(strings.join(""));`,
          expect: 'Ada <ada@example.com>\nabc'
        }
      ],
      tip: 'Since TypeScript 5.5, simple arrow functions like <code>x =&gt; x !== null</code> become type guards automatically, so <code>list.filter(x =&gt; x !== undefined)</code> already removes <code>undefined</code> from the type.'
    },
    {
      heading: 'Assertion functions',
      html: `
        <p>An <b>assertion function</b> throws if a condition fails, and narrows afterwards. Its return type is <code>asserts condition</code> or <code>asserts value is Type</code>. Code after the call can rely on the condition.</p>`,
      examples: [
        {
          code: ts`function assertIsString(value: unknown, name: string): asserts value is string {
  if (typeof value !== "string") throw new TypeError(name + " must be a string");
}

function shout(input: unknown): string {
  assertIsString(input, "input");
  return input.toUpperCase() + "!";     // input: string from here on
}

console.log(shout("hey"));
try { shout(5); } catch (e) { console.log((e as Error).message); }`,
          expect: 'HEY!\ninput must be a string'
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting that <code>typeof null === "object"</code>. Check for null separately.',
    'Using <code>if (x)</code> when 0 or "" are valid values. Use <code>x != null</code> or <code>x !== undefined</code>.',
    'Writing a type predicate that checks too little. TypeScript trusts it completely.',
    'Narrowing a property, then calling a function, then using the property again: TypeScript keeps the narrowing, but the function may have changed it. Copy it into a <code>const</code> first when in doubt.'
  ],
  recap: [
    'Narrowing turns a wide type into a precise one by following your checks.',
    'Guards: <code>typeof</code>, truthiness, <code>===</code>/<code>!==</code>, <code>in</code>, <code>instanceof</code>, assignment and early returns.',
    'A type predicate <code>(x): x is T</code> makes your own reusable guard.',
    'An assertion function <code>asserts x is T</code> throws on failure and narrows after the call.',
    '<code>.filter</code> with a type guard changes the array type.'
  ],
  exercises: [
    {
      id: 'nr-total',
      title: 'Add up mixed values',
      instructions: `<p>Write <code>total(values: (number | string | null)[]): number</code>. Numbers are added; strings are converted with <code>Number()</code> and added only if they are valid numbers (not <code>NaN</code>); <code>null</code> is skipped.</p>`,
      starter: ts`function total(values: (number | string | null)[]): number {
  let sum = 0;
  for (const v of values) {
    sum += v;
  }
  return sum;
}`,
      hint: 'Inside the loop: if (v === null) continue; if (typeof v === "number") { sum += v; continue; } const n = Number(v); if (!Number.isNaN(n)) sum += n;',
      solution: ts`function total(values: (number | string | null)[]): number {
  let sum = 0;
  for (const v of values) {
    if (v === null) continue;
    if (typeof v === "number") { sum += v; continue; }
    const n = Number(v);
    if (!Number.isNaN(n)) sum += n;
  }
  return sum;
}`,
      tests: ts`
test('mixed', () => assertEqual(total([1, "2", null, "x", 3.5]), 6.5));
test('empty', () => assertEqual(total([]), 0));
`
    },
    {
      id: 'nr-in',
      title: 'Pay by card or by cash',
      instructions: `<p>Write <code>describePayment(p: Card | Cash): string</code>. Use the <code>in</code> operator: cards give <code>"Card ending 4242"</code> (the last 4 digits of <code>number</code>), cash gives <code>"Cash: 20.00"</code> (<code>amount</code> with 2 decimals).</p>`,
      starter: ts`type Card = { number: string; expires: string };
type Cash = { amount: number };

function describePayment(p: Card | Cash): string {
  return "";
}`,
      hint: 'if ("number" in p) return "Card ending " + p.number.slice(-4);',
      solution: ts`type Card = { number: string; expires: string };
type Cash = { amount: number };

function describePayment(p: Card | Cash): string {
  if ("number" in p) return "Card ending " + p.number.slice(-4);
  return "Cash: " + p.amount.toFixed(2);
}`,
      tests: ts`
test('card', () => assertEqual(describePayment({ number: "4000123412344242", expires: "12/29" }), "Card ending 4242"));
test('cash', () => assertEqual(describePayment({ amount: 20 }), "Cash: 20.00"));
`
    },
    {
      id: 'nr-guard',
      title: 'Write a type guard',
      instructions: `<p>Write <code>isPoint(value: unknown): value is Point</code> for <code>type Point = { x: number; y: number }</code>. It must return <code>true</code> only for non-null objects whose <code>x</code> and <code>y</code> are both numbers. Then use it in <code>distanceFromOrigin(value: unknown): number | null</code> (null when it is not a Point).</p>`,
      starter: ts`type Point = { x: number; y: number };

function isPoint(value: unknown): boolean {
  return true;
}

function distanceFromOrigin(value: unknown): number | null {
  if (isPoint(value)) return Math.hypot(value.x, value.y);
  return null;
}`,
      hint: 'Return type value is Point. Body: typeof value === "object" && value !== null && "x" in value && "y" in value && typeof value.x === "number" && typeof value.y === "number"',
      solution: ts`type Point = { x: number; y: number };

function isPoint(value: unknown): value is Point {
  return typeof value === "object" && value !== null &&
    "x" in value && "y" in value &&
    typeof value.x === "number" && typeof value.y === "number";
}

function distanceFromOrigin(value: unknown): number | null {
  if (isPoint(value)) return Math.hypot(value.x, value.y);
  return null;
}`,
      tests: ts`
// @check: isPoint is a type predicate
typeIs<Equal<typeof isPoint, (value: unknown) => value is Point>>();
// @end
test('points', () => assertEqual(isPoint({ x: 1, y: 2 }), true));
test('not points', () => {
  assertEqual(isPoint(null), false);
  assertEqual(isPoint({ x: 1 }), false);
  assertEqual(isPoint({ x: "1", y: 2 }), false);
  assertEqual(isPoint(5), false);
});
test('distance', () => { assertEqual(distanceFromOrigin({ x: 3, y: 4 }), 5); assertEqual(distanceFromOrigin("3,4"), null); });
`
    },
    {
      id: 'nr-filter',
      title: 'Filter out the gaps',
      instructions: `<p><code>clean</code> should return only the real numbers from a list that may contain <code>null</code> and <code>undefined</code>, as a <code>number[]</code>. Make the <code>filter</code> callback a type guard so that the result type is right.</p>`,
      starter: ts`function clean(list: (number | null | undefined)[]): number[] {
  const kept: (number | null | undefined)[] = list.filter((x) => x != null);
  return kept;
}`,
      hint: 'list.filter((x): x is number => x != null) returns number[]. Then return it directly.',
      solution: ts`function clean(list: (number | null | undefined)[]): number[] {
  return list.filter((x): x is number => x != null);
}`,
      tests: ts`
test('keeps numbers, including 0', () => assertEqual(clean([1, null, 0, undefined, 5]), [1, 0, 5]));
`
    }
  ],
  quiz: [
    {
      q: 'After <code>if (typeof x === "object")</code>, what can x still be?',
      options: ['Only objects', 'Objects, arrays, or null', 'Only arrays', 'Anything'],
      answer: 1,
      explain: 'typeof null is "object", so null is still possible.'
    },
    {
      q: 'Which check keeps <code>0</code> but removes <code>null</code> and <code>undefined</code>?',
      options: ['<code>if (x)</code>', '<code>if (x != null)</code>', '<code>if (!x)</code>', '<code>if (x === 0)</code>'],
      answer: 1,
      explain: '!= null removes exactly null and undefined.'
    },
    {
      q: 'What does the return type <code>value is User</code> mean?',
      options: ['The function returns a User', 'When the function returns true, value is a User', 'value is converted to a User', 'It is an error'],
      answer: 1,
      explain: 'That is a type predicate: a boolean that also narrows.'
    },
    {
      q: 'What is <code>asserts value is string</code> used for?',
      options: ['A function that throws unless value is a string, narrowing afterwards', 'A function that returns a string', 'A comment', 'Converting value'],
      answer: 0,
      explain: 'Assertion functions narrow the code after the call.'
    },
    {
      q: 'Which operator narrows <code>Fish | Bird</code> by checking for a property?',
      options: ['<code>typeof</code>', '<code>in</code>', '<code>instanceof</code>', '<code>keyof</code>'],
      answer: 1,
      explain: '"swim" in animal narrows to the members that have swim.'
    },
    {
      q: 'Does TypeScript check that your type predicate function is correct?',
      options: ['Yes, always', 'No: it trusts your check, so write it carefully', 'Only in strict mode', 'Only for classes'],
      answer: 1,
      explain: 'A wrong predicate is as unsafe as a wrong assertion.'
    }
  ],
  project: {
    id: 'nr-events',
    title: 'Project: Clean up messy event data',
    instructions: `<p>An analytics service sends a list of <code>unknown</code> values. Turn it into clean, typed events.</p>
      <ol>
        <li><code>type Click = { type: "click"; x: number; y: number }</code> and <code>type Key = { type: "key"; key: string }</code>; <code>type AppEvent = Click | Key</code>.</li>
        <li><code>isEvent(value: unknown): value is AppEvent</code>: an object (not null) with <code>type</code> "click" and numeric <code>x</code> and <code>y</code>, or <code>type</code> "key" and a string <code>key</code>.</li>
        <li><code>parseEvents(raw: unknown): AppEvent[]</code>: if <code>raw</code> is not an array, return <code>[]</code>; otherwise keep only the valid events (use <code>filter(isEvent)</code>).</li>
        <li><code>describe(e: AppEvent): string</code>: <code>"click at 10,20"</code> or <code>"key Enter"</code>.</li>
      </ol>`,
    starter: ts`type Click = { type: "click"; x: number; y: number };
type Key = { type: "key"; key: string };
type AppEvent = Click | Key;
`,
    hint: 'In isEvent, after the object/null check, use "type" in value, then check value.type === "click" with "x" in value && typeof value.x === "number" ... ',
    solution: ts`type Click = { type: "click"; x: number; y: number };
type Key = { type: "key"; key: string };
type AppEvent = Click | Key;

function isEvent(value: unknown): value is AppEvent {
  if (typeof value !== "object" || value === null || !("type" in value)) return false;
  if (value.type === "click") {
    return "x" in value && "y" in value && typeof value.x === "number" && typeof value.y === "number";
  }
  if (value.type === "key") {
    return "key" in value && typeof value.key === "string";
  }
  return false;
}

function parseEvents(raw: unknown): AppEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isEvent);
}

function describe(e: AppEvent): string {
  if (e.type === "click") return "click at " + e.x + "," + e.y;
  return "key " + e.key;
}`,
    tests: ts`
// @check: parseEvents returns AppEvent[]
typeIs<Equal<ReturnType<typeof parseEvents>, AppEvent[]>>();
// @end
const raw: unknown = [
  { type: "click", x: 10, y: 20 },
  { type: "key", key: "Enter" },
  { type: "click", x: "10", y: 2 },
  { type: "scroll" },
  null,
  "click",
  { type: "key" }
];
test('keeps only valid events', () => assertEqual(parseEvents(raw), [{ type: "click", x: 10, y: 20 }, { type: "key", key: "Enter" }]));
test('not an array', () => assertEqual(parseEvents({ type: "key", key: "a" }), []));
test('describe', () => assertEqual(parseEvents(raw).map(describe), ["click at 10,20", "key Enter"]));
`,
    stretch: [
      'Add a <code>Scroll</code> event with <code>dy: number</code>.',
      'Count how many invalid items were dropped and return it alongside the events as a tuple.'
    ]
  }
});
