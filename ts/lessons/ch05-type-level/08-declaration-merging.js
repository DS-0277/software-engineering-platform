window.LESSONS.push({
  id: 'declaration-merging',
  title: 'Declaration Merging and Namespaces',
  summary: 'TypeScript can join several declarations with the same name into one: interfaces that merge, functions and classes that gain static members through a namespace, enums with helper functions, and augmenting types you do not own.',
  sections: [
    {
      heading: 'One name, three meanings',
      html: `
        <p>A name in TypeScript can stand for up to three things at once: a <b>value</b> (something that exists at run time), a <b>type</b>, and a <b>namespace</b> (a container of names). A class is both a value and a type; an interface is only a type; a <code>const</code> is only a value.</p>
        <p>When two declarations share a name and are allowed to combine, TypeScript <b>merges</b> them. This is how libraries describe JavaScript patterns such as "a function that also has properties", and how you add your own fields to someone else's types.</p>
        <table class="tbl">
          <tr><th>Declaration</th><th>Value?</th><th>Type?</th><th>Namespace?</th></tr>
          <tr><td>interface, type</td><td></td><td>yes</td><td></td></tr>
          <tr><td>const, let, function</td><td>yes</td><td></td><td></td></tr>
          <tr><td>class, enum</td><td>yes</td><td>yes</td><td></td></tr>
          <tr><td>namespace (with code)</td><td>yes</td><td></td><td>yes</td></tr>
        </table>`,
      examples: [
        {
          caption: 'A const and a type can share a name: TypeScript knows which one you mean from where it is used.',
          code: ts`const Point = { origin: { x: 0, y: 0 } };   // the value
type Point = { x: number; y: number };        // the type

const p: Point = Point.origin;
console.log(p);`,
          expect: '{ x: 0, y: 0 }'
        }
      ]
    },
    {
      heading: 'Interfaces merge',
      html: `
        <p>Two <code>interface</code> declarations with the same name in the same scope become one interface with all the members. (Two <code>type</code> aliases with the same name are an error: that is one of the real differences between them.) Members with the same name must have the same type; methods with the same name become <b>overloads</b>, with the later declaration's overloads first.</p>`,
      examples: [
        {
          code: ts`interface Settings { theme: "light" | "dark" }
interface Settings { fontSize: number }

const s: Settings = { theme: "dark", fontSize: 14 };   // needs both
console.log(s);`,
          expect: "{ theme: 'dark', fontSize: 14 }"
        },
        {
          caption: 'type aliases do not merge:',
          code: ts`type Settings = { theme: string };
type Settings = { fontSize: number };`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Functions with a namespace',
      html: `
        <p>A <code>namespace</code> with the same name as a function <b>adds properties to the function</b>, fully typed. Many JavaScript libraries look like this (a callable main export that also carries helpers and settings), and their declaration files use exactly this merge. Today you can often just assign properties to the function (Chapter 2), but you will meet this form in <code>.d.ts</code> files.</p>`,
      examples: [
        {
          code: ts`function money(n: number): string {
  return money.symbol + n.toFixed(money.decimals);
}
namespace money {
  export let symbol = "$";
  export let decimals = 2;
  export function parse(text: string): number { return Number(text.replace(/[^0-9.-]/g, "")); }
}

console.log(money(3.5), money.parse("$1,250.75"));
money.symbol = "€";
console.log(money(10));`,
          expect: '$3.50 1250.75\n€10.00'
        }
      ]
    },
    {
      heading: 'Classes and enums with a namespace',
      html: `
        <p>The same merge works for classes (adding static-like helpers and nested types) and for enums (adding functions next to the members). With classes, prefer real <code>static</code> members in new code; the namespace form is useful for <b>nested types</b>, such as <code>Color.Options</code>, which a class body cannot declare.</p>`,
      examples: [
        {
          code: ts`class Color {
  constructor(public hex: string, public options: Color.Options = {}) {}
}
namespace Color {
  export interface Options { alpha?: number }     // a type nested under the class name
  export const red = new Color("#ff0000");
}

enum Level { Low, Medium, High }
namespace Level {
  export function label(l: Level): string { return Level[l].toLowerCase(); }
}

const c = new Color("#00ff00", { alpha: 0.5 });
const opts: Color.Options = c.options;
console.log(Color.red.hex, opts.alpha, Level.label(Level.High));`,
          expect: '#ff0000 0.5 high'
        }
      ]
    },
    {
      heading: 'Augmenting types you do not own',
      html: `
        <p>Merging is also how you <b>extend</b> types from the platform or a library. Inside a module, <code>declare global { ... }</code> reopens global types such as <code>Array</code> or <code>Window</code>; <code>declare module "lib" { ... }</code> reopens a library's types (Chapter 7 shows that in a <code>.d.ts</code> file). You only add types this way: you still have to add the real value yourself.</p>
        <p>Use it sparingly. Adding methods to built-in prototypes can clash with future JavaScript versions; adding a field to a library's config or request type is the common, safe use.</p>`,
      examples: [
        {
          code: ts`interface AppEvents { saved: { id: number } }

// Pretend this lives in a plugin module: it adds an event to the shared map
interface AppEvents { deleted: { id: number; soft: boolean } }

function emit<K extends keyof AppEvents>(name: K, data: AppEvents[K]): string {
  return name + " " + JSON.stringify(data);
}
console.log(emit("saved", { id: 1 }));
console.log(emit("deleted", { id: 2, soft: true }));`,
          expect: 'saved {"id":1}\ndeleted {"id":2,"soft":true}'
        },
        {
          code: ts`declare global {
  interface Array<T> { second(): T | undefined }
}
Array.prototype.second = function () { return this[1]; };
console.log([10, 20, 30].second());
export {};`,
          expect: '20'
        }
      ]
    },
    {
      heading: 'Namespaces versus modules',
      html: `
        <p><code>namespace</code> started life as "internal modules", a way to group code before JavaScript had modules. For organising new code, use ES modules (<code>import</code>/<code>export</code>). Keep namespaces for the merges in this lesson and for reading declaration files. Some build settings (such as <code>erasableSyntaxOnly</code>, used when Node runs TypeScript by just stripping types) reject namespaces that contain code, because they generate JavaScript.</p>`
    }
  ],
  mistakes: [
    'Declaring the same <code>type</code> alias twice and expecting it to merge like an interface.',
    'Merging interfaces by accident: two unrelated <code>interface User</code> in the same scope silently combine.',
    'Using namespaces to organise new application code instead of modules.',
    'Augmenting a global type without also providing the runtime value.'
  ],
  recap: [
    'A name can be a value, a type and a namespace at the same time.',
    'Interfaces merge; type aliases do not.',
    'A namespace can add members to a function, class or enum of the same name.',
    '<code>declare global</code> and <code>declare module</code> augment types you do not own.'
  ],
  exercises: [
    {
      id: 'dm-slug',
      title: 'A function with settings',
      instructions: `<p>Write <code>slug(text)</code>, which lower-cases the text, turns every run of characters that are not letters or digits into <code>slug.separator</code>, and trims separators from both ends. Merge a <code>namespace slug</code> that exports <code>let separator = "-"</code> and a function <code>isSlug(text)</code> that is true when <code>slug(text) === text</code>.</p>`,
      starter: ts`function slug(text: string): string {
  return text;
}`,
      hint: 'const sep = slug.separator; text.toLowerCase().replace(/[^a-z0-9]+/g, sep), then trim: split(sep).filter(Boolean).join(sep).',
      solution: ts`function slug(text: string): string {
  const sep = slug.separator;
  return text.toLowerCase().replace(/[^a-z0-9]+/g, sep).split(sep).filter(Boolean).join(sep);
}
namespace slug {
  export let separator = "-";
  export function isSlug(text: string): boolean { return slug(text) === text; }
}`,
      tests: ts`
test('slug', () => assertEqual(slug("  Hello, Typed World! "), "hello-typed-world"));
test('isSlug', () => assertEqual([slug.isSlug("a-b"), slug.isSlug("A b")], [true, false]));
test('separator', () => { slug.separator = "_"; const r = slug("Big Cat"); slug.separator = "-"; assertEqual(r, "big_cat"); });
// @check: the namespace members are typed
typeIs<Equal<typeof slug.separator, string>>();
typeIs<Equal<ReturnType<typeof slug.isSlug>, boolean>>();
// @end
`
    },
    {
      id: 'dm-events',
      title: 'Extend an event map',
      instructions: `<p>The interface <code>Events</code> lists events and their data. Without changing the first declaration, add two events with a second <code>interface Events</code>: <code>login</code> with <code>{ user: string }</code> and <code>logout</code> with <code>{ user: string; reason: "timeout" | "manual" }</code>. Then make <code>describe</code> handle all three.</p>`,
      starter: ts`interface Events { ping: { at: number } }

function describe<K extends keyof Events>(name: K, data: Events[K]): string {
  return name + " " + JSON.stringify(data);
}`,
      hint: 'interface Events { login: { user: string }; logout: { user: string; reason: "timeout" | "manual" } }',
      solution: ts`interface Events { ping: { at: number } }
interface Events {
  login: { user: string };
  logout: { user: string; reason: "timeout" | "manual" };
}

function describe<K extends keyof Events>(name: K, data: Events[K]): string {
  return name + " " + JSON.stringify(data);
}`,
      tests: ts`
test('works', () => assertEqual(describe("logout", { user: "ada", reason: "manual" }), 'logout {"user":"ada","reason":"manual"}'));
test('merged and original', () => assertEqual(describe("ping", { at: 1 }), 'ping {"at":1}'));
// @check: the merged interface has all three events
typeIs<Equal<keyof Events, "ping" | "login" | "logout">>();
// @ts-expect-error
() => { describe("logout", { user: "ada", reason: "crash" }); };
// @end
`
    }
  ],
  quiz: [
    { q: 'What happens with two <code>interface User</code> declarations in the same scope?', options: ['An error', 'The second replaces the first', 'They merge into one interface', 'Only the first is used'], answer: 2, explain: 'Interfaces merge. Type aliases would be an error.' },
    { q: 'What does a <code>namespace</code> with the same name as a function do?', options: ['Nothing', 'Adds typed properties to the function', 'Makes a second function', 'Turns the function into a class'], answer: 1, explain: 'It describes a callable value that also has members.' },
    { q: 'Which can be both a value and a type?', options: ['interface', 'type alias', 'class', 'let'], answer: 2, explain: 'A class creates a constructor value and an instance type.' },
    { q: 'For organising new code, what should you use?', options: ['namespaces', 'ES modules', 'global scripts', 'declare global'], answer: 1, explain: 'Modules replaced namespaces for structuring code.' }
  ],
  project: {
    id: 'dm-project',
    title: 'Project: A plugin-friendly config',
    instructions: `<p>Build a small config system that plugins extend through <b>interface merging</b>:</p>
      <ul>
        <li><code>interface Config { appName: string }</code> is the core config.</li>
        <li>Two "plugins" each add to it with their own <code>interface Config</code>: a logger plugin adds <code>logLevel: "debug" | "info" | "error"</code>, and a cache plugin adds <code>cacheSeconds: number</code>.</li>
        <li><code>function config(): config.Builder</code>, merged with <code>namespace config</code>, which exports <code>interface Builder</code> (<code>set&lt;K extends keyof Config&gt;(key: K, value: Config[K]): Builder</code> and <code>build(): Config</code>) and a <code>defaults: Config</code> object.</li>
        <li><code>build()</code> starts from <code>config.defaults</code> (appName <code>"app"</code>, logLevel <code>"info"</code>, cacheSeconds <code>60</code>) and applies every <code>set</code> in order.</li>
      </ul>`,
    starter: ts`interface Config { appName: string }
`,
    hint: 'function config(): config.Builder { const changes: Partial<Config> = {}; const b: config.Builder = { set(k, v) { changes[k] = v; return b; }, build() { return { ...config.defaults, ...changes }; } }; return b; }',
    solution: ts`interface Config { appName: string }

// logger plugin
interface Config { logLevel: "debug" | "info" | "error" }

// cache plugin
interface Config { cacheSeconds: number }

function config(): config.Builder {
  const changes: Partial<Config> = {};
  const builder: config.Builder = {
    set(key, value) { changes[key] = value; return builder; },
    build() { return { ...config.defaults, ...changes }; }
  };
  return builder;
}

namespace config {
  export interface Builder {
    set<K extends keyof Config>(key: K, value: Config[K]): Builder;
    build(): Config;
  }
  export const defaults: Config = { appName: "app", logLevel: "info", cacheSeconds: 60 };
}`,
    tests: ts`
const c = config().set("appName", "shop").set("cacheSeconds", 5).build();
test('build', () => assertEqual(c, { appName: "shop", logLevel: "info", cacheSeconds: 5 }));
test('defaults untouched', () => assertEqual(config.defaults.appName, "app"));
// @check: merged keys and value types
typeIs<Equal<keyof Config, "appName" | "logLevel" | "cacheSeconds">>();
// @ts-expect-error
() => { config().set("logLevel", "verbose"); };
// @ts-expect-error
() => { config().set("port", 80); };
// @end
`
  }
});
