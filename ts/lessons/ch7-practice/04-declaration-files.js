window.LESSONS.push({
  id: 'declaration-files',
  title: 'Declaration Files and Typing JavaScript',
  summary: 'Describe code that TypeScript cannot see: declare, .d.ts files, typing a plain JavaScript library, @types packages, declare global, module augmentation, overloads and JSDoc types.',
  sections: [
    {
      heading: 'declare: "this exists, trust me"',
      html: `
        <p>Sometimes a value exists at run time but TypeScript cannot see where it comes from: a global from a <code>&lt;script&gt;</code> tag, a variable injected by a build tool, a JavaScript library without types. <code>declare</code> tells TypeScript about it <b>without creating it</b>: a declaration produces no JavaScript at all.</p>
        <pre>declare const API_URL: string;              // injected by the build tool
declare function track(event: string): void; // from an analytics script</pre>
        <p>The checker now accepts uses of these names. If the declaration is wrong, it is a lie that will crash at run time, so keep declarations accurate.</p>`,
      examples: [
        {
          code: ts`declare const BUILD: { version: string; debug: boolean };

function banner(): string {
  return "v" + BUILD.version + (BUILD.debug ? " (debug)" : "");
}
console.log("declared, but nothing is emitted for BUILD");
banner;     // calling it here would crash: BUILD does not really exist in this sandbox`,
          expect: 'declared, but nothing is emitted for BUILD'
        }
      ]
    },
    {
      heading: '.d.ts files',
      html: `
        <p>A <b>declaration file</b> (<code>.d.ts</code>) contains <b>only types</b>: no values, no function bodies. Every package with built-in types ships them, and <code>tsc --declaration</code> writes them for your own library. They are what your editor reads when you hover over a function from <code>node_modules</code>.</p>
        <p>For a JavaScript file <code>slugify.js</code>, a matching <code>slugify.d.ts</code> next to it describes its exports. In this example the "library" is plain JavaScript, and the <code>.d.ts</code> gives it types:</p>
        <pre>// slugify.d.ts
export interface SlugOptions { separator?: string; lower?: boolean }
export function slugify(text: string, options?: SlugOptions): string;</pre>`,
      examples: [
        {
          code: ts`import { slugify } from "./slugify";

console.log(slugify("Hello TypeScript World"));
console.log(slugify("Hello World", { separator: "_", lower: false }));`,
          expect: 'hello-typescript-world\nHello_World',
          files: {
            'slugify.js': 'exports.slugify = function (text, options) {\n  options = options || {};\n  var sep = options.separator || "-";\n  var out = text.trim().split(/\\s+/).join(sep);\n  return options.lower === false ? out : out.toLowerCase();\n};\n',
            'slugify.d.ts': 'export interface SlugOptions { separator?: string; lower?: boolean }\nexport function slugify(text: string, options?: SlugOptions): string;\n'
          }
        },
        {
          code: ts`import { slugify } from "./slugify";

slugify("Hi", { seperator: "_" });     // error: typo caught thanks to the .d.ts`,
          expectError: true,
          files: {
            'slugify.js': 'exports.slugify = function (text) { return text; };\n',
            'slugify.d.ts': 'export interface SlugOptions { separator?: string; lower?: boolean }\nexport function slugify(text: string, options?: SlugOptions): string;\n'
          }
        }
      ]
    },
    {
      heading: '@types and DefinitelyTyped',
      html: `
        <p>Most popular JavaScript packages have types written by the community in the <b>DefinitelyTyped</b> project, published as <code>@types/name</code>:</p>
        <pre>npm install lodash
npm install --save-dev @types/lodash</pre>
        <p>Many modern packages ship their own types (look for <code>"types"</code> in their package.json, or a "TS" badge on npm), so no <code>@types</code> package is needed. If neither exists, write a small <code>.d.ts</code> yourself; even <code>declare module "untyped-lib";</code> makes the import work (as <code>any</code>) while you add real types over time.</p>`
    },
    {
      heading: 'Overloads',
      html: `
        <p>Some JavaScript functions return different types depending on the arguments. <b>Overload signatures</b> list each form; the caller gets the precise return type for the form they use. The implementation signature underneath is hidden from callers.</p>`,
      examples: [
        {
          code: ts`function parse(input: string): number;
function parse(input: string[]): number[];
function parse(input: string | string[]): number | number[] {
  return Array.isArray(input) ? input.map(Number) : Number(input);
}

const one = parse("42");            // number
const many = parse(["1", "2"]);     // number[]
console.log(one + 1, many.length);`,
          expect: '43 2'
        }
      ],
      tip: 'Before writing overloads, check whether a union parameter or a generic would do. Overloads are mainly for describing existing JavaScript APIs.'
    },
    {
      heading: 'declare global and module augmentation',
      html: `
        <p>From inside a module, <code>declare global { ... }</code> adds to the global scope, for example a property your app puts on <code>window</code>, or a new method on a built-in. Interfaces <b>merge</b>: declaring <code>interface Window</code> again adds members to the existing one.</p>
        <p><b>Module augmentation</b> does the same for a package: <code>declare module "express" { interface Request { user?: User } }</code> adds a property that your middleware sets.</p>`,
      examples: [
        {
          code: ts`declare global {
  interface Array<T> {
    last(): T | undefined;
  }
  var APP_NAME: string;
}

Array.prototype.last = function <T>(this: T[]): T | undefined {
  return this[this.length - 1];
};
globalThis.APP_NAME = "Course";

console.log([1, 2, 3].last(), ["a"].last()?.toUpperCase(), APP_NAME);`,
          expect: '3 A Course'
        }
      ],
      tip: 'Changing built-in prototypes is fine for learning, but avoid it in libraries: it can clash with other code and with future JavaScript.'
    },
    {
      heading: 'Types in JavaScript files with JSDoc',
      html: `
        <p>You can type-check plain <code>.js</code> files without converting them: add <code>// @ts-check</code> at the top (or <code>"checkJs": true</code> in tsconfig) and write types in <b>JSDoc</b> comments. Some well-known projects (Svelte, webpack) use this to get type safety without a build step.</p>
        <pre>// @ts-check
/**
 * @param {number} price
 * @param {{ rate?: number }} [options]
 * @returns {string}
 */
function withTax(price, options = {}) {
  return (price * (1 + (options.rate ?? 0.2))).toFixed(2);
}

/** @typedef {{ id: number, name: string }} User */
/** @type {User[]} */
const users = [];</pre>`
    }
  ],
  mistakes: [
    'Writing values or function bodies in a .d.ts file (only declarations allowed).',
    'A declaration that does not match the real JavaScript: TypeScript trusts it, so the crash happens at run time.',
    'Installing <code>@types/x</code> for a package that already ships its own types.',
    'Using overloads where a union or generic is simpler.'
  ],
  recap: [
    '<code>declare</code> describes values that exist elsewhere; it emits nothing.',
    '.d.ts files hold only types; they describe JavaScript code and packages.',
    '@types/name packages come from DefinitelyTyped.',
    'Overloads give different return types for different argument forms.',
    '<code>declare global</code> and interface merging extend globals; module augmentation extends packages.',
    'JSDoc + <code>// @ts-check</code> types plain JavaScript files.'
  ],
  exercises: [
    {
      id: 'df-dts',
      title: 'Write a .d.ts for a JavaScript file',
      instructions: `<p>The file <code>./money.js</code> is plain JavaScript:</p>
        <pre>exports.format = function (cents, currency) {
  return (currency || "$") + (cents / 100).toFixed(2);
};
exports.sum = function (items) {
  return items.reduce(function (t, i) { return t + i.cents * i.qty; }, 0);
};</pre>
        <p>Your code here <b>is</b> the declaration file for it (as if it were <code>money.d.ts</code>): declare <code>format(cents: number, currency?: string): string</code>, an <code>interface LineItem { cents: number; qty: number }</code> and <code>sum(items: LineItem[]): number</code>, all exported. Use <code>export declare function</code> (no bodies).</p>`,
      starter: ts`// declarations for money.js
`,
      hint: 'export interface LineItem { cents: number; qty: number }\nexport declare function format(cents: number, currency?: string): string;\nexport declare function sum(items: LineItem[]): number;',
      solution: ts`export interface LineItem { cents: number; qty: number }
export declare function format(cents: number, currency?: string): string;
export declare function sum(items: LineItem[]): number;`,
      tests: ts`
// @check: format and sum are declared
typeIs<Equal<Parameters<typeof format>, [cents: number, currency?: string]>>();
typeIs<Equal<ReturnType<typeof sum>, number>>();
// @check: LineItem has cents and qty
typeIs<Equal<LineItem, { cents: number; qty: number }>>();
// @end
test('declarations only', () => assert(!/\{\s*return/.test(source), 'A declaration file has no function bodies.'));
`
    },
    {
      id: 'df-overload',
      title: 'Overloads for createElement',
      instructions: `<p>Write overloads for <code>make</code> so that <code>make("input")</code> returns <code>{ tag: "input"; value: string }</code>, <code>make("img")</code> returns <code>{ tag: "img"; src: string }</code> and any other string returns <code>{ tag: string }</code>. The implementation creates the matching object (empty value/src).</p>`,
      starter: ts`function make(tag: string): { tag: string } {
  return { tag };
}`,
      hint: 'function make(tag: "input"): { tag: "input"; value: string };\nfunction make(tag: "img"): { tag: "img"; src: string };\nfunction make(tag: string): { tag: string };\nfunction make(tag: string) { ... }',
      solution: ts`function make(tag: "input"): { tag: "input"; value: string };
function make(tag: "img"): { tag: "img"; src: string };
function make(tag: string): { tag: string };
function make(tag: string): { tag: string; value?: string; src?: string } {
  if (tag === "input") return { tag, value: "" };
  if (tag === "img") return { tag, src: "" };
  return { tag };
}`,
      tests: ts`
// @check: overloads give precise types
const i = make("input");
typeIs<Equal<typeof i, { tag: "input"; value: string }>>();
const g = make("img");
typeIs<Equal<typeof g, { tag: "img"; src: string }>>();
const d = make("div");
typeIs<Equal<typeof d, { tag: string }>>();
// @end
test('runtime', () => { assertEqual(i, { tag: "input", value: "" }); assertEqual(g, { tag: "img", src: "" }); assertEqual(d, { tag: "div" }); });
`
    }
  ],
  quiz: [
    {
      q: 'What JavaScript does <code>declare const API_URL: string;</code> produce?',
      options: ['const API_URL = "";', 'Nothing at all', 'var API_URL;', 'An error'],
      answer: 1,
      explain: 'Declarations only inform the checker.'
    },
    {
      q: 'What can a .d.ts file contain?',
      options: ['Any code', 'Only types and declarations', 'Only JavaScript', 'Only tests'],
      answer: 1,
      explain: 'No values or function bodies.'
    },
    {
      q: 'Where do @types packages come from?',
      options: ['The TypeScript team only', 'The DefinitelyTyped community project', 'npm itself', 'They are generated at install time'],
      answer: 1,
      explain: 'Community-maintained types for JavaScript packages.'
    },
    {
      q: 'What is interface merging?',
      options: ['An error', 'Declaring the same interface again adds members to it', 'Combining two types with &', 'A tsconfig option'],
      answer: 1,
      explain: 'That is how declare global can extend Window or Array.'
    }
  ],
  project: {
    id: 'df-legacy',
    title: 'Project: Type a legacy JavaScript module',
    instructions: `<p>A colleague wrote <code>./events.js</code> in plain JavaScript years ago:</p>
      <pre>exports.createBus = function () {
  var handlers = {};
  return {
    on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); return function () { handlers[name] = handlers[name].filter(function (h) { return h !== fn; }); }; },
    emit: function (name, payload) { (handlers[name] || []).forEach(function (fn) { fn(payload); }); return (handlers[name] || []).length; }
  };
};</pre>
      <p>Its typings are in <code>./events.d.ts</code> (given): a generic <code>Bus&lt;E&gt;</code> where E maps event names to payload types, and <code>createBus&lt;E&gt;(): Bus&lt;E&gt;</code>. Now use it from TypeScript:</p>
      <ol>
        <li><code>type ShopEvents = { added: { sku: string; qty: number }; cleared: undefined }</code></li>
        <li><code>createCart()</code> returns <code>{ add(sku: string, qty: number): void; clear(): void; total(): number; bus: Bus&lt;ShopEvents&gt; }</code>. <code>add</code> emits <code>"added"</code>, <code>clear</code> emits <code>"cleared"</code>, and the cart keeps its total quantity by <b>listening to its own bus</b>.</li>
        <li>Sending the wrong payload (for example <code>bus.emit("added", { sku: "x" })</code>) must be a type error.</li>
      </ol>`,
    starter: ts`import { createBus, type Bus } from "./events";
`,
    hint: 'const bus = createBus<ShopEvents>(); let count = 0; bus.on("added", (p) => { count += p.qty; }); bus.on("cleared", () => { count = 0; });',
    solution: ts`import { createBus, type Bus } from "./events";

type ShopEvents = { added: { sku: string; qty: number }; cleared: undefined };

function createCart() {
  const bus = createBus<ShopEvents>();
  let count = 0;
  bus.on("added", (p) => { count += p.qty; });
  bus.on("cleared", () => { count = 0; });
  return {
    add(sku: string, qty: number): void { bus.emit("added", { sku, qty }); },
    clear(): void { bus.emit("cleared", undefined); },
    total(): number { return count; },
    bus
  };
}`,
    files: {
      'events.js': 'exports.createBus = function () {\n  var handlers = {};\n  return {\n    on: function (name, fn) { (handlers[name] = handlers[name] || []).push(fn); return function () { handlers[name] = handlers[name].filter(function (h) { return h !== fn; }); }; },\n    emit: function (name, payload) { (handlers[name] || []).forEach(function (fn) { fn(payload); }); return (handlers[name] || []).length; }\n  };\n};\n',
      'events.d.ts': 'export interface Bus<E> {\n  on<K extends keyof E>(name: K, fn: (payload: E[K]) => void): () => void;\n  emit<K extends keyof E>(name: K, payload: E[K]): number;\n}\nexport declare function createBus<E>(): Bus<E>;\n'
    },
    tests: ts`
const cart = createCart();
// @check: the bus is typed
typeIs<Equal<typeof cart.bus, Bus<ShopEvents>>>();
() => {
  // @ts-expect-error
  cart.bus.emit("added", { sku: "x" });
  // @ts-expect-error
  cart.bus.emit("removed", 1);
};
// @end
test('totals', () => { cart.add("pen", 2); cart.add("ink", 1); assertEqual(cart.total(), 3); cart.clear(); assertEqual(cart.total(), 0); });
test('outside listeners', () => {
  const c = createCart();
  const seen: string[] = [];
  const off = c.bus.on("added", (p) => seen.push(p.sku));
  c.add("a", 1); off(); c.add("b", 1);
  assertEqual(seen, ["a"]);
});
`,
    stretch: [
      'Add <code>once()</code> to the JavaScript and to the .d.ts.',
      'Rewrite events.js in TypeScript and delete the .d.ts: what changes for the users of the module?'
    ]
  }
});
