window.LESSONS.push({
  id: 'domain-modeling',
  title: 'Modelling a Domain with Types',
  summary: 'Turn business rules into types: unions instead of boolean flags, required-together fields, optional versus undefined, readonly data, money and ids as their own types, and versioned data that migrates safely.',
  sections: [
    {
      heading: 'Types are a design tool',
      html: `
        <p>So far you have used types to describe code that exists. In real projects the bigger win is the other way round: you <b>design the types first</b>, from the rules of the business ("an order is paid before it ships", "a guest has no email"), and the compiler then enforces those rules everywhere. This chapter is about that design work.</p>
        <p>Three questions to ask about every type you design:</p>
        <ul>
          <li>Can it hold a value that makes no sense in the real world? Then tighten it.</li>
          <li>Does code have to check a combination of fields to know what something is? Then use a union.</li>
          <li>Will this data be stored, sent or read back later? Then plan for change.</li>
        </ul>`
    },
    {
      heading: 'Replace boolean flags with a union',
      html: `
        <p>Two booleans give four combinations. If only three make sense, the fourth is a bug waiting to happen. <code>isLoading</code> + <code>hasError</code> can both be true; <code>isGuest</code> + <code>email</code> can disagree. A discriminated union lists exactly the valid cases, and each case carries only the data that exists in it.</p>`,
      examples: [
        {
          caption: 'Before: flags that can contradict each other.',
          code: ts`interface Account { isGuest: boolean; email?: string; verified?: boolean }
const weird: Account = { isGuest: true, email: "ada@x.com", verified: true };   // a verified guest?
console.log(weird.isGuest && weird.verified);`,
          expect: 'true'
        },
        {
          caption: 'After: each kind of account has exactly its own fields.',
          code: ts`type Account =
  | { kind: "guest"; sessionId: string }
  | { kind: "member"; email: string; verified: false; sentCodeAt: number }
  | { kind: "member"; email: string; verified: true; verifiedAt: number };

function greeting(a: Account): string {
  if (a.kind === "guest") return "Welcome, guest " + a.sessionId;
  return a.verified ? "Hi " + a.email : "Please check your inbox, " + a.email;
}
console.log(greeting({ kind: "guest", sessionId: "s1" }));
console.log(greeting({ kind: "member", email: "ada@x.com", verified: true, verifiedAt: 1 }));`,
          expect: 'Welcome, guest s1\nHi ada@x.com'
        }
      ]
    },
    {
      heading: 'Fields that come together',
      html: `
        <p>Some fields only make sense <b>together</b>: a discount code and its percentage, a start and an end date, a shipping address and a carrier. Two optional fields allow "one without the other". Group them into one optional object, or into a union with a "none" case.</p>`,
      examples: [
        {
          code: ts`interface Order {
  id: string;
  total: number;
  discount?: { code: string; percent: number };     // both or neither
}

function payable(o: Order): number {
  return o.discount ? o.total * (1 - o.discount.percent / 100) : o.total;
}
console.log(payable({ id: "a", total: 80 }), payable({ id: "b", total: 80, discount: { code: "SPRING", percent: 25 } }));`,
          expect: '80 60'
        }
      ]
    },
    {
      heading: 'Optional is not the same as undefined',
      html: `
        <p><code>theme?: string</code> normally means "may be missing <b>or</b> undefined". Sometimes the difference matters: in a settings update, a missing key means "leave it alone", while <code>undefined</code> or <code>null</code> might mean "reset it". The <code>exactOptionalPropertyTypes</code> flag makes <code>?</code> mean only "may be missing". Then you write <code>| undefined</code> when you really want to allow it, and the type says exactly what the API accepts.</p>`,
      examples: [
        {
          code: ts`// @tsconfig: { "exactOptionalPropertyTypes": true }
interface SettingsPatch {
  theme?: "light" | "dark";          // missing = keep; cannot be set to undefined
  nickname?: string | null;          // missing = keep; null = remove
}

function apply(current: { theme: string; nickname: string | null }, patch: SettingsPatch) {
  return { ...current, ...patch };
}
console.log(apply({ theme: "light", nickname: "Ace" }, { nickname: null }));`,
          expect: "{ theme: 'light', nickname: null }"
        },
        {
          code: ts`// @tsconfig: { "exactOptionalPropertyTypes": true }
interface SettingsPatch { theme?: "light" | "dark" }
const patch: SettingsPatch = { theme: undefined };   // would wipe the theme by accident`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Readonly data and derived values',
      html: `
        <p>Domain data that flows through many functions is safer when it cannot be changed in place. Mark it <code>readonly</code> (or wrap it in <code>Readonly&lt;T&gt;</code>), make functions return new objects, and <b>derive</b> values (totals, counts, statuses) with functions instead of storing them in fields that can go stale.</p>`,
      examples: [
        {
          code: ts`interface Line { readonly sku: string; readonly price: number; readonly qty: number }
interface Cart { readonly lines: readonly Line[] }

const total = (c: Cart) => c.lines.reduce((sum, l) => sum + l.price * l.qty, 0);   // derived, never stale
const addLine = (c: Cart, l: Line): Cart => ({ lines: [...c.lines, l] });            // new cart

const empty: Cart = { lines: [] };
const cart = addLine(addLine(empty, { sku: "tea", price: 4, qty: 2 }), { sku: "cake", price: 3, qty: 1 });
console.log(total(cart), empty.lines.length);`,
          expect: '11 0'
        }
      ]
    },
    {
      heading: 'Versioned data and migrations',
      html: `
        <p>Data you save (localStorage, files, a database, messages between services) outlives the code that wrote it. Give each stored shape a <b>version</b> field, keep the old types around, and write <b>migrations</b> from each version to the next. A union of all versions types the raw input, and a function that returns only the latest version means the rest of the app never sees old shapes.</p>`,
      examples: [
        {
          code: ts`type SavedV1 = { version: 1; name: string };                         // "Ada Lovelace"
type SavedV2 = { version: 2; first: string; last: string };
type SavedV3 = { version: 3; first: string; last: string; tags: string[] };
type Saved = SavedV1 | SavedV2 | SavedV3;

function migrate(data: Saved): SavedV3 {
  switch (data.version) {
    case 1: {
      const [first, ...rest] = data.name.split(" ");
      return migrate({ version: 2, first, last: rest.join(" ") });
    }
    case 2: return migrate({ ...data, version: 3, tags: [] });
    case 3: return data;
  }
}

console.log(migrate({ version: 1, name: "Ada Lovelace" }));`,
          expect: "{ version: 3, first: 'Ada', last: 'Lovelace', tags: [] }"
        }
      ]
    }
  ],
  mistakes: [
    'Using several booleans whose combinations include impossible states.',
    'Making related fields separately optional, so one can exist without the other.',
    'Storing derived values (totals, counts) in fields that can get out of date.',
    'Changing the shape of saved data without a version and a migration.',
    'Designing types after the code is written, instead of from the business rules.'
  ],
  recap: [
    'Design types from the rules of the domain; let the compiler enforce them.',
    'Unions replace boolean flags; each case carries only its own data.',
    'Group fields that must appear together.',
    '<code>exactOptionalPropertyTypes</code> separates "missing" from "undefined".',
    'Version stored data and migrate old versions to the latest.'
  ],
  exercises: [
    {
      id: 'dmo-shipment',
      title: 'Model a shipment',
      instructions: `<p>Replace the loose <code>Shipment</code> interface with a discriminated union on <code>status</code>:</p>
        <ul>
          <li><code>"preparing"</code>: no extra fields.</li>
          <li><code>"shipped"</code>: <code>carrier: string</code> and <code>tracking: string</code>.</li>
          <li><code>"delivered"</code>: <code>carrier</code>, <code>tracking</code> and <code>deliveredAt: string</code>.</li>
          <li><code>"lost"</code>: <code>carrier</code>, <code>tracking</code> and <code>claim: string</code>.</li>
        </ul>
        <p>Every case has <code>id: string</code>. Then write <code>label(s)</code> returning <code>"ID: preparing"</code>, <code>"ID: shipped with CARRIER (TRACKING)"</code>, <code>"ID: delivered DATE"</code> or <code>"ID: lost, claim CLAIM"</code>.</p>`,
      starter: ts`interface Shipment {
  id: string;
  status: string;
  carrier?: string;
  tracking?: string;
  deliveredAt?: string;
  claim?: string;
}

function label(s: Shipment): string {
  return s.id + ": " + s.status;
}`,
      hint: 'type Base = { id: string }; type InTransit = Base & { carrier: string; tracking: string }; type Shipment = (Base & { status: "preparing" }) | (InTransit & { status: "shipped" }) | ...',
      solution: ts`type Base = { id: string };
type Tracked = Base & { carrier: string; tracking: string };

type Shipment =
  | (Base & { status: "preparing" })
  | (Tracked & { status: "shipped" })
  | (Tracked & { status: "delivered"; deliveredAt: string })
  | (Tracked & { status: "lost"; claim: string });

function label(s: Shipment): string {
  switch (s.status) {
    case "preparing": return s.id + ": preparing";
    case "shipped": return s.id + ": shipped with " + s.carrier + " (" + s.tracking + ")";
    case "delivered": return s.id + ": delivered " + s.deliveredAt;
    case "lost": return s.id + ": lost, claim " + s.claim;
  }
}`,
      tests: ts`
test('labels', () => assertEqual([
  label({ id: "A", status: "preparing" }),
  label({ id: "B", status: "shipped", carrier: "DHL", tracking: "123" }),
  label({ id: "C", status: "delivered", carrier: "UPS", tracking: "9", deliveredAt: "2025-05-01" }),
  label({ id: "D", status: "lost", carrier: "UPS", tracking: "8", claim: "CL-1" })
], ["A: preparing", "B: shipped with DHL (123)", "C: delivered 2025-05-01", "D: lost, claim CL-1"]));
// @check: impossible shipments are rejected
// @ts-expect-error
() => { label({ id: "X", status: "shipped" }); };
// @ts-expect-error
() => { label({ id: "Y", status: "preparing", claim: "?" }); };
// @ts-expect-error
() => { label({ id: "Z", status: "sent", carrier: "a", tracking: "b" }); };
// @end
`
    },
    {
      id: 'dmo-migrate',
      title: 'Add a version 3',
      instructions: `<p>Saved todo lists exist in two versions. Add <code>TodoV3</code>: <code>{ version: 3; items: { text: string; done: boolean; priority: "low" | "high" }[] }</code>, include it in <code>SavedTodos</code>, and update <code>load</code> so it always returns <code>TodoV3</code>. Old items get priority <code>"low"</code>. Version 1 stored only an array of strings (none done).</p>`,
      starter: ts`type TodoV1 = { version: 1; items: string[] };
type TodoV2 = { version: 2; items: { text: string; done: boolean }[] };
type SavedTodos = TodoV1 | TodoV2;

function load(data: SavedTodos): TodoV2 {
  if (data.version === 1) return { version: 2, items: data.items.map((text) => ({ text, done: false })) };
  return data;
}`,
      hint: 'Migrate step by step: v1 -> v2 -> v3. case 2: return { version: 3, items: data.items.map((i) => ({ ...i, priority: "low" })) }.',
      solution: ts`type TodoV1 = { version: 1; items: string[] };
type TodoV2 = { version: 2; items: { text: string; done: boolean }[] };
type TodoV3 = { version: 3; items: { text: string; done: boolean; priority: "low" | "high" }[] };
type SavedTodos = TodoV1 | TodoV2 | TodoV3;

function load(data: SavedTodos): TodoV3 {
  switch (data.version) {
    case 1: return load({ version: 2, items: data.items.map((text) => ({ text, done: false })) });
    case 2: return { version: 3, items: data.items.map((i) => ({ ...i, priority: "low" as const })) };
    case 3: return data;
  }
}`,
      tests: ts`
test('v1', () => assertEqual(load({ version: 1, items: ["tea"] }), { version: 3, items: [{ text: "tea", done: false, priority: "low" }] }));
test('v2', () => assertEqual(load({ version: 2, items: [{ text: "cake", done: true }] }).items[0], { text: "cake", done: true, priority: "low" }));
test('v3', () => { const d = { version: 3 as const, items: [{ text: "x", done: false, priority: "high" as const }] }; assertEqual(load(d), d); });
// @check: always the latest version
typeIs<Equal<ReturnType<typeof load>["version"], 3>>();
// @end
`
    }
  ],
  quiz: [
    { q: 'Why replace <code>isLoading</code> and <code>hasError</code> booleans with a union?', options: ['Unions are faster', 'Two booleans allow combinations that make no sense', 'Booleans cannot be optional', 'Style only'], answer: 1, explain: 'A union lists only the valid states.' },
    { q: 'How do you make sure two fields are both present or both missing?', options: ['Make each optional', 'Group them into one optional object', 'Use any', 'Add a comment'], answer: 1, explain: 'One optional object holds both or neither.' },
    { q: 'With <code>exactOptionalPropertyTypes</code>, what does <code>theme?: string</code> allow?', options: ['A string or undefined', 'A string, or the key missing', 'Only undefined', 'Anything'], answer: 1, explain: 'Add | undefined explicitly if you want to allow it.' },
    { q: 'Why add a version field to saved data?', options: ['For sorting', 'So old saved shapes can be recognised and migrated', 'TypeScript requires it', 'To make it readonly'], answer: 1, explain: 'Stored data outlives the code that wrote it.' }
  ],
  project: {
    id: 'dmo-project',
    title: 'Project: A booking model',
    instructions: `<p>Model hotel bookings so that invalid bookings cannot be built, then write the operations:</p>
      <ul>
        <li><code>type Booking</code>: a union on <code>status</code>. <code>"held"</code> (has <code>holdUntil: number</code>), <code>"confirmed"</code> (has <code>paymentId: string</code>), <code>"cancelled"</code> (has <code>reason: string</code> and, if it had been confirmed, <code>refundId: string</code>; a cancelled hold has no refund). Every booking has <code>readonly id</code>, <code>readonly room: string</code> and <code>readonly nights: { from: string; to: string }</code>.</li>
        <li><code>confirm(b, paymentId)</code>: only accepts a held booking (by type) and returns a confirmed one.</li>
        <li><code>cancel(b, reason)</code>: accepts held or confirmed. A confirmed booking gets <code>refundId: "R-" + paymentId</code>.</li>
        <li><code>describe(b)</code>: <code>"ID room ROOM: held until N"</code>, <code>"ID room ROOM: confirmed (PAYMENT)"</code>, <code>"ID room ROOM: cancelled (REASON)"</code>, adding <code>", refund REFUND"</code> when there is one.</li>
      </ul>`,
    starter: ts`// Design the types first, then the functions.
`,
    hint: 'interface Base { readonly id: string; ... }. type Held = Base & { status: "held"; holdUntil: number }, and so on; Cancelled has refundId?: string. confirm takes a Held, cancel takes Held | Confirmed. Build results from a base(b) helper so no old fields leak through.',
    solution: ts`interface Base {
  readonly id: string;
  readonly room: string;
  readonly nights: { readonly from: string; readonly to: string };
}

type Held = Base & { status: "held"; holdUntil: number };
type Confirmed = Base & { status: "confirmed"; paymentId: string };
type Cancelled = Base & { status: "cancelled"; reason: string; refundId?: string };
type Booking = Held | Confirmed | Cancelled;

function base(b: Base): Base {
  return { id: b.id, room: b.room, nights: b.nights };
}

function confirm(b: Held, paymentId: string): Confirmed {
  return { ...base(b), status: "confirmed", paymentId };
}

function cancel(b: Held | Confirmed, reason: string): Cancelled {
  return b.status === "confirmed"
    ? { ...base(b), status: "cancelled", reason, refundId: "R-" + b.paymentId }
    : { ...base(b), status: "cancelled", reason };
}

function describe(b: Booking): string {
  const head = b.id + " room " + b.room + ": ";
  switch (b.status) {
    case "held": return head + "held until " + b.holdUntil;
    case "confirmed": return head + "confirmed (" + b.paymentId + ")";
    case "cancelled": return head + "cancelled (" + b.reason + ")" + (b.refundId ? ", refund " + b.refundId : "");
  }
}`,
    tests: ts`
const held: Held = { id: "B1", room: "12", nights: { from: "2025-06-01", to: "2025-06-03" }, status: "held", holdUntil: 1700 };
const conf = confirm(held, "P9");
test('confirm', () => assertEqual(describe(conf), "B1 room 12: confirmed (P9)"));
test('cancel confirmed', () => assertEqual(describe(cancel(conf, "sick")), "B1 room 12: cancelled (sick), refund R-P9"));
test('cancel held', () => assertEqual(describe(cancel(held, "changed plans")), "B1 room 12: cancelled (changed plans)"));
test('held', () => assertEqual(describe(held), "B1 room 12: held until 1700"));
test('no extra fields', () => assertEqual(Object.keys(confirm(held, "P1")).sort(), ["id", "nights", "paymentId", "room", "status"]));
// @check: rules enforced by types
// @ts-expect-error
() => { confirm(conf, "P2"); };
// @ts-expect-error
() => { cancel(cancel(held, "x"), "again"); };
// @ts-expect-error
() => { held.room = "13"; };
// @end
`
  }
});
