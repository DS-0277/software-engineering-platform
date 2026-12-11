window.LESSONS.push({
  id: 'branded-types',
  title: 'Branded Types: Parse, Don\'t Validate',
  summary: 'Give plain strings and numbers meaning the compiler can check: a reusable Brand type with unique symbol, smart constructors that validate once, units of measure, stacking brands, and where brands stop helping.',
  sections: [
    {
      heading: 'Why plain types are not enough',
      html: `
        <p>An email, a user id and a product name are all <code>string</code>. A price in cents and a price in euros are both <code>number</code>. Because TypeScript is structural, it cannot tell them apart and happily lets you mix them up. A <b>brand</b> is a fake, type-only property that makes the types different without changing the value at run time.</p>
        <p>You met the idea in Chapter 1. This lesson turns it into a reusable tool.</p>`,
      examples: [
        {
          code: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };

type Cents = Brand<number, "Cents">;
type Euros = Brand<number, "Euros">;

const cents = (n: number) => Math.round(n) as Cents;
const toEuros = (c: Cents) => (c / 100) as Euros;

const price = cents(1999);
console.log(toEuros(price), typeof price);   // still a plain number at run time`,
          expect: '19.99 number'
        },
        {
          caption: 'Passing euros where cents are expected is now an error:',
          code: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Cents = Brand<number, "Cents">;
type Euros = Brand<number, "Euros">;
const toEuros = (c: Cents) => (c / 100) as Euros;
const e = 12 as Euros;
toEuros(e);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'unique symbol keeps the brand private',
      html: `
        <p>A string key like <code>__brand</code> works, but anyone can write <code>{ __brand: "UserId" }</code> and it shows up in autocomplete. A <code>declare const brand: unique symbol</code> is a key that exists only in the type system and that no other code can name, so the only way to make a branded value is through your own functions.</p>`
    },
    {
      heading: 'Smart constructors: validate once',
      html: `
        <p>"Parse, don't validate": instead of checking an email in many places, check it <b>once</b> at the edge of your program and return a branded <code>Email</code>. Every function that takes an <code>Email</code> then knows it was checked, because the only way to get one is through the constructor. Return a result object (or throw) when the input is invalid.</p>`,
      examples: [
        {
          code: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Email = Brand<string, "Email">;

type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };

function parseEmail(input: string): Parsed<Email> {
  const s = input.trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[a-z]+$/.test(s)
    ? { ok: true, value: s as Email }
    : { ok: false, error: "not an email: " + input };
}

function sendWelcome(to: Email) { return "welcome mail to " + to; }

for (const raw of ["  Ada@Example.com ", "nope"]) {
  const r = parseEmail(raw);
  console.log(r.ok ? sendWelcome(r.value) : r.error);
}`,
          expect: 'welcome mail to ada@example.com\nnot an email: nope'
        },
        {
          caption: 'A raw string cannot skip the check:',
          code: ts`declare const brand: unique symbol;
type Email = string & { readonly [brand]: "Email" };
function sendWelcome(to: Email) { return "welcome mail to " + to; }
sendWelcome("someone@example.com");`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Units of measure and arithmetic',
      html: `
        <p>Brands are great for units: <code>Meters</code>, <code>Seconds</code>, <code>MetersPerSecond</code>. One catch: arithmetic on a branded number gives a plain <code>number</code> (the brand is lost), so write small typed helpers for the operations you need. That is also where the units logic belongs.</p>`,
      examples: [
        {
          code: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Meters = Brand<number, "m">;
type Seconds = Brand<number, "s">;
type Speed = Brand<number, "m/s">;

const m = (n: number) => n as Meters;
const s = (n: number) => n as Seconds;
const add = <U extends number>(a: U, b: U) => (a + b) as U;
const speed = (d: Meters, t: Seconds) => (d / t) as Speed;

const total = add(m(100), m(50));        // Meters
const plain = total * 2;                 // number: arithmetic drops the brand
console.log(speed(total, s(30)), plain);`,
          expect: '5 300'
        },
        {
          caption: 'Mixing units is caught:',
          code: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Meters = Brand<number, "m">;
type Seconds = Brand<number, "s">;
const add = <U extends number>(a: U, b: U) => (a + b) as U;
add(5 as Meters, 3 as Seconds);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Stacking brands',
      html: `
        <p>Brands are intersections, so they stack: a value can be both <code>NonEmpty</code> and <code>Trimmed</code>. A function can ask for just the guarantees it needs, and a value with more brands still fits. Give each brand its own key so they do not collide.</p>`,
      examples: [
        {
          code: ts`declare const trimmed: unique symbol;
declare const nonEmpty: unique symbol;
type Trimmed = string & { readonly [trimmed]: true };
type NonEmpty = string & { readonly [nonEmpty]: true };

const trim = (s: string) => s.trim() as Trimmed;
function requireText<S extends string>(s: S): S & NonEmpty {
  if (s.length === 0) throw new Error("empty");
  return s as S & NonEmpty;
}

function title(s: Trimmed & NonEmpty) { return s[0].toUpperCase() + s.slice(1); }

const t = requireText(trim("   hello  "));   // Trimmed & NonEmpty
console.log(title(t));`,
          expect: 'Hello'
        }
      ]
    },
    {
      heading: 'Where brands stop',
      html: `
        <p>A brand is a promise checked only by TypeScript. Anything that skips the type checker skips the brand: <code>as</code> casts, <code>any</code>, <code>JSON.parse</code>, data from the network. So:</p>
        <ul>
          <li>Keep the casts inside a few small constructor functions, ideally in one module.</li>
          <li>Brand data <b>after</b> runtime validation, never instead of it.</li>
          <li>Do not brand everything. Brands pay off for ids, money, units, and already-validated input.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Casting with <code>as UserId</code> all over the code base. Only the constructor should cast.',
    'Using a string brand key that other code can create by accident. Prefer a unique symbol.',
    'Expecting <code>a + b</code> on branded numbers to keep the brand.',
    'Thinking a brand validates data at run time. It does nothing at run time.'
  ],
  recap: [
    '<code>type Brand&lt;T, N&gt; = T &amp; { readonly [brand]: N }</code> makes nominal-style types.',
    'unique symbol keys cannot be faked by other code.',
    'Smart constructors validate once and return the branded type.',
    'Brands stack, and arithmetic or casts drop them.'
  ],
  exercises: [
    {
      id: 'br-percent',
      title: 'A Percent type',
      instructions: `<p>Make a branded <code>Percent</code> (a number from 0 to 100). Write <code>percent(n)</code> that throws <code>RangeError("percent out of range: N")</code> outside 0 to 100, and <code>applyDiscount(price: number, off: Percent): number</code> that returns the price after the discount, rounded to 2 decimals. A plain number must not be accepted as a Percent.</p>`,
      starter: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };

function applyDiscount(price: number, off: number): number {
  return price;
}`,
      hint: 'type Percent = Brand<number, "Percent">; Math.round(price * (100 - off)) / 100.',
      solution: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Percent = Brand<number, "Percent">;

function percent(n: number): Percent {
  if (!(n >= 0 && n <= 100)) throw new RangeError("percent out of range: " + n);
  return n as Percent;
}

function applyDiscount(price: number, off: Percent): number {
  return Math.round(price * (100 - off)) / 100;
}`,
      tests: ts`
test('discount', () => assertEqual(applyDiscount(80, percent(25)), 60));
test('rounding', () => assertEqual(applyDiscount(9.99, percent(10)), 8.99));
test('range', () => assertThrows(() => percent(120), "percent out of range: 120"));
// @check: plain numbers are rejected
// @ts-expect-error
() => { applyDiscount(80, 25); };
// @end
`
    },
    {
      id: 'br-ids',
      title: 'An id factory',
      instructions: `<p>Write a generic <code>idMaker&lt;Name extends string&gt;(prefix: string)</code> that returns an object with <code>next(): Id&lt;Name&gt;</code> (makes <code>"PREFIX-1"</code>, <code>"PREFIX-2"</code>, ...) and <code>is(s: string): s is Id&lt;Name&gt;</code> (true when the string starts with <code>"PREFIX-"</code> followed by digits). <code>type Id&lt;Name&gt; = Brand&lt;string, Name&gt;</code>.</p>`,
      starter: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Id<Name extends string> = Brand<string, Name>;
`,
      hint: 'let n = 0; return { next: () => (prefix + "-" + ++n) as Id<Name>, is: (s: string): s is Id<Name> => new RegExp("^" + prefix + "-\\d+$").test(s) };',
      solution: ts`declare const brand: unique symbol;
type Brand<T, Name extends string> = T & { readonly [brand]: Name };
type Id<Name extends string> = Brand<string, Name>;

function idMaker<Name extends string>(prefix: string) {
  let n = 0;
  return {
    next: (): Id<Name> => (prefix + "-" + ++n) as Id<Name>,
    is: (s: string): s is Id<Name> => s.startsWith(prefix + "-") && /^\d+$/.test(s.slice(prefix.length + 1))
  };
}`,
      tests: ts`
const users = idMaker<"User">("U");
const orders = idMaker<"Order">("O");
const u1 = users.next(), u2 = users.next(), o1 = orders.next();
test('ids', () => assertEqual([u1, u2, o1], ["U-1", "U-2", "O-1"]));
test('is', () => assertEqual([users.is("U-12"), users.is("O-1"), users.is("U-x")], [true, false, false]));
// @check: ids of different kinds do not mix
const takeUser = (id: Id<"User">) => id;
takeUser(u1);
// @ts-expect-error
() => { takeUser(o1); };
// @end
`
    }
  ],
  quiz: [
    { q: 'What does a brand change at run time?', options: ['It adds a hidden property', 'Nothing: it only exists in the types', 'It freezes the value', 'It wraps the value in an object'], answer: 1, explain: 'The value stays a plain string or number.' },
    { q: 'Why use a <code>unique symbol</code> as the brand key?', options: ['It is faster', 'No other code can write that key, so brands cannot be faked by accident', 'It is required by TypeScript', 'It shows in console.log'], answer: 1, explain: 'Only your constructors can make the branded type.' },
    { q: 'What is the type of <code>a + b</code> when both are <code>Meters</code>?', options: ['Meters', 'number', 'never', 'Brand'], answer: 1, explain: 'Arithmetic drops the brand. Wrap operations in typed helpers.' },
    { q: 'What does "parse, don\'t validate" mean here?', options: ['Never check input', 'Check once and return a type that proves it was checked', 'Use JSON.parse', 'Validate in every function'], answer: 1, explain: 'The branded type carries the proof.' }
  ],
  project: {
    id: 'br-project',
    title: 'Project: A money library',
    instructions: `<p>Build safe money handling with brands:</p>
      <ul>
        <li><code>type Money&lt;C extends string&gt;</code>: a number of <b>cents</b> branded with its currency code.</li>
        <li><code>money&lt;C&gt;(currency: C, amount: number)</code>: takes an amount in whole units (like 19.99) and stores integer cents (rounded). Store the currency in the brand only.</li>
        <li><code>add(a, b)</code> and <code>sub(a, b)</code>: only for the same currency (a type error otherwise). Careful: with <code>(a: Money&lt;C&gt;, b: Money&lt;C&gt;)</code> TypeScript happily infers <code>C = "EUR" | "USD"</code>. Remember <code>NoInfer</code> from Chapter 4.</li>
        <li><code>split(total, parts)</code>: splits into <code>parts</code> amounts that add up exactly to the total (the first ones get the extra cents).</li>
        <li><code>format(m, currency)</code>: returns like <code>"EUR 19.99"</code> (always 2 decimals; negative as <code>"EUR -1.50"</code>).</li>
      </ul>`,
    starter: ts`declare const currency: unique symbol;
type Money<C extends string> = number & { readonly [currency]: C };
`,
    hint: 'split: const base = Math.floor(total / parts), extra = total - base * parts; return Array.from({ length: parts }, (_, i) => (base + (i < extra ? 1 : 0)) as Money<C>).',
    solution: ts`declare const currency: unique symbol;
type Money<C extends string> = number & { readonly [currency]: C };

function money<C extends string>(_currency: C, amount: number): Money<C> {
  return Math.round(amount * 100) as Money<C>;
}

function add<C extends string>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> {
  return (a + b) as Money<C>;
}

function sub<C extends string>(a: Money<C>, b: Money<NoInfer<C>>): Money<C> {
  return (a - b) as Money<C>;
}

function split<C extends string>(total: Money<C>, parts: number): Money<C>[] {
  const base = Math.floor(total / parts);
  const extra = total - base * parts;
  return Array.from({ length: parts }, (_, i) => (base + (i < extra ? 1 : 0)) as Money<C>);
}

function format<C extends string>(m: Money<C>, code: C): string {
  const sign = m < 0 ? "-" : "";
  return code + " " + sign + (Math.abs(m) / 100).toFixed(2);
}`,
    tests: ts`
const lunch = money("EUR", 19.99);
const tip = money("EUR", 3);
test('cents', () => assertEqual([lunch, tip], [1999, 300]));
test('add and format', () => assertEqual(format(add(lunch, tip), "EUR"), "EUR 22.99"));
test('negative', () => assertEqual(format(sub(tip, money("EUR", 4.5)), "EUR"), "EUR -1.50"));
test('split', () => {
  const parts = split(money("EUR", 10), 3);
  assertEqual([parts, parts.reduce((a, b) => a + b, 0)], [[334, 333, 333], 1000]);
});
test('float trap', () => assertEqual(money("USD", 0.1 + 0.2), 30));
// @check: currencies do not mix
const dollars = money("USD", 5);
// @ts-expect-error
() => { add(lunch, dollars); };
// @ts-expect-error
() => { add(lunch, 300); };
// @end
`
  }
});
