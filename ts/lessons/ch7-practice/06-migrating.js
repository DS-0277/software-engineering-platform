window.LESSONS.push({
  id: 'migrating',
  title: 'Moving JavaScript to TypeScript',
  summary: 'A practical plan to convert a JavaScript project step by step, the type errors you will meet first and how to fix them properly, plus linting and testing types.',
  sections: [
    {
      heading: 'A step-by-step plan',
      html: `
        <p>You do not have to convert a project in one go. TypeScript can check JavaScript and TypeScript side by side, so a steady migration looks like this:</p>
        <ol>
          <li><b>Add TypeScript</b>: <code>npm i -D typescript</code>, a <code>tsconfig.json</code> with <code>"allowJs": true</code> and <code>"strict": false</code> to start, and <code>tsc --noEmit</code> in CI.</li>
          <li><b>Check JavaScript</b> with <code>"checkJs": true</code> (or <code>// @ts-check</code> per file) and JSDoc; fix the real bugs this finds.</li>
          <li><b>Rename files</b> from <code>.js</code> to <code>.ts</code> one at a time, starting with the "leaves" (utilities that import nothing), then moving towards the code that uses them.</li>
          <li><b>Type the boundaries first</b>: API responses, function parameters of shared modules, config. Inside functions, inference does most of the work.</li>
          <li><b>Turn on strict</b>, flag by flag (see the tsconfig lesson), and finally the extra flags.</li>
        </ol>`
    },
    {
      heading: 'The first errors you will see',
      html: `
        <table class="ty-table">
          <tr><th>Error</th><th>Usual cause</th><th>Good fix</th></tr>
          <tr><td>Parameter 'x' implicitly has an 'any' type</td><td>untyped parameters</td><td>annotate the parameter</td></tr>
          <tr><td>Object is possibly 'undefined'</td><td><code>find</code>, optional props, Map.get</td><td>handle the missing case: <code>?.</code>, <code>??</code>, a check</td></tr>
          <tr><td>Property 'x' does not exist on type '{}'</td><td>objects built up one property at a time</td><td>create the object in one go, or give it a type first</td></tr>
          <tr><td>Element implicitly has an 'any' type because expression of type 'string' can't be used to index</td><td><code>obj[key]</code> with a plain string key</td><td>type the key as <code>keyof typeof obj</code> or the object as a <code>Record</code></td></tr>
          <tr><td>Argument of type 'string' is not assignable to parameter of type '"a" | "b"'</td><td>a <code>let</code> widened a literal</td><td><code>as const</code> or an annotation</td></tr>
        </table>`
    },
    {
      heading: 'Converting a function, step by step',
      html: `
        <p>Here is a typical JavaScript helper, converted. Notice what the types revealed: <code>discount</code> could be missing, and <code>items</code> could contain unknown categories.</p>`,
      examples: [
        {
          code: ts`// Before (JavaScript):
// function total(items, discount) {
//   const rates = { food: 0.05, books: 0, other: 0.2 };
//   let sum = 0;
//   for (const item of items) sum += item.price * (1 + rates[item.category]);
//   return sum * (1 - discount);
// }

// After (TypeScript):
const RATES = { food: 0.05, books: 0, other: 0.2 } as const;
type Category = keyof typeof RATES;
type Item = { price: number; category: Category };

function total(items: Item[], discount = 0): number {
  let sum = 0;
  for (const item of items) sum += item.price * (1 + RATES[item.category]);
  return Math.round(sum * (1 - discount) * 100) / 100;
}

console.log(total([{ price: 10, category: "food" }, { price: 20, category: "other" }]));
console.log(total([{ price: 10, category: "books" }], 0.5));`,
          expect: '34.5\n5'
        }
      ]
    },
    {
      heading: 'Escape hatches, used carefully',
      html: `
        <p>During a migration you will sometimes need to move on before a perfect type exists. Rank the options from best to worst:</p>
        <ol>
          <li><code>unknown</code> plus narrowing: safe, honest.</li>
          <li>A <b>TODO type</b>: <code>type Legacy = any; // TODO: type the old API</code>, so every shortcut is searchable.</li>
          <li><code>// @ts-expect-error reason</code> on a single line.</li>
          <li><code>as</code> assertions: only where you truly know more than the compiler.</li>
          <li><code>any</code> scattered around: avoid. It spreads silently: anything touching an <code>any</code> becomes <code>any</code> too.</li>
        </ol>`,
      examples: [
        {
          code: ts`function legacyParse(text: string): any {
  return JSON.parse(text);
}

const data = legacyParse('{"count": "5"}');
const doubled = data.count * 2;          // any spreads: no error, but count is a string!
const label = data.cuont + " items";    // a typo, still no error
console.log(doubled, label);`,
          expect: '10 undefined items'
        }
      ]
    },
    {
      heading: 'Linting and testing types',
      html: `
        <p><b>typescript-eslint</b> adds lint rules that use type information. Some of the most valuable: <code>no-floating-promises</code> (forgotten awaits), <code>no-explicit-any</code>, <code>no-unsafe-*</code> (stop <code>any</code> spreading), <code>switch-exhaustiveness-check</code> and <code>strict-boolean-expressions</code>.</p>
        <p>For libraries with clever types, <b>test the types</b> like you test behaviour. Tools such as <code>expect-type</code>, <code>tsd</code> or Vitest's <code>expectTypeOf</code> do what the <code>@check</code> blocks in this course do: assert that a type is exactly what you expect, and that wrong calls are rejected with <code>@ts-expect-error</code>.</p>
        <pre>import { expectTypeOf } from "vitest";
expectTypeOf(parse("1")).toEqualTypeOf&lt;number&gt;();
// @ts-expect-error
parse(42);</pre>`
    }
  ],
  mistakes: [
    'Converting everything at once in a giant change that never finishes.',
    'Silencing errors with <code>any</code> instead of fixing them; that throws away the reason for TypeScript.',
    'Typing internals first and leaving the boundaries (API data, inputs) as <code>any</code>.',
    'Forgetting to run <code>tsc --noEmit</code> in CI, so type errors creep back in.'
  ],
  recap: [
    'Migrate gradually: allowJs, checkJs + JSDoc, rename leaf files first, then strict flag by flag.',
    'Most first errors are implicit any, possible undefined and string indexing.',
    'Prefer unknown, then searchable TODO types or @ts-expect-error, over scattered any.',
    'typescript-eslint and type tests keep a codebase honest.'
  ],
  exercises: [
    {
      id: 'mg-convert',
      title: 'Convert a JavaScript module',
      instructions: `<p>This code is JavaScript pasted into a TypeScript file, so it has type errors. Add types (no <code>any</code>, no <code>as</code>):</p>
        <ul>
          <li>a type <code>Book = { title: string; year: number; tags: string[] }</code></li>
          <li>typed parameters and return types for both functions</li>
          <li><code>byTag</code> must return an empty array for unknown tags</li>
        </ul>`,
      starter: ts`function newest(books) {
  return books.reduce((a, b) => (b.year > a.year ? b : a));
}

function byTag(books) {
  const out = {};
  for (const book of books) {
    for (const tag of book.tags) {
      out[tag] = out[tag] || [];
      out[tag].push(book.title);
    }
  }
  return (tag) => out[tag];
}`,
      hint: 'newest(books: Book[]): Book | undefined: use books.length === 0 first, or give reduce a start. const out: Record<string, string[]> = {}; return (tag: string): string[] => out[tag] ?? [];',
      solution: ts`type Book = { title: string; year: number; tags: string[] };

function newest(books: Book[]): Book | undefined {
  if (books.length === 0) return undefined;
  return books.reduce((a, b) => (b.year > a.year ? b : a));
}

function byTag(books: Book[]): (tag: string) => string[] {
  const out: Record<string, string[]> = {};
  for (const book of books) {
    for (const tag of book.tags) {
      out[tag] = out[tag] || [];
      out[tag].push(book.title);
    }
  }
  return (tag: string) => out[tag] ?? [];
}`,
      tests: ts`
const BOOKS: Book[] = [
  { title: "Dune", year: 1965, tags: ["scifi"] },
  { title: "Neuromancer", year: 1984, tags: ["scifi", "cyber"] },
  { title: "Emma", year: 1815, tags: ["classic"] }
];
// @check: Book and the functions are typed
typeIs<Equal<Book, { title: string; year: number; tags: string[] }>>();
typeIs<Equal<ReturnType<typeof byTag>, (tag: string) => string[]>>();
// @end
test('no any', () => assert(!/\bany\b|\bas\b/.test(source), 'Do not use any or as.'));
test('newest', () => { assertEqual(newest(BOOKS)?.title, "Neuromancer"); assertEqual(newest([]), undefined); });
test('byTag', () => { const find = byTag(BOOKS); assertEqual(find("scifi"), ["Dune", "Neuromancer"]); assertEqual(find("poetry"), []); });
`
    },
    {
      id: 'mg-any',
      title: 'Stop any spreading',
      instructions: `<p><code>loadSettings</code> returns <code>any</code>, which hides a bug: <code>volume</code> arrives as a string. Change its return type to <code>unknown</code> and write <code>readSettings(raw: unknown): { volume: number; muted: boolean }</code> that converts safely: volume from a number or a numeric string (otherwise 50), muted only <code>true</code> when it is exactly <code>true</code>.</p>`,
      starter: ts`function loadSettings(): any {
  return JSON.parse('{"volume": "80", "muted": "no"}');
}

function readSettings(raw: any) {
  return { volume: raw.volume, muted: raw.muted };
}`,
      hint: 'const obj = typeof raw === "object" && raw !== null ? raw : {}; const v = "volume" in obj ? Number(obj.volume) : NaN; ...',
      solution: ts`function loadSettings(): unknown {
  return JSON.parse('{"volume": "80", "muted": "no"}');
}

function readSettings(raw: unknown): { volume: number; muted: boolean } {
  const obj = typeof raw === "object" && raw !== null ? raw : {};
  const v = "volume" in obj && (typeof obj.volume === "number" || typeof obj.volume === "string") ? Number(obj.volume) : NaN;
  const muted = "muted" in obj && obj.muted === true;
  return { volume: Number.isFinite(v) ? v : 50, muted };
}`,
      tests: ts`
test('no any', () => assert(!/\bany\b/.test(source), 'Replace any with unknown.'));
test('loaded', () => assertEqual(readSettings(loadSettings()), { volume: 80, muted: false }));
test('other inputs', () => {
  assertEqual(readSettings({ volume: 30, muted: true }), { volume: 30, muted: true });
  assertEqual(readSettings({ volume: "loud" }), { volume: 50, muted: false });
  assertEqual(readSettings(null), { volume: 50, muted: false });
});
`
    }
  ],
  quiz: [
    {
      q: 'Which files should you convert to TypeScript first?',
      options: ['The biggest ones', 'The leaves: modules that import nothing from the project', 'Tests only', 'All at once'],
      answer: 1,
      explain: 'Their types then help every file that uses them.'
    },
    {
      q: 'Why is any dangerous during a migration?',
      options: ['It is slow', 'It spreads: values derived from any are any too, hiding errors', 'It crashes', 'It is not allowed'],
      answer: 1,
      explain: 'One any can switch off checking for a long chain of code.'
    },
    {
      q: 'What does <code>allowJs</code> do?',
      options: ['Converts JS to TS', 'Lets .js and .ts files live in the same project', 'Disables types', 'Runs JavaScript'],
      answer: 1,
      explain: 'That is what makes a gradual migration possible.'
    },
    {
      q: 'Which tool adds type-aware lint rules like no-floating-promises?',
      options: ['Prettier', 'typescript-eslint', 'tsc --watch', 'Babel'],
      answer: 1,
      explain: 'Its rules use the type checker.'
    }
  ],
  project: {
    id: 'mg-report',
    title: 'Project: Migrate a sales report',
    instructions: `<p>An old JavaScript report script is pasted in below the line. Migrate it to fully typed TypeScript (no <code>any</code>):</p>
      <ol>
        <li>Types <code>Sale = { region: string; rep: string; amount: number; date: string }</code> and <code>Report = { total: number; byRegion: Record&lt;string, number&gt;; topRep: string | null; months: string[] }</code>.</li>
        <li><code>parseSales(rows: string[][]): Sale[]</code>: each row is <code>[region, rep, amount, date]</code>; skip rows with a missing field or a non-numeric amount.</li>
        <li><code>buildReport(sales: Sale[]): Report</code>: total amount; total per region; the rep with the highest total (null when there are no sales); the distinct <code>"YYYY-MM"</code> months, sorted.</li>
      </ol>
      <p>Keep the old behaviour: amounts are rounded to 2 decimals in the totals.</p>`,
    starter: ts`// The old JavaScript, to migrate:
function parseSales(rows) {
  return rows.filter(r => r.length === 4 && !isNaN(Number(r[2])))
    .map(r => ({ region: r[0], rep: r[1], amount: Number(r[2]), date: r[3] }));
}

function buildReport(sales) {
  const byRegion = {};
  const byRep = {};
  let total = 0;
  for (const s of sales) {
    total += s.amount;
    byRegion[s.region] = (byRegion[s.region] || 0) + s.amount;
    byRep[s.rep] = (byRep[s.rep] || 0) + s.amount;
  }
  let topRep = null;
  for (const rep in byRep) if (topRep === null || byRep[rep] > byRep[topRep]) topRep = rep;
  const months = [...new Set(sales.map(s => s.date.slice(0, 7)))].sort();
  return { total: Math.round(total * 100) / 100, byRegion, topRep, months };
}`,
    hint: 'Use tuple destructuring: const [region, rep, amount, date] = r; with if (!region || !rep || !amount || !date) continue. For byRep use Record<string, number> and compare with (byRep[topRep] ?? 0).',
    solution: ts`type Sale = { region: string; rep: string; amount: number; date: string };
type Report = { total: number; byRegion: Record<string, number>; topRep: string | null; months: string[] };

const round2 = (n: number): number => Math.round(n * 100) / 100;

function parseSales(rows: string[][]): Sale[] {
  const out: Sale[] = [];
  for (const row of rows) {
    const [region, rep, amountText, date] = row;
    if (!region || !rep || !amountText || !date) continue;
    const amount = Number(amountText);
    if (Number.isNaN(amount)) continue;
    out.push({ region, rep, amount, date });
  }
  return out;
}

function buildReport(sales: Sale[]): Report {
  const byRegion: Record<string, number> = {};
  const byRep: Record<string, number> = {};
  let total = 0;
  for (const s of sales) {
    total += s.amount;
    byRegion[s.region] = round2((byRegion[s.region] ?? 0) + s.amount);
    byRep[s.rep] = (byRep[s.rep] ?? 0) + s.amount;
  }
  let topRep: string | null = null;
  for (const [rep, sum] of Object.entries(byRep)) {
    if (topRep === null || sum > (byRep[topRep] ?? 0)) topRep = rep;
  }
  const months = [...new Set(sales.map((s) => s.date.slice(0, 7)))].sort();
  return { total: round2(total), byRegion, topRep, months };
}`,
    tests: ts`
const ROWS = [
  ["North", "Ada", "100.10", "2026-11-03"],
  ["South", "Alan", "50", "2026-10-15"],
  ["North", "Alan", "75.25", "2026-11-20"],
  ["East", "Grace", "abc", "2026-11-21"],
  ["West", "Grace", "", "2026-11-22"],
  ["West", "Grace"]
];
// @check: typed functions
typeIs<Equal<ReturnType<typeof parseSales>, Sale[]>>();
typeIs<Equal<Parameters<typeof buildReport>, [sales: Sale[]]>>();
// @end
test('no any', () => assert(!/\bany\b/.test(source), 'Remove every any.'));
test('parseSales', () => assertEqual(parseSales(ROWS).length, 3));
test('buildReport', () => assertEqual(buildReport(parseSales(ROWS)), { total: 225.35, byRegion: { North: 175.35, South: 50 }, topRep: "Alan", months: ["2026-10", "2026-11"] }));
test('empty', () => assertEqual(buildReport([]), { total: 0, byRegion: {}, topRep: null, months: [] }));
`,
    stretch: [
      'Give regions a literal union type and make <code>byRegion</code> a <code>Partial&lt;Record&lt;Region, number&gt;&gt;</code>.',
      'Turn on <code>// @tsconfig: { "noUncheckedIndexedAccess": true }</code> and fix what it finds.'
    ]
  }
});
