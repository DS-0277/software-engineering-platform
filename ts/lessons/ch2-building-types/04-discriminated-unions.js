window.LESSONS.push({
  id: 'discriminated-unions',
  title: 'Discriminated Unions',
  summary: 'The most powerful everyday pattern in TypeScript: unions of objects with a shared tag, switch statements that narrow, exhaustive checks with never, and modelling state so impossible states cannot be written.',
  sections: [
    {
      heading: 'A union with a tag',
      html: `
        <p>A <b>discriminated union</b> (also called a <i>tagged union</i>) is a union of object types that all have one property in common, the <b>tag</b> (or <i>discriminant</i>), whose type is a different literal in each member:</p>
        <pre>type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; width: number; height: number };</pre>
        <p>Check the tag, and TypeScript narrows the whole object to the matching member, so exactly the right properties become available.</p>`,
      examples: [
        {
          code: ts`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; width: number; height: number };

function area(s: Shape): number {
  if (s.kind === "circle") return Math.PI * s.radius ** 2;   // s is the circle member
  if (s.kind === "square") return s.side ** 2;               // s is the square member
  return s.width * s.height;                                 // only rect is left
}

const shapes: Shape[] = [
  { kind: "circle", radius: 1 },
  { kind: "square", side: 3 },
  { kind: "rect", width: 2, height: 5 }
];
console.log(shapes.map((s) => area(s).toFixed(2)));`,
          expect: "[ '3.14', '9.00', '10.00' ]"
        }
      ]
    },
    {
      heading: 'switch narrows too',
      html: `
        <p>A <code>switch</code> on the tag is the classic way to handle every member. Each <code>case</code> narrows the object. It reads like a table: one case per kind.</p>`,
      examples: [
        {
          code: ts`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number };

function describe(s: Shape): string {
  switch (s.kind) {
    case "circle":
      return "a circle with radius " + s.radius;
    case "square":
      return "a square with side " + s.side;
  }
}
console.log(describe({ kind: "square", side: 2 }));`,
          expect: 'a square with side 2'
        },
        {
          caption: 'Using a property from the wrong member is caught:',
          code: ts`type Shape = { kind: "circle"; radius: number } | { kind: "square"; side: number };
function size(s: Shape) {
  switch (s.kind) {
    case "circle": return s.side;
    case "square": return s.side;
  }
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Exhaustiveness checking with never',
      html: `
        <p>What happens when someone adds a new member, say <code>{ kind: "triangle"; ... }</code>, months later? Every function that handles shapes should be updated, and TypeScript can find them for you.</p>
        <p>In the <code>default</code> case, after every member has been handled, the object's type is <code>never</code>. Assign it to a variable of type <code>never</code>. If a member was forgotten, the leftover type is not <code>never</code> any more, and you get a compile error pointing at the exact place to fix.</p>`,
      examples: [
        {
          code: ts`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "triangle"; base: number; height: number };   // just added!

function area(s: Shape): number {
  switch (s.kind) {
    case "circle": return Math.PI * s.radius ** 2;
    case "square": return s.side ** 2;
    default: {
      const unhandled: never = s;     // error: triangle is not handled
      throw new Error("Unknown shape: " + JSON.stringify(unhandled));
    }
  }
}`,
          expectError: true
        }
      ],
      tip: 'A small helper makes this a one-liner: <code>function assertNever(x: never): never { throw new Error("Unexpected: " + JSON.stringify(x)); }</code>, then <code>default: return assertNever(s);</code>'
    },
    {
      heading: 'Make impossible states impossible',
      html: `
        <p>Discriminated unions shine when you model <b>state</b>. Compare two ways to describe loading data:</p>
        <pre>// one object with optional bits: many combinations make no sense
type Bad = { loading: boolean; data?: string[]; error?: string };

// one member per real situation
type Good =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; error: string };</pre>
        <p>With <code>Bad</code>, nothing stops <code>{ loading: true, data: [...], error: "x" }</code>. With <code>Good</code>, data only exists when the request succeeded and an error only when it failed: you <b>cannot</b> write an impossible state, and you cannot forget to check the status before reading <code>data</code>.</p>`,
      examples: [
        {
          code: ts`type RequestState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: string[] }
  | { status: "error"; error: string };

function render(state: RequestState): string {
  switch (state.status) {
    case "idle": return "Press the button";
    case "loading": return "Loading…";
    case "success": return "Got " + state.data.length + " items";
    case "error": return "Failed: " + state.error;
  }
}

console.log(render({ status: "loading" }));
console.log(render({ status: "success", data: ["a", "b"] }));
console.log(render({ status: "error", error: "offline" }));`,
          expect: 'Loading…\nGot 2 items\nFailed: offline'
        }
      ]
    },
    {
      heading: 'Actions and reducers',
      html: `
        <p>The same pattern describes <b>actions</b>: messages that say what happened. A <b>reducer</b> is a function <code>(state, action) =&gt; newState</code>. React's <code>useReducer</code>, Redux and many game loops work this way, and with a discriminated union every action carries exactly the data it needs.</p>`,
      examples: [
        {
          code: ts`type Action =
  | { type: "add"; amount: number }
  | { type: "reset" }
  | { type: "multiply"; by: number };

function reducer(count: number, action: Action): number {
  switch (action.type) {
    case "add": return count + action.amount;
    case "multiply": return count * action.by;
    case "reset": return 0;
  }
}

const actions: Action[] = [{ type: "add", amount: 5 }, { type: "multiply", by: 3 }, { type: "add", amount: 1 }];
console.log(actions.reduce(reducer, 0));`,
          expect: '16'
        }
      ]
    },
    {
      heading: 'Destructuring keeps the link',
      html: `
        <p>Since TypeScript 4.6, you can even destructure the tag and the data into separate variables and narrowing still works, as long as they come from the same <code>const</code> destructuring.</p>`,
      examples: [
        {
          code: ts`type Result = { ok: true; value: number } | { ok: false; message: string };

function show(r: Result): string {
  const { ok } = r;
  if (ok) return "value " + r.value;
  return "error " + r.message;
}

console.log(show({ ok: true, value: 7 }), "|", show({ ok: false, message: "nope" }));`,
          expect: 'value 7 | error nope'
        }
      ]
    }
  ],
  mistakes: [
    'Giving the tag type <code>string</code> instead of a literal. Each member needs a different literal like <code>"circle"</code>.',
    'Forgetting the exhaustive <code>never</code> check, so a new member silently falls into a wrong default.',
    'Modelling state with many optional properties and booleans. Use one union member per real situation.',
    'Creating objects with <code>let</code> or without a type, so the tag widens to <code>string</code>. Annotate the variable with the union type.'
  ],
  recap: [
    'A discriminated union: object types sharing a tag property with a different literal type each.',
    'Checking the tag (<code>if</code> or <code>switch</code>) narrows the whole object.',
    '<code>const x: never = value</code> in the default case makes TypeScript report forgotten members.',
    'Model state as one member per situation, so impossible states cannot be written.',
    'Actions plus a reducer are discriminated unions in action.'
  ],
  exercises: [
    {
      id: 'du-area',
      title: 'Perimeters',
      instructions: `<p>Write <code>perimeter(s: Shape): number</code> using a <code>switch</code> on <code>kind</code>: circle 2πr, square 4 × side, rect 2 × (width + height).</p>`,
      starter: ts`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; width: number; height: number };

function perimeter(s: Shape): number {
  return 0;
}`,
      hint: 'switch (s.kind) { case "circle": return 2 * Math.PI * s.radius; ... }',
      solution: ts`type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rect"; width: number; height: number };

function perimeter(s: Shape): number {
  switch (s.kind) {
    case "circle": return 2 * Math.PI * s.radius;
    case "square": return 4 * s.side;
    case "rect": return 2 * (s.width + s.height);
  }
}`,
      tests: ts`
test('circle', () => assertEqual(perimeter({ kind: "circle", radius: 1 }), 2 * Math.PI));
test('square', () => assertEqual(perimeter({ kind: "square", side: 3 }), 12));
test('rect', () => assertEqual(perimeter({ kind: "rect", width: 2, height: 5 }), 14));
`
    },
    {
      id: 'du-never',
      title: 'Catch the missing case',
      instructions: `<p>A new <code>"refund"</code> transaction was added. Add an exhaustive check (<code>const unhandled: never = t;</code> in a <code>default</code> case) to <code>signedAmount</code>, read the error it gives, then handle <code>refund</code>: refunds count as money coming <b>in</b> (positive).</p>`,
      starter: ts`type Transaction =
  | { kind: "deposit"; amount: number }
  | { kind: "withdrawal"; amount: number }
  | { kind: "refund"; amount: number; reason: string };

function signedAmount(t: Transaction): number {
  switch (t.kind) {
    case "deposit": return t.amount;
    case "withdrawal": return -t.amount;
  }
  return 0;
}`,
      hint: 'Add case "refund": return t.amount; and replace return 0 with default: { const unhandled: never = t; throw new Error("unknown"); }',
      solution: ts`type Transaction =
  | { kind: "deposit"; amount: number }
  | { kind: "withdrawal"; amount: number }
  | { kind: "refund"; amount: number; reason: string };

function signedAmount(t: Transaction): number {
  switch (t.kind) {
    case "deposit": return t.amount;
    case "withdrawal": return -t.amount;
    case "refund": return t.amount;
    default: {
      const unhandled: never = t;
      throw new Error("Unknown transaction: " + JSON.stringify(unhandled));
    }
  }
}`,
      tests: ts`
test('deposit and withdrawal', () => { assertEqual(signedAmount({ kind: "deposit", amount: 5 }), 5); assertEqual(signedAmount({ kind: "withdrawal", amount: 5 }), -5); });
test('refund is positive', () => assertEqual(signedAmount({ kind: "refund", amount: 9, reason: "broken" }), 9));
test('has an exhaustive never check', () => assert(/:\s*never\s*=/.test(source), 'Add const unhandled: never = t; in a default case.'));
`
    },
    {
      id: 'du-state',
      title: 'Model a download',
      instructions: `<p>Create <code>type Download</code> with four members:</p>
        <ul><li><code>{ state: "queued" }</code></li><li><code>{ state: "downloading"; percent: number }</code></li><li><code>{ state: "done"; file: string }</code></li><li><code>{ state: "failed"; reason: string }</code></li></ul>
        <p>Write <code>label(d: Download): string</code> giving <code>"Queued"</code>, <code>"42%"</code>, <code>"Saved report.pdf"</code>, <code>"Failed: timeout"</code>.</p>`,
      starter: ts`type Download = { state: string; percent?: number; file?: string; reason?: string };

function label(d: Download): string {
  return d.state;
}`,
      hint: 'type Download = | { state: "queued" } | { state: "downloading"; percent: number } | ...',
      solution: ts`type Download =
  | { state: "queued" }
  | { state: "downloading"; percent: number }
  | { state: "done"; file: string }
  | { state: "failed"; reason: string };

function label(d: Download): string {
  switch (d.state) {
    case "queued": return "Queued";
    case "downloading": return d.percent + "%";
    case "done": return "Saved " + d.file;
    case "failed": return "Failed: " + d.reason;
  }
}`,
      tests: ts`
// @check: an impossible state cannot be written
// @ts-expect-error
const bad: Download = { state: "done", reason: "x" };
// @check: a queued download has no percent
// @ts-expect-error
const bad2: Download = { state: "queued", percent: 5 };
// @end
test('labels', () => assertEqual([label({ state: "queued" }), label({ state: "downloading", percent: 42 }), label({ state: "done", file: "report.pdf" }), label({ state: "failed", reason: "timeout" })], ["Queued", "42%", "Saved report.pdf", "Failed: timeout"]));
`
    }
  ],
  quiz: [
    {
      q: 'What makes a union "discriminated"?',
      options: ['It has exactly two members', 'Every member has a common property with a different literal type', 'It uses interfaces', 'It contains null'],
      answer: 1,
      explain: 'The shared literal tag lets TypeScript tell the members apart.'
    },
    {
      q: 'In <code>case "circle":</code> of <code>switch (s.kind)</code>, what is the type of s?',
      options: ['Shape', 'The circle member of the union', 'string', 'never'],
      answer: 1,
      explain: 'The case narrows s to the member with kind "circle".'
    },
    {
      q: 'Why assign the value to a <code>never</code> variable in the default case?',
      options: ['To make the code faster', 'So TypeScript reports an error if any member is not handled', 'To delete the value', 'It is required by switch'],
      answer: 1,
      explain: 'If something is left over, it is not never, so the assignment fails to compile.'
    },
    {
      q: 'Why is <code>{ loading: boolean; data?: T; error?: string }</code> a weak model?',
      options: ['It is too short', 'It allows impossible combinations, like loading with an error and data', 'Booleans are slow', 'It is not valid TypeScript'],
      answer: 1,
      explain: 'A discriminated union allows only the states that can really happen.'
    },
    {
      q: 'What is a reducer?',
      options: ['A function (state, action) => new state', 'A function that deletes data', 'A type of loop', 'A compiler setting'],
      answer: 0,
      explain: 'Reducers combine a state and an action into the next state.'
    }
  ],
  project: {
    id: 'du-cart',
    title: 'Project: Shopping cart reducer',
    instructions: `<p>Build a shopping cart driven by actions.</p>
      <ol>
        <li><code>type Line = { sku: string; price: number; qty: number }</code> and <code>type Cart = { lines: Line[]; coupon: string | null }</code>.</li>
        <li><code>type CartAction</code> with members:
          <ul><li><code>{ type: "add"; sku: string; price: number }</code>: adds 1 to the line's qty, or a new line with qty 1</li>
          <li><code>{ type: "remove"; sku: string }</code>: removes the line</li>
          <li><code>{ type: "setQty"; sku: string; qty: number }</code>: sets qty; qty 0 or less removes the line</li>
          <li><code>{ type: "applyCoupon"; code: string }</code></li>
          <li><code>{ type: "clear" }</code>: empty cart, no coupon</li></ul></li>
        <li><code>cartReducer(cart: Cart, action: CartAction): Cart</code> returns a <b>new</b> cart (never change the old one), with an exhaustive <code>never</code> check.</li>
        <li><code>total(cart: Cart): number</code>: the sum of price × qty, with 10% off when the coupon is <code>"SAVE10"</code>, rounded to 2 decimals.</li>
      </ol>`,
    starter: ts`type Line = { sku: string; price: number; qty: number };
type Cart = { lines: Line[]; coupon: string | null };
`,
    hint: 'For "add": const found = cart.lines.find(l => l.sku === action.sku); if found, map the lines and replace that one with { ...l, qty: l.qty + 1 }; else return { ...cart, lines: [...cart.lines, { sku, price, qty: 1 }] }.',
    solution: ts`type Line = { sku: string; price: number; qty: number };
type Cart = { lines: Line[]; coupon: string | null };

type CartAction =
  | { type: "add"; sku: string; price: number }
  | { type: "remove"; sku: string }
  | { type: "setQty"; sku: string; qty: number }
  | { type: "applyCoupon"; code: string }
  | { type: "clear" };

function cartReducer(cart: Cart, action: CartAction): Cart {
  switch (action.type) {
    case "add": {
      const found = cart.lines.some((l) => l.sku === action.sku);
      const lines = found
        ? cart.lines.map((l) => (l.sku === action.sku ? { ...l, qty: l.qty + 1 } : l))
        : [...cart.lines, { sku: action.sku, price: action.price, qty: 1 }];
      return { ...cart, lines };
    }
    case "remove":
      return { ...cart, lines: cart.lines.filter((l) => l.sku !== action.sku) };
    case "setQty":
      if (action.qty <= 0) return { ...cart, lines: cart.lines.filter((l) => l.sku !== action.sku) };
      return { ...cart, lines: cart.lines.map((l) => (l.sku === action.sku ? { ...l, qty: action.qty } : l)) };
    case "applyCoupon":
      return { ...cart, coupon: action.code };
    case "clear":
      return { lines: [], coupon: null };
    default: {
      const unhandled: never = action;
      throw new Error("Unknown action " + JSON.stringify(unhandled));
    }
  }
}

function total(cart: Cart): number {
  const sum = cart.lines.reduce((s, l) => s + l.price * l.qty, 0);
  const discounted = cart.coupon === "SAVE10" ? sum * 0.9 : sum;
  return Math.round(discounted * 100) / 100;
}`,
    tests: ts`
// @check: CartAction members carry the right data
const a1: CartAction = { type: "add", sku: "x", price: 1 };
const a2: CartAction = { type: "clear" };
// @ts-expect-error
const a3: CartAction = { type: "remove" };
// @end
const empty: Cart = { lines: [], coupon: null };
const actions: CartAction[] = [
  { type: "add", sku: "tea", price: 4 },
  { type: "add", sku: "cup", price: 10 },
  { type: "add", sku: "tea", price: 4 },
  { type: "setQty", sku: "cup", qty: 3 }
];
const cart = actions.reduce(cartReducer, empty);
test('adds and sets quantities', () => assertEqual(cart.lines, [{ sku: "tea", price: 4, qty: 2 }, { sku: "cup", price: 10, qty: 3 }]));
test('total', () => assertEqual(total(cart), 38));
test('coupon', () => assertEqual(total(cartReducer(cart, { type: "applyCoupon", code: "SAVE10" })), 34.2));
test('remove and setQty 0', () => {
  assertEqual(cartReducer(cart, { type: "remove", sku: "tea" }).lines.length, 1);
  assertEqual(cartReducer(cart, { type: "setQty", sku: "tea", qty: 0 }).lines.length, 1);
});
test('clear', () => assertEqual(cartReducer(cart, { type: "clear" }), { lines: [], coupon: null }));
test('the old cart never changes', () => { cartReducer(cart, { type: "add", sku: "tea", price: 4 }); assertEqual(cart.lines[0].qty, 2); assertEqual(empty.lines.length, 0); });
test('exhaustive check', () => assert(/:\s*never\s*=/.test(source), 'Add the never check in the default case.'));
`,
    stretch: [
      'Add an <code>"undo"</code> action by keeping a history of carts.',
      'Reject coupons other than SAVE10 by keeping <code>coupon</code> as <code>"SAVE10" | null</code>.'
    ]
  }
});
