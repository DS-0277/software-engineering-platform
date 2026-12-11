window.LESSONS.push({
  id: 'enums',
  title: 'Enums and Constant Objects',
  summary: 'Named sets of constants: numeric and string enums, what they compile to, and the modern alternative many teams prefer, a const object with a literal union.',
  sections: [
    {
      heading: 'What is an enum?',
      html: `
        <p>An <b>enum</b> (short for enumeration) gives friendly names to a fixed set of values. It is one of the few TypeScript features that is <b>not just types</b>: an enum creates a real JavaScript object that exists at run time.</p>`,
      examples: [
        {
          code: ts`enum Direction {
  Up,
  Down,
  Left,
  Right
}

function move(dir: Direction): string {
  if (dir === Direction.Up) return "moving up";
  return "moving somewhere else";
}

console.log(Direction.Up, Direction.Right);   // the values are numbers 0..3
console.log(move(Direction.Up));`,
          expect: '0 3\nmoving up'
        }
      ]
    },
    {
      heading: 'Numeric enums',
      html: `
        <p>By default the members get the numbers 0, 1, 2… You can set a starting number, or any number for each member. Numeric enums also get a <b>reverse mapping</b>: <code>Direction[0]</code> gives back the name <code>"Up"</code>.</p>
        <p>Look at what the compiler makes of an enum in the lab below the next section: it is a small function that fills an object in both directions.</p>`,
      examples: [
        {
          code: ts`enum HttpStatus {
  OK = 200,
  Created = 201,
  NotFound = 404,
  ServerError = 500
}

console.log(HttpStatus.NotFound);
console.log(HttpStatus[404]);           // reverse mapping: "NotFound"
const s: HttpStatus = HttpStatus.Created;
console.log(s === 201);`,
          expect: '404\nNotFound\ntrue'
        }
      ]
    },
    {
      heading: 'String enums',
      html: `
        <p>In a <b>string enum</b> every member gets a string value. They have no reverse mapping, but their values are readable when you print or store them ("Active" is clearer in a log than 1). Most teams that use enums use string enums.</p>`,
      examples: [
        {
          code: ts`enum Status {
  Active = "ACTIVE",
  Paused = "PAUSED",
  Closed = "CLOSED"
}

function canEdit(s: Status): boolean {
  return s === Status.Active;
}

console.log(Status.Paused, canEdit(Status.Active));
console.log(canEdit("ACTIVE"));    // error: a plain string is not a Status`,
          expectError: true
        }
      ],
      tip: 'String enums are <b>nominal</b>: even the exact string <code>"ACTIVE"</code> is not accepted where a <code>Status</code> is needed. You must write <code>Status.Active</code>. Some people like that strictness; others find it awkward with JSON data.'
    },
    {
      heading: 'What enums compile to',
      html: `
        <p>Because enums produce JavaScript, they do not fit the "types are just erased" model. This matters for modern tools: Node's built-in TypeScript support (type stripping) and the <code>erasableSyntaxOnly</code> setting reject enums, because they cannot simply be deleted. <code>const enum</code> (values inlined at compile time) has similar problems with tools that compile one file at a time.</p>
        <p>Try it: type an enum on the left and look at the JavaScript.</p>`
    },
    {
      heading: 'The modern alternative: as const objects',
      html: `
        <p>Many teams now skip enums and use a plain object with <code>as const</code>, plus a union type made from its values. You get named constants <b>and</b> a literal union that accepts plain strings, with nothing but ordinary JavaScript at run time:</p>
        <pre>const Status = { Active: "ACTIVE", Paused: "PAUSED", Closed: "CLOSED" } as const;
type Status = (typeof Status)[keyof typeof Status];   // "ACTIVE" | "PAUSED" | "CLOSED"</pre>
        <p>The type line looks scary now; Chapter 4 explains <code>typeof</code>, <code>keyof</code> and <code>T[K]</code> in detail. Read it as "all the values of the Status object". Using the same name for the value and the type is allowed, because values and types live in separate worlds.</p>`,
      examples: [
        {
          code: ts`const Status = {
  Active: "ACTIVE",
  Paused: "PAUSED",
  Closed: "CLOSED"
} as const;
type Status = (typeof Status)[keyof typeof Status];

function canEdit(s: Status): boolean {
  return s === Status.Active;
}

console.log(canEdit(Status.Active));
console.log(canEdit("PAUSED"));         // a plain string literal works too
console.log(Object.values(Status));     // easy to list all values`,
          expect: "true\nfalse\n[ 'ACTIVE', 'PAUSED', 'CLOSED' ]"
        }
      ]
    },
    {
      heading: 'Or just a union',
      html: `
        <p>Often you do not need the object at all: <code>type Status = "ACTIVE" | "PAUSED" | "CLOSED"</code> is the simplest option, has zero run-time cost, and autocompletes in editors. Reach for an object when you also want to loop over the values or refer to them by a name.</p>
        <table class="tbl">
          <tr><th></th><th>enum</th><th>as const object</th><th>literal union</th></tr>
          <tr><td>Exists at run time</td><td>yes (generated code)</td><td>yes (a plain object)</td><td>no</td></tr>
          <tr><td>Accepts plain <code>"ACTIVE"</code></td><td>no (string enums)</td><td>yes</td><td>yes</td></tr>
          <tr><td>List all values</td><td><code>Object.values</code> (careful with numeric reverse mapping)</td><td><code>Object.values</code></td><td>no</td></tr>
          <tr><td>Works with type stripping</td><td>no</td><td>yes</td><td>yes</td></tr>
        </table>`
    }
  ],
  mistakes: [
    'Forgetting that numeric enums accept any number in older TypeScript versions, and that <code>Object.values</code> on them includes the names too (reverse mapping).',
    'Passing a plain string where a string enum is expected. Use <code>Status.Active</code>, or switch to a union.',
    'Using <code>const enum</code> in a library or with single-file tools. It can break when files are compiled separately.',
    'Writing <code>typeof Status[keyof typeof Status]</code> without brackets around <code>typeof Status</code>. It still works here, but the brackets make the meaning clear.'
  ],
  recap: [
    'Enums give names to a set of values and exist at run time.',
    'Numeric enums count from 0 and have a reverse mapping; string enums do not.',
    'String enums only accept their own members, not equal plain strings.',
    'A modern alternative: an <code>as const</code> object plus <code>type T = (typeof Obj)[keyof typeof Obj]</code>.',
    'Often the simplest choice is a literal union like <code>"a" | "b"</code>.'
  ],
  exercises: [
    {
      id: 'en-level',
      title: 'A string enum',
      instructions: `<p>Create a string enum <code>LogLevel</code> with <code>Debug = "debug"</code>, <code>Info = "info"</code>, <code>Warn = "warn"</code>, <code>Error = "error"</code>. Write <code>format(level: LogLevel, message: string): string</code> returning <code>"[WARN] Disk almost full"</code> (the level in capitals).</p>`,
      starter: ts`// enum LogLevel { ... }

function format(level: string, message: string): string {
  return "";
}`,
      hint: 'return "[" + level.toUpperCase() + "] " + message;  (a string enum value is a string)',
      solution: ts`enum LogLevel {
  Debug = "debug",
  Info = "info",
  Warn = "warn",
  Error = "error"
}

function format(level: LogLevel, message: string): string {
  return "[" + level.toUpperCase() + "] " + message;
}`,
      tests: ts`
// @check: format only accepts LogLevel
// @ts-expect-error
format("warn", "x");
// @end
test('values', () => assertEqual([LogLevel.Debug, LogLevel.Error], ["debug", "error"]));
test('format', () => assertEqual(format(LogLevel.Warn, "Disk almost full"), "[WARN] Disk almost full"));
`
    },
    {
      id: 'en-const-object',
      title: 'From enum to const object',
      instructions: `<p>Rewrite the <code>Color</code> enum as an <code>as const</code> object with the same names and values, plus a type <code>Color</code> that is the union of its values (<code>"#f00" | "#0f0" | "#00f"</code>). Keep <code>paint</code> working, and make it accept plain strings like <code>"#0f0"</code>.</p>`,
      starter: ts`enum Color {
  Red = "#f00",
  Green = "#0f0",
  Blue = "#00f"
}

function paint(c: Color): string {
  return "painting " + c;
}
console.log(paint(Color.Blue));`,
      hint: 'const Color = { Red: "#f00", Green: "#0f0", Blue: "#00f" } as const; type Color = (typeof Color)[keyof typeof Color];',
      solution: ts`const Color = {
  Red: "#f00",
  Green: "#0f0",
  Blue: "#00f"
} as const;
type Color = (typeof Color)[keyof typeof Color];

function paint(c: Color): string {
  return "painting " + c;
}
console.log(paint(Color.Blue));`,
      tests: ts`
// @check: Color is the union of the values
typeIs<Equal<Color, "#f00" | "#0f0" | "#00f">>();
// @check: plain strings are accepted, others are not
paint("#0f0");
// @ts-expect-error
paint("#fff");
// @end
test('no enum keyword left', () => assert(!/\benum\b/.test(source), 'Replace the enum with an object.'));
test('prints', () => assertEqual(output(), ["painting #00f"]));
`
    }
  ],
  quiz: [
    {
      q: 'What value does the first member of <code>enum E { A, B }</code> have?',
      options: ['"A"', '0', '1', 'undefined'],
      answer: 1,
      explain: 'Numeric enums start at 0 unless you say otherwise.'
    },
    {
      q: 'Do enums exist at run time?',
      options: ['No, they are erased like all types', 'Yes, they compile to a JavaScript object', 'Only string enums', 'Only in Node'],
      answer: 1,
      explain: 'Enums are one of the few TypeScript features that generate code.'
    },
    {
      q: 'With <code>enum S { On = "ON" }</code>, can you pass <code>"ON"</code> to a parameter of type S?',
      options: ['Yes', 'No: string enums only accept their own members', 'Only with any', 'Only in strict mode'],
      answer: 1,
      explain: 'String enum members are nominal: you must write S.On.'
    },
    {
      q: 'What is <code>HttpStatus[404]</code> for a numeric enum with <code>NotFound = 404</code>?',
      options: ['404', '"NotFound"', 'undefined', 'An error'],
      answer: 1,
      explain: 'Numeric enums have a reverse mapping from value to name.'
    },
    {
      q: 'Which option produces no JavaScript at all?',
      options: ['enum', 'as const object', 'a literal union type', 'const enum used across files'],
      answer: 2,
      explain: 'A union type is erased completely.'
    }
  ],
  project: {
    id: 'en-orders',
    title: 'Project: Order workflow',
    instructions: `<p>An order moves through a fixed workflow. Use an <code>as const</code> object (not an enum).</p>
      <ol>
        <li><code>const OrderStatus = { Pending: "pending", Paid: "paid", Shipped: "shipped", Delivered: "delivered", Cancelled: "cancelled" } as const;</code> and <code>type OrderStatus</code> = the union of its values.</li>
        <li><code>const NEXT: Record&lt;OrderStatus, OrderStatus[]&gt;</code>: the allowed next steps. pending → paid or cancelled; paid → shipped or cancelled; shipped → delivered; delivered and cancelled → nothing.</li>
        <li><code>canMove(from: OrderStatus, to: OrderStatus): boolean</code></li>
        <li><code>advance(history: OrderStatus[], to: OrderStatus): OrderStatus[]</code>: returns a new history with <code>to</code> added, or throws <code>Error("Cannot go from shipped to paid")</code> (with the real names) if not allowed.</li>
        <li><code>isFinished(status: OrderStatus): boolean</code>: true when there are no next steps.</li>
      </ol>`,
    starter: ts`const OrderStatus = {
  Pending: "pending",
  Paid: "paid",
  Shipped: "shipped",
  Delivered: "delivered",
  Cancelled: "cancelled"
} as const;
`,
    hint: 'type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus]; In advance, the current status is history[history.length - 1].',
    solution: ts`const OrderStatus = {
  Pending: "pending",
  Paid: "paid",
  Shipped: "shipped",
  Delivered: "delivered",
  Cancelled: "cancelled"
} as const;
type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

const NEXT: Record<OrderStatus, OrderStatus[]> = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: []
};

function canMove(from: OrderStatus, to: OrderStatus): boolean {
  return NEXT[from].includes(to);
}

function advance(history: OrderStatus[], to: OrderStatus): OrderStatus[] {
  const current = history[history.length - 1];
  if (!canMove(current, to)) throw new Error("Cannot go from " + current + " to " + to);
  return [...history, to];
}

function isFinished(status: OrderStatus): boolean {
  return NEXT[status].length === 0;
}`,
    tests: ts`
// @check: OrderStatus is the union of the five values
typeIs<Equal<OrderStatus, "pending" | "paid" | "shipped" | "delivered" | "cancelled">>();
// @check: NEXT covers every status
const n: Record<OrderStatus, OrderStatus[]> = NEXT;
// @end
test('canMove', () => { assertEqual(canMove("pending", "paid"), true); assertEqual(canMove("shipped", "paid"), false); });
test('advance', () => assertEqual(advance(["pending", "paid"], "shipped"), ["pending", "paid", "shipped"]));
test('advance refuses', () => assertThrows(() => advance(["pending", "paid", "shipped"], "paid"), "Cannot go from shipped to paid"));
test('isFinished', () => assertEqual([isFinished("delivered"), isFinished("cancelled"), isFinished("paid")], [true, true, false]));
test('no enum', () => assert(!/\benum\b/.test(source), 'Use the const object, not an enum.'));
`,
    stretch: [
      'Add a <code>Refunded</code> status reachable from delivered.',
      'Write <code>allStatuses(): OrderStatus[]</code> using <code>Object.values</code>.'
    ]
  }
});
