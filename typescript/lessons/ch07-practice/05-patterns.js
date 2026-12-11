window.LESSONS.push({
  id: 'patterns',
  title: 'Type-Safe Design Patterns',
  summary: 'Proven patterns that let the compiler prevent bugs: branded types for IDs and units, parse-don\'t-validate, exhaustive state machines, a typed builder, and dependency injection with interfaces.',
  sections: [
    {
      heading: 'Make illegal states unrepresentable',
      html: `
        <p>The big idea behind every pattern in this lesson: design types so that <b>wrong programs do not compile</b>. Instead of remembering rules ("never pass a user id where an order id is expected", "only send emails that were checked"), encode them in types. You met the first example in Chapter 2: a discriminated union instead of a bag of optional fields.</p>`
    },
    {
      heading: 'Branded types',
      html: `
        <p>Structural typing means two <code>string</code> types are interchangeable, so a <code>UserId</code> alias for string protects nothing. A <b>brand</b> adds an invisible tag property that only exists in the type, making the types incompatible:</p>
        <pre>type UserId = string &amp; { readonly __brand: "UserId" };</pre>
        <p>You create branded values through one function (often one that validates), and from then on the compiler keeps them apart. At run time they are plain strings: zero cost.</p>`,
      examples: [
        {
          code: ts`declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

type UserId = Brand<string, "UserId">;
type OrderId = Brand<string, "OrderId">;

const userId = (s: string) => s as UserId;      // the only place we assert
const orderId = (s: string) => s as OrderId;

function cancelOrder(id: OrderId): string { return "cancelled " + id; }

const u = userId("u-42");
const o = orderId("o-7");
console.log(cancelOrder(o), u.toUpperCase());   // still a string for reading
cancelOrder(u);                                  // error: a UserId is not an OrderId`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Parse, don\'t validate',
      html: `
        <p>A validator that returns <code>boolean</code> forgets what it learned: the next function gets a plain <code>string</code> again and may have to check again (or forget to). A <b>parser</b> returns a <b>new, more precise type</b> that proves the check happened. Combine it with brands:</p>`,
      examples: [
        {
          code: ts`declare const brand: unique symbol;
type Email = string & { readonly [brand]: "Email" };
type Percent = number & { readonly [brand]: "Percent" };

function parseEmail(text: string): Email | null {
  const t = text.trim().toLowerCase();
  return /^[^@\s]+@[^@\s]+\.[a-z]+$/.test(t) ? (t as Email) : null;
}
function parsePercent(n: number): Percent | null {
  return n >= 0 && n <= 100 ? (n as Percent) : null;
}

function sendDiscount(to: Email, off: Percent): string {
  return "Sending " + off + "% off to " + to;        // no checks needed here
}

const email = parseEmail("  Ada@Example.com ");
const off = parsePercent(15);
if (email && off !== null) console.log(sendDiscount(email, off));
console.log(parseEmail("nope"), parsePercent(120));`,
          expect: 'Sending 15% off to ada@example.com\nnull null'
        }
      ]
    },
    {
      heading: 'Units of measure',
      html: `
        <p>Brands also stop unit mix-ups (a famous cause of real disasters). Only functions that convert can turn one unit into another:</p>`,
      examples: [
        {
          code: ts`declare const unit: unique symbol;
type Meters = number & { readonly [unit]: "m" };
type Feet = number & { readonly [unit]: "ft" };

const meters = (n: number) => n as Meters;
const feet = (n: number) => n as Feet;
const toMeters = (f: Feet): Meters => meters(f * 0.3048);

function addAltitude(a: Meters, b: Meters): Meters { return meters(a + b); }

const runway = meters(1200);
const climb = feet(3000);
console.log(addAltitude(runway, toMeters(climb)).toFixed(1));
addAltitude(runway, climb);       // error: Feet are not Meters`,
          expectError: true
        }
      ]
    },
    {
      heading: 'A typed state machine',
      html: `
        <p>Combine a discriminated union for <b>states</b> with a map of allowed <b>transitions</b>. The compiler then rejects impossible moves, and every state carries exactly the data it needs.</p>`,
      examples: [
        {
          code: ts`type State =
  | { name: "draft"; text: string }
  | { name: "review"; text: string; reviewer: string }
  | { name: "published"; text: string; url: string };

type Transitions = { draft: "review"; review: "draft" | "published"; published: never };
type StateName = State["name"];
type StateOf<N extends StateName> = Extract<State, { name: N }>;

function move<F extends StateName, T extends Transitions[F]>(from: StateOf<F>, to: StateOf<T>): StateOf<T> {
  console.log(from.name + " → " + to.name);
  return to;
}

const d: StateOf<"draft"> = { name: "draft", text: "Hi" };
const r = move(d, { name: "review", text: d.text, reviewer: "Grace" });
const p = move(r, { name: "published", text: r.text, url: "/hi" });
console.log(p.url);`,
          expect: 'draft → review\nreview → published\n/hi'
        },
        {
          code: ts`type State = { name: "draft" } | { name: "review" } | { name: "published" };
type Transitions = { draft: "review"; review: "draft" | "published"; published: never };
type StateOf<N extends State["name"]> = Extract<State, { name: N }>;
declare function move<F extends State["name"], T extends Transitions[F]>(from: StateOf<F>, to: StateOf<T>): StateOf<T>;

move({ name: "draft" }, { name: "published" });     // error: draft cannot go straight to published`,
          expectError: true
        }
      ]
    },
    {
      heading: 'A typed builder',
      html: `
        <p>A builder collects settings step by step. With generics, the builder's type can <b>remember which steps were done</b>, so <code>build()</code> only exists once every required setting is present:</p>`,
      examples: [
        {
          code: ts`type Req = { url: string; method: "GET" | "POST"; body?: string };

class RequestBuilder<Has extends Partial<Req> = {}> {
  constructor(private parts: Has) {}
  static create() { return new RequestBuilder({}); }

  url(url: string) { return new RequestBuilder({ ...this.parts, url }); }
  method<M extends Req["method"]>(method: M) { return new RequestBuilder({ ...this.parts, method }); }
  body(body: string) { return new RequestBuilder({ ...this.parts, body }); }

  build(this: RequestBuilder<{ url: string; method: Req["method"] }>): Req {
    return this.parts as Req;
  }
}

const req = RequestBuilder.create().url("/users").method("POST").body("{}").build();
console.log(req);
RequestBuilder.create().url("/users").build();       // error: method was never set`,
          expectError: true
        }
      ],
      tip: 'The <code>this:</code> parameter on <code>build</code> says "you may only call me on a builder that has url and method". It is a fake parameter: callers never pass it.'
    },
    {
      heading: 'Dependency injection with interfaces',
      html: `
        <p>Code that talks to the outside world (clock, network, storage, randomness) is hard to test. Depend on a small <b>interface</b> instead, and pass the real thing in production and a fake in tests (Chapter 3 showed this with classes). TypeScript makes sure every fake really matches.</p>`,
      examples: [
        {
          code: ts`interface Clock { now(): Date }
interface Mailer { send(to: string, text: string): Promise<void> }

function makeReminders(deps: { clock: Clock; mailer: Mailer }) {
  return {
    async remind(user: { email: string; due: Date }): Promise<boolean> {
      if (deps.clock.now() < user.due) return false;
      await deps.mailer.send(user.email, "Your book is due!");
      return true;
    }
  };
}

const sent: string[] = [];
const fakeClock: Clock = { now: () => new Date("2026-12-10") };
const fakeMailer: Mailer = { send: async (to) => { sent.push(to); } };

const r = makeReminders({ clock: fakeClock, mailer: fakeMailer });
console.log(await r.remind({ email: "ada@x.dev", due: new Date("2026-12-01") }), await r.remind({ email: "bob@x.dev", due: new Date("2027-01-01") }), sent);`,
          expect: "true false [ 'ada@x.dev' ]"
        }
      ]
    }
  ],
  mistakes: [
    'Using plain aliases (<code>type UserId = string</code>) and expecting protection. Aliases are just names.',
    'Asserting brands all over the code. Create branded values in one parsing function.',
    'Returning booleans from validators, so the proof is lost. Return the parsed, narrower type.',
    'Over-engineering: use these patterns where mix-ups are likely and costly.'
  ],
  recap: [
    'Make illegal states unrepresentable; let the compiler enforce rules.',
    'Brands (<code>T &amp; { [brand]: "X" }</code>) separate same-shaped types at zero run-time cost.',
    'Parse, don\'t validate: return a type that proves the check.',
    'State machines: a union of states plus a transition map.',
    'Builders can track completed steps in their type; <code>this:</code> parameters restrict calls.',
    'Depend on interfaces to inject fakes in tests.'
  ],
  exercises: [
    {
      id: 'pt-brand',
      title: 'Brand the IDs',
      instructions: `<p>Make <code>ProductId</code> and <code>CustomerId</code> branded types (using the <code>Brand</code> helper) so that passing a customer id to <code>getProduct</code> is a type error. Write <code>productId(s: string): ProductId</code> and <code>customerId(s: string): CustomerId</code> that throw <code>new Error("Bad id")</code> unless the string starts with <code>"p_"</code> / <code>"c_"</code>.</p>`,
      starter: ts`declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

type ProductId = string;
type CustomerId = string;

function getProduct(id: ProductId): string {
  return "product " + id;
}`,
      hint: 'type ProductId = Brand<string, "ProductId">; function productId(s: string): ProductId { if (!s.startsWith("p_")) throw new Error("Bad id"); return s as ProductId; }',
      solution: ts`declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

type ProductId = Brand<string, "ProductId">;
type CustomerId = Brand<string, "CustomerId">;

function productId(s: string): ProductId {
  if (!s.startsWith("p_")) throw new Error("Bad id");
  return s as ProductId;
}
function customerId(s: string): CustomerId {
  if (!s.startsWith("c_")) throw new Error("Bad id");
  return s as CustomerId;
}

function getProduct(id: ProductId): string {
  return "product " + id;
}`,
      tests: ts`
// @check: ids cannot be mixed up
() => {
  // @ts-expect-error
  getProduct(customerId("c_1"));
  // @ts-expect-error
  getProduct("p_1");
};
// @end
test('valid', () => assertEqual(getProduct(productId("p_9")), "product p_9"));
test('invalid', () => { assertThrows(() => productId("c_1"), "Bad id"); assertThrows(() => customerId("x"), "Bad id"); });
`
    },
    {
      id: 'pt-parse',
      title: 'Parse a non-empty list',
      instructions: `<p>Write <code>type NonEmpty&lt;T&gt; = [T, ...T[]]</code> and <code>parseNonEmpty&lt;T&gt;(items: T[]): NonEmpty&lt;T&gt; | null</code>. Then <code>first(items: NonEmpty&lt;T&gt;): T</code> can return <code>items[0]</code> with no undefined in its type.</p>`,
      starter: ts`function parseNonEmpty(items: any[]): any {
  return items;
}

function first(items: any[]): any {
  return items[0];
}`,
      hint: 'return items.length > 0 ? (items as NonEmpty<T>) : null;',
      solution: ts`type NonEmpty<T> = [T, ...T[]];

function parseNonEmpty<T>(items: T[]): NonEmpty<T> | null {
  return items.length > 0 ? (items as NonEmpty<T>) : null;
}

function first<T>(items: NonEmpty<T>): T {
  return items[0];
}`,
      tests: ts`
// @check: first needs a NonEmpty
const ok = parseNonEmpty([3, 4]);
if (ok) { const f = first(ok); typeIs<Equal<typeof f, number>>(); }
() => {
  // @ts-expect-error
  first([]);
};
// @end
test('parse', () => { assertEqual(parseNonEmpty([]), null); assertEqual(first(parseNonEmpty(["a", "b"])!), "a"); });
`
    }
  ],
  quiz: [
    {
      q: 'Why does <code>type UserId = string</code> not stop mix-ups?',
      options: ['It does', 'An alias is just another name for string', 'Strings cannot be ids', 'It needs strict'],
      answer: 1,
      explain: 'Structural typing treats it exactly like string.'
    },
    {
      q: 'What does a brand cost at run time?',
      options: ['An extra object', 'Nothing: it exists only in the type', 'A Symbol per value', 'A wrapper class'],
      answer: 1,
      explain: 'The value is still a plain string or number.'
    },
    {
      q: '"Parse, don\'t validate" means…',
      options: ['Never check input', 'Return a narrower type that proves the check happened', 'Use JSON.parse', 'Validate twice'],
      answer: 1,
      explain: 'The type carries the proof to the rest of the program.'
    },
    {
      q: 'What does a <code>this:</code> parameter on a method do?',
      options: ['Adds a real argument', 'Restricts which objects the method may be called on', 'Binds this', 'Nothing'],
      answer: 1,
      explain: 'It is a type-only parameter checked at the call site.'
    }
  ],
  project: {
    id: 'pt-checkout',
    title: 'Project: A checkout flow that cannot go wrong',
    instructions: `<p>Model an online checkout where the compiler prevents skipped steps.</p>
      <ol>
        <li>Brands: <code>type Cents = Brand&lt;number, "Cents"&gt;</code> with <code>cents(n: number): Cents</code> that throws <code>"Invalid amount"</code> for negative or non-integer numbers.</li>
        <li>States: <code>Cart = { step: "cart"; items: { sku: string; price: Cents; qty: number }[] }</code>, <code>Shipping = { step: "shipping"; items; address: string }</code>, <code>Paid = { step: "paid"; items; address: string; total: Cents; receipt: string }</code>.</li>
        <li><code>toShipping(c: Cart, address: string): Shipping</code> (throw <code>"Cart is empty"</code> if no items, <code>"Address required"</code> if blank).</li>
        <li><code>pay(s: Shipping, pay: (amount: Cents) =&gt; string): Paid</code>: total = sum of price × qty; the callback returns a receipt id.</li>
        <li><code>summary(state: Cart | Shipping | Paid): string</code> with an exhaustive switch: <code>"2 items in cart"</code>, <code>"Shipping to Oslo"</code>, <code>"Paid 1250 (R-1)"</code>.</li>
      </ol>
      <p><code>pay</code> called with a Cart must be a type error.</p>`,
    starter: ts`declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };
`,
    hint: 'const total = cents(s.items.reduce((t, i) => t + i.price * i.qty, 0)); return { ...s, step: "paid", total, receipt: pay(total) };',
    solution: ts`declare const brand: unique symbol;
type Brand<T, B extends string> = T & { readonly [brand]: B };

type Cents = Brand<number, "Cents">;
function cents(n: number): Cents {
  if (!Number.isInteger(n) || n < 0) throw new Error("Invalid amount");
  return n as Cents;
}

type Item = { sku: string; price: Cents; qty: number };
type Cart = { step: "cart"; items: Item[] };
type Shipping = { step: "shipping"; items: Item[]; address: string };
type Paid = { step: "paid"; items: Item[]; address: string; total: Cents; receipt: string };

function toShipping(c: Cart, address: string): Shipping {
  if (c.items.length === 0) throw new Error("Cart is empty");
  if (address.trim() === "") throw new Error("Address required");
  return { step: "shipping", items: c.items, address: address.trim() };
}

function pay(s: Shipping, charge: (amount: Cents) => string): Paid {
  const total = cents(s.items.reduce((t, i) => t + i.price * i.qty, 0));
  return { step: "paid", items: s.items, address: s.address, total, receipt: charge(total) };
}

function summary(state: Cart | Shipping | Paid): string {
  switch (state.step) {
    case "cart": return state.items.length + " items in cart";
    case "shipping": return "Shipping to " + state.address;
    case "paid": return "Paid " + state.total + " (" + state.receipt + ")";
    default: {
      const never: never = state;
      return never;
    }
  }
}`,
    tests: ts`
const cart: Cart = { step: "cart", items: [{ sku: "pen", price: cents(250), qty: 3 }, { sku: "ink", price: cents(500), qty: 1 }] };
// @check: steps cannot be skipped
() => {
  // @ts-expect-error
  pay(cart, () => "R");
  // @ts-expect-error
  const bad: Item = { sku: "x", price: 5, qty: 1 };
};
// @end
test('flow', () => {
  const s = toShipping(cart, " Oslo ");
  const p = pay(s, (amount) => "R-" + (amount > 0 ? 1 : 0));
  assertEqual(summary(cart), "2 items in cart");
  assertEqual(summary(s), "Shipping to Oslo");
  assertEqual(summary(p), "Paid 1250 (R-1)");
});
test('errors', () => {
  assertThrows(() => toShipping({ step: "cart", items: [] }, "Oslo"), "Cart is empty");
  assertThrows(() => toShipping(cart, "  "), "Address required");
  assertThrows(() => cents(-1), "Invalid amount");
  assertThrows(() => cents(1.5), "Invalid amount");
});
`,
    stretch: [
      'Add a <code>"cancelled"</code> state that is reachable from cart and shipping only.',
      'Add a branded <code>Sku</code> type with a parser.'
    ]
  }
});
