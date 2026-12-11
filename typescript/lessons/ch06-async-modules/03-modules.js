window.LESSONS.push({
  id: 'modules',
  title: 'Modules and Type-Only Imports',
  summary: 'Split code into files with import and export, share types between files, use import type, re-export from an index file, and understand how TypeScript finds modules.',
  sections: [
    {
      heading: 'One file, one module',
      html: `
        <p>Any file with a top-level <code>import</code> or <code>export</code> is a <b>module</b>: its names are private unless exported. This is standard JavaScript (ES modules); TypeScript adds that <b>types can be exported and imported too</b>.</p>
        <p>In this course, examples that use modules come with extra files. Here, the example imports from <code>./geometry.ts</code>, which contains:</p>
        <pre>export const PI = 3.14159;
export type Point = { x: number; y: number };
export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
export default function origin(): Point { return { x: 0, y: 0 }; }</pre>`,
      examples: [
        {
          code: ts`import origin, { distance, PI, type Point } from "./geometry";

const p: Point = { x: 3, y: 4 };
console.log(distance(origin(), p), PI);`,
          expect: '5 3.14159',
          files: {
            'geometry.ts': 'export const PI = 3.14159;\nexport type Point = { x: number; y: number };\nexport function distance(a: Point, b: Point): number {\n  return Math.hypot(a.x - b.x, a.y - b.y);\n}\nexport default function origin(): Point { return { x: 0, y: 0 }; }\n'
          }
        }
      ]
    },
    {
      heading: 'Named and default exports',
      html: `
        <ul>
          <li><b>Named</b> exports (<code>export function distance</code>) are imported with braces and the same name: <code>import { distance } from "./geometry"</code>. You can rename: <code>{ distance as dist }</code>.</li>
          <li>A <b>default</b> export (one per file) is imported without braces, under any name you like: <code>import origin from "./geometry"</code>.</li>
          <li><code>import * as geo from "./geometry"</code> gives an object with every named export.</li>
        </ul>
        <p>Many teams prefer named exports only: names stay the same everywhere and editors can auto-import them reliably.</p>`
    },
    {
      heading: 'import type',
      html: `
        <p>Types disappear when TypeScript compiles to JavaScript. If you import <b>only</b> types from a file, say so with <code>import type</code> (or <code>type</code> before a single name). The import is then removed completely from the JavaScript, so the other file is not loaded just for its types.</p>
        <p>The compiler option <code>verbatimModuleSyntax</code> (recommended for new projects) <b>requires</b> this: an import without <code>type</code> stays in the output exactly as written, one with <code>type</code> is removed.</p>`,
      examples: [
        {
          code: ts`import type { Order, Status } from "./types";
import { formatMoney } from "./money";

function summary(o: Order): string {
  const s: Status = o.paid ? "paid" : "open";
  return o.id + " " + formatMoney(o.total) + " (" + s + ")";
}
console.log(summary({ id: "A-1", total: 1999, paid: true }));`,
          expect: 'A-1 $19.99 (paid)',
          files: {
            'types.ts': 'export type Status = "open" | "paid";\nexport interface Order { id: string; total: number; paid: boolean }\n',
            'money.ts': 'export function formatMoney(cents: number): string {\n  return "$" + (cents / 100).toFixed(2);\n}\n'
          }
        }
      ]
    },
    {
      heading: 'Barrel files: re-exporting',
      html: `
        <p>A folder often has an <code>index.ts</code> that re-exports the public parts of the files inside it, so other code imports from one place:</p>
        <pre>// shapes/index.ts
export { circleArea } from "./circle";
export type { Circle } from "./circle";
export * from "./square";</pre>
        <p>Re-exports keep the folder's inside private. Use them for real boundaries (a library, a feature folder); very large barrels can slow tools down.</p>`,
      examples: [
        {
          code: ts`import { circleArea, squareArea, type Circle } from "./shapes";

const c: Circle = { r: 2 };
console.log(circleArea(c).toFixed(2), squareArea(3));`,
          expect: '12.57 9',
          files: {
            'shapes.ts': 'export { circleArea } from "./circle";\nexport type { Circle } from "./circle";\nexport * from "./square";\n',
            'circle.ts': 'export type Circle = { r: number };\nexport function circleArea(c: Circle): number { return Math.PI * c.r ** 2; }\n',
            'square.ts': 'export function squareArea(side: number): number { return side * side; }\n'
          }
        }
      ]
    },
    {
      heading: 'Types travel with the code',
      html: `
        <p>Imported functions keep their full types. If you call one wrongly, the error appears in <b>your</b> file, even though the function is defined elsewhere:</p>`,
      examples: [
        {
          code: ts`import { formatMoney } from "./money";

console.log(formatMoney("19.99"));     // error: string is not number`,
          expectError: true,
          files: { 'money.ts': 'export function formatMoney(cents: number): string {\n  return "$" + (cents / 100).toFixed(2);\n}\n' }
        }
      ]
    },
    {
      heading: 'How TypeScript finds modules',
      html: `
        <p>For a relative path like <code>"./money"</code>, TypeScript looks for <code>money.ts</code>, <code>money.tsx</code>, <code>money.d.ts</code>, then <code>money/index.ts</code>. For a package name like <code>"zod"</code>, it looks in <code>node_modules</code>, reading the package's <code>package.json</code> (<code>"types"</code> or <code>"exports"</code>) to find its <code>.d.ts</code> files.</p>
        <p>The <code>moduleResolution</code> option decides the rules:</p>
        <table class="ty-table">
          <tr><th>Setting</th><th>Use it when</th></tr>
          <tr><td><code>bundler</code></td><td>a bundler (Vite, webpack, esbuild) or Bun builds your app. Extensions are optional.</td></tr>
          <tr><td><code>nodenext</code></td><td>code runs directly in Node.js. Relative imports need the <b>.js</b> extension (yes, .js even in .ts files), because that is the file that will exist at run time.</td></tr>
        </table>
        <p>Packages without built-in types usually have community types: <code>npm install -D @types/lodash</code>.</p>`
    },
    {
      heading: 'Scripts versus modules, and namespaces',
      html: `
        <p>A file with no <code>import</code>/<code>export</code> is a <b>script</b>: its top-level names are global and clash with other scripts. That is why tiny examples sometimes say "Cannot redeclare block-scoped variable". Adding <code>export {}</code> turns a script into a module.</p>
        <p>Old TypeScript code also uses <code>namespace X { ... }</code> to group code. In modern code, modules replace namespaces; you will mostly meet namespaces in <code>.d.ts</code> files for older libraries.</p>`
    }
  ],
  mistakes: [
    'Importing a type without <code>type</code> under <code>verbatimModuleSyntax</code>.',
    'Writing <code>import { x } from "./file.ts"</code> where the setup expects no extension or <code>.js</code>.',
    'Mixing up default and named imports (<code>import { origin }</code> when it is the default export).',
    'Creating circular imports between files; it often causes undefined values at run time.'
  ],
  recap: [
    'Files with import/export are modules; exports are their public surface.',
    'Types can be exported and imported like values.',
    '<code>import type</code> is erased completely; required by verbatimModuleSyntax.',
    'An index.ts can re-export a folder\'s public API.',
    'moduleResolution <code>bundler</code> for bundled apps, <code>nodenext</code> for Node.js.'
  ],
  exercises: [
    {
      id: 'md-import',
      title: 'Import what you need',
      instructions: `<p>The file <code>./temperature.ts</code> exports:</p>
        <pre>export type Celsius = number;
export type Fahrenheit = number;
export function toFahrenheit(c: Celsius): Fahrenheit { return c * 9 / 5 + 32; }</pre>
        <p>Add imports at the top so the code compiles: import the function normally and the two types with <code>import type</code>.</p>`,
      starter: ts`export function report(today: Celsius): string {
  const f: Fahrenheit = toFahrenheit(today);
  return today + "°C is " + f + "°F";
}`,
      hint: 'import { toFahrenheit } from "./temperature";\nimport type { Celsius, Fahrenheit } from "./temperature";',
      solution: ts`import { toFahrenheit } from "./temperature";
import type { Celsius, Fahrenheit } from "./temperature";

export function report(today: Celsius): string {
  const f: Fahrenheit = toFahrenheit(today);
  return today + "°C is " + f + "°F";
}`,
      files: { 'temperature.ts': 'export type Celsius = number;\nexport type Fahrenheit = number;\nexport function toFahrenheit(c: Celsius): Fahrenheit { return c * 9 / 5 + 32; }\n' },
      tests: ts`
test('report', () => assertEqual(report(100), "100°C is 212°F"));
test('import type', () => assert(/import\s+type\s*\{[^}]*Celsius/.test(source), 'Import the types with import type.'));
`
    },
    {
      id: 'md-export',
      title: 'Write a module',
      instructions: `<p>Your code is a module that <code>./app.ts</code> uses. It needs these exports:</p>
        <ul>
          <li>a type <code>Task = { title: string; done: boolean }</code></li>
          <li><code>createTask(title: string): Task</code> (not done)</li>
          <li><code>openCount(tasks: Task[]): number</code></li>
        </ul>
        <p><code>app.ts</code> runs <code>import { createTask, openCount, type Task } from "./main"</code>; the test calls its <code>run()</code>.</p>`,
      starter: ts`function createTask(title: string) {
  return { title, done: false };
}`,
      hint: 'Put export in front of the type and both functions.',
      solution: ts`export type Task = { title: string; done: boolean };

export function createTask(title: string): Task {
  return { title, done: false };
}

export function openCount(tasks: Task[]): number {
  return tasks.filter((t) => !t.done).length;
}`,
      files: { 'app.ts': 'import { createTask, openCount, type Task } from "./main";\nexport function run(): string {\n  const tasks: Task[] = [createTask("a"), createTask("b"), { title: "c", done: true }];\n  return openCount(tasks) + " open";\n}\n' },
      tests: ts`
import { run } from "./app";
test('app works', () => assertEqual(run(), "2 open"));
test('exports', () => { assertEqual(createTask("x"), { title: "x", done: false }); assertEqual(openCount([]), 0); });
`
    }
  ],
  quiz: [
    {
      q: 'What happens to <code>import type { User } from "./user"</code> in the JavaScript output?',
      options: ['It becomes require("./user")', 'It is removed completely', 'It imports an empty object', 'It throws'],
      answer: 1,
      explain: 'Type-only imports are erased.'
    },
    {
      q: 'How do you import a default export?',
      options: ['import { default } from "./x"', 'import name from "./x"', 'import * from "./x"', 'require default'],
      answer: 1,
      explain: 'Default exports are imported without braces, under any name.'
    },
    {
      q: 'With moduleResolution nodenext, how do you import ./money.ts?',
      options: ['"./money"', '"./money.ts"', '"./money.js"', '"money"'],
      answer: 2,
      explain: 'Node needs the real run-time file name, which is .js.'
    },
    {
      q: 'Why does a file without import/export cause "Cannot redeclare" errors?',
      options: ['It is a script: its top-level names are global', 'It has a syntax error', 'TypeScript forbids it', 'It is a namespace'],
      answer: 0,
      explain: 'Scripts share one global scope.'
    }
  ],
  project: {
    id: 'md-inventory',
    title: 'Project: A small multi-file inventory',
    instructions: `<p>Two files are given. <code>./types.ts</code>:</p>
      <pre>export type Sku = \`SKU-\${number}\`;
export interface Product { sku: Sku; name: string; stock: number; price: number }</pre>
      <p><code>./format.ts</code>:</p>
      <pre>export const money = (n: number) =&gt; "$" + n.toFixed(2);</pre>
      <p>Write the main module, importing what you need (types with <code>import type</code>), and export:</p>
      <ol>
        <li><code>class Inventory</code> with <code>add(p: Product): void</code> (replacing an existing sku), <code>restock(sku: Sku, qty: number): void</code> (throw <code>new Error("Unknown " + sku)</code>), <code>sell(sku: Sku, qty: number): number</code> (returns the price total; throw <code>new Error("Not enough " + sku)</code> if stock is too low), <code>lowStock(limit: number): Sku[]</code> sorted.</li>
        <li><code>report(inv: Inventory): string</code>: one line per product, sorted by sku: <code>"SKU-1 Pen x3 $2.00"</code>, joined with "\\n".</li>
      </ol>
      <p>To read every product in <code>report</code>, add a method <code>all(): Product[]</code>.</p>`,
    starter: ts`// import from "./types" and "./format"
`,
    hint: 'Keep private items = new Map<Sku, Product>(). Sort with a.sku.localeCompare(b.sku, undefined, { numeric: true }).',
    solution: ts`import type { Product, Sku } from "./types";
import { money } from "./format";

export class Inventory {
  private items = new Map<Sku, Product>();

  add(p: Product): void {
    this.items.set(p.sku, { ...p });
  }
  private get(sku: Sku): Product {
    const p = this.items.get(sku);
    if (!p) throw new Error("Unknown " + sku);
    return p;
  }
  restock(sku: Sku, qty: number): void {
    this.get(sku).stock += qty;
  }
  sell(sku: Sku, qty: number): number {
    const p = this.get(sku);
    if (p.stock < qty) throw new Error("Not enough " + sku);
    p.stock -= qty;
    return p.price * qty;
  }
  all(): Product[] {
    return [...this.items.values()].sort((a, b) => a.sku.localeCompare(b.sku, undefined, { numeric: true }));
  }
  lowStock(limit: number): Sku[] {
    return this.all().filter((p) => p.stock < limit).map((p) => p.sku);
  }
}

export function report(inv: Inventory): string {
  return inv.all().map((p) => p.sku + " " + p.name + " x" + p.stock + " " + money(p.price)).join("\n");
}`,
    files: {
      'types.ts': 'export type Sku = `SKU-${number}`;\nexport interface Product { sku: Sku; name: string; stock: number; price: number }\n',
      'format.ts': 'export const money = (n: number) => "$" + n.toFixed(2);\n'
    },
    tests: ts`
function setup(): Inventory {
  const inv = new Inventory();
  inv.add({ sku: "SKU-10", name: "Ink", stock: 1, price: 9 });
  inv.add({ sku: "SKU-2", name: "Pen", stock: 5, price: 2 });
  return inv;
}
// @check: skus must have the SKU- format
() => {
  // @ts-expect-error
  setup().restock("pen", 1);
};
// @end
test('sell', () => { const inv = setup(); assertEqual(inv.sell("SKU-2", 2), 4); assertThrows(() => inv.sell("SKU-2", 9), "Not enough SKU-2"); });
test('restock', () => { const inv = setup(); inv.restock("SKU-10", 4); assertEqual(inv.lowStock(5), []); assertThrows(() => inv.restock("SKU-99", 1), "Unknown SKU-99"); });
test('lowStock sorted', () => { const inv = setup(); inv.add({ sku: "SKU-1", name: "Cap", stock: 0, price: 1 }); assertEqual(inv.lowStock(2), ["SKU-1", "SKU-10"]); });
test('report', () => assertEqual(report(setup()), "SKU-2 Pen x5 $2.00\nSKU-10 Ink x1 $9.00"));
test('import type', () => assert(/import\s+type/.test(source), 'Import the types with import type.'));
`,
    stretch: [
      'Move <code>report</code> into its own file in your head: which imports would it need?',
      'Add an <code>onLowStock</code> callback option to the constructor.'
    ]
  }
});
