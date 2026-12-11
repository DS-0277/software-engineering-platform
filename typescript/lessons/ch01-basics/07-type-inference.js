window.LESSONS.push({
  id: 'type-inference',
  title: 'How Type Inference Works',
  summary: 'How TypeScript works out types you never wrote: inference from values, widening and literal types, best common type for arrays, contextual typing for callbacks, inferred return types, and when you should write the type yourself.',
  sections: [
    {
      heading: 'Types you never wrote',
      html: `
        <p>Most TypeScript code has far fewer annotations than you might expect, because the compiler <b>infers</b> types from the values and from the context. Good TypeScript style is: let inference do the obvious work, and annotate where it adds safety or clarity (function parameters, public APIs, empty collections).</p>
        <p>The rules below explain every inferred type you will see. Use the lab after this section: it is the real compiler, showing the type of every name, just like hovering in an editor.</p>`
    },
    {
      heading: 'Widening: const vs let, and inside objects',
      html: `
        <p>A <code>const</code> can never change, so <code>const n = 5</code> gets the <b>literal type</b> <code>5</code>. A <code>let</code> could be reassigned, so TypeScript <b>widens</b> the literal to its general type: <code>number</code>. Object properties and array elements can also be changed later, so they widen too, even inside a <code>const</code> object.</p>
        <p><code>as const</code> switches widening off: every property becomes <code>readonly</code> and keeps its literal type.</p>`,
      examples: [
        {
          code: ts`const size = "large";          // type "large"
let size2 = "large";           // type string
const box = { size: "large", qty: 2 };          // { size: string; qty: number }
const frozen = { size: "large", qty: 2 } as const;  // { readonly size: "large"; readonly qty: 2 }

type T1 = typeof size;
type T2 = typeof box.size;
type T3 = typeof frozen.size;
const check: [T1, T2, T3] = ["large", "anything", "large"];
console.log(check.join(" / "));`,
          expect: 'large / anything / large'
        },
        {
          caption: 'Because box.size widened to string, it no longer fits a literal union:',
          code: ts`type Size = "small" | "large";
function ship(size: Size) { return size; }

const box = { size: "large" };
ship(box.size);`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Arrays: the best common type',
      html: `
        <p>For an array literal, TypeScript looks at every element and picks a type they all fit: the <b>best common type</b>. Mixed elements give a <b>union</b>. An empty array has nothing to look at: with <code>strict</code> on, <code>const xs = []</code> starts as an "evolving" array whose type grows as you push, but in a property or return value it may end up as <code>never[]</code> or <code>any[]</code>. Annotate empty arrays.</p>`,
      examples: [
        {
          code: ts`const nums = [1, 2, 3];              // number[]
const mixed = [1, "two", true];       // (string | number | boolean)[]
const points = [{ x: 1 }, { x: 2, y: 3 }];   // ({ x: number; y?: undefined } | { x: number; y: number })[]
const pair = [1, "a"] as const;       // readonly [1, "a"]

const names: string[] = [];           // annotate empty arrays
names.push("Ada");
console.log(nums.length, mixed.length, points.length, pair[1], names);`,
          expect: "3 3 2 a [ 'Ada' ]"
        }
      ]
    },
    {
      heading: 'Contextual typing: types flowing in',
      html: `
        <p>Inference also works <b>backwards</b>, from where a value is used. A callback passed to <code>map</code> gets its parameter type from the array; a function assigned to a variable with a function type gets its parameter types from that type; an object literal returned from a function with a declared return type is checked against it. This is called <b>contextual typing</b>, and it is why you rarely annotate callback parameters.</p>`,
      examples: [
        {
          code: ts`const prices = [9.99, 24.5, 3];
const labels = prices.map((p) => "$" + p.toFixed(2));     // p: number, labels: string[]

type Handler = (event: { key: string; shift: boolean }) => void;
const onKey: Handler = (e) => {                             // e is typed from Handler
  console.log(e.shift ? e.key.toUpperCase() : e.key);
};
onKey({ key: "a", shift: true });
console.log(labels.join(" "));`,
          expect: 'A\n$9.99 $24.50 $3.00'
        },
        {
          caption: 'Take the callback out of its context and the parameter has no type to borrow:',
          code: ts`const toLabel = (p) => "$" + p.toFixed(2);   // p is implicitly any: an error under strict
console.log([1, 2].map(toLabel));`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Inferred return types',
      html: `
        <p>If you leave out a return type, TypeScript infers it from every <code>return</code> statement, as a union if they differ. That is handy for small helpers, but for exported functions an explicit return type is a <b>contract</b>: if the body changes by accident, the error appears inside the function, not in every caller.</p>`,
      examples: [
        {
          code: ts`function parse(text: string) {
  const n = Number(text);
  if (Number.isNaN(n)) return null;
  return n;
}
type R = ReturnType<typeof parse>;        // number | null

function find(id: number): { id: number; name: string } | undefined {
  return id === 1 ? { id, name: "Ada" } : undefined;
}
const r: R = parse("42");
console.log(r, find(1)?.name, find(2)?.name);`,
          expect: '42 Ada undefined'
        },
        {
          caption: 'With a declared return type, a mistake is reported where it happens:',
          code: ts`function total(prices: number[]): number {
  if (prices.length === 0) return "none";
  return prices.reduce((a, b) => a + b, 0);
}`,
          expectError: true
        }
      ]
    },
    {
      heading: 'When to annotate',
      html: `
        <table class="tbl">
          <tr><th>Annotate</th><th>Let inference work</th></tr>
          <tr><td>Function parameters (nothing to infer from)</td><td>Local variables with an initial value</td></tr>
          <tr><td>Exported functions' return types</td><td>Callback parameters (<code>map</code>, <code>filter</code>, event handlers)</td></tr>
          <tr><td>Empty arrays and objects that will be filled later</td><td>Small private helpers</td></tr>
          <tr><td>Variables declared now and assigned later</td><td>Values where <code>as const</code> or <code>satisfies</code> says it better</td></tr>
        </table>`
    }
  ],
  mistakes: [
    'Annotating everything, so types repeat what the code already says and drift out of date.',
    'Expecting an object property to keep its literal type: <code>{ size: "large" }</code> widens to <code>string</code>.',
    'Leaving empty arrays unannotated and getting <code>never[]</code> or <code>any[]</code>.',
    'Pulling a callback out into a variable and losing its contextual type.',
    'No return type on an exported function, so a change in the body silently changes its API.'
  ],
  recap: [
    '<code>const</code> keeps literal types; <code>let</code>, properties and array elements widen.',
    '<code>as const</code> keeps literals and makes everything readonly.',
    'Array literals get the best common type, often a union.',
    'Contextual typing gives callbacks their parameter types.',
    'Annotate parameters, exported return types and empty collections.'
  ],
  exercises: [
    {
      id: 'ti-predict',
      title: 'Predict the inferred types',
      instructions: `<p>Replace each <code>unknown</code> in the <code>Answers</code> tuple with the exact type TypeScript infers for <code>a</code>, <code>b</code>, <code>c</code>, <code>d</code> and <code>e</code>. The checks compare your answers with the real inferred types.</p>`,
      starter: ts`const a = 10;
let b = "hi";
const c = { on: true };
const d = [1, "x"];
const e = ["up", "down"] as const;

type Answers = [unknown, unknown, unknown, unknown, unknown];`,
      hint: 'a is the literal 10; b widens to string; c.on widens to boolean; d is (string | number)[]; e is a readonly tuple of two literals.',
      solution: ts`const a = 10;
let b = "hi";
const c = { on: true };
const d = [1, "x"];
const e = ["up", "down"] as const;

type Answers = [10, string, { on: boolean }, (string | number)[], readonly ["up", "down"]];`,
      tests: ts`
// @check: a and b
typeIs<Equal<Answers[0], typeof a>>();
typeIs<Equal<Answers[1], typeof b>>();
// @check: c
typeIs<Equal<Answers[2], typeof c>>();
// @check: d
typeIs<Equal<Answers[3], typeof d>>();
// @check: e
typeIs<Equal<Answers[4], typeof e>>();
// @end
`
    },
    {
      id: 'ti-fix',
      title: 'Fix the widened config',
      instructions: `<p><code>applyTheme</code> needs a <code>Theme</code>, but <code>settings.theme</code> widened to <code>string</code>, so the last line is an error. Fix it by changing <b>only</b> the <code>settings</code> declaration (do not touch <code>applyTheme</code> or the call), so that <code>settings.theme</code> keeps its literal type. Then make <code>applyTheme</code> return <code>"Theme: " + theme</code>.</p>`,
      starter: ts`type Theme = "light" | "dark";

function applyTheme(theme: Theme): string {
  return "";
}

const settings = { theme: "dark", fontSize: 14 };

console.log(applyTheme(settings.theme));`,
      hint: 'Add as const after the object literal (or annotate: const settings: { theme: Theme; fontSize: number } = ...).',
      solution: ts`type Theme = "light" | "dark";

function applyTheme(theme: Theme): string {
  return "Theme: " + theme;
}

const settings = { theme: "dark", fontSize: 14 } as const;

console.log(applyTheme(settings.theme));`,
      tests: ts`
test('applies the theme', () => assertEqual(applyTheme(settings.theme), "Theme: dark"));
// @check: theme keeps its literal type
typeIs<Equal<typeof settings.theme extends Theme ? true : false, true>>();
// @end
`
    }
  ],
  quiz: [
    { q: 'What type does <code>let mode = "fast"</code> get?', options: ['"fast"', 'string', 'any', 'unknown'], answer: 1, explain: 'let can be reassigned, so the literal widens to string.' },
    { q: 'What type does <code>const p = { x: 1 }</code> give <code>p.x</code>?', options: ['1', 'number', 'readonly 1', 'any'], answer: 1, explain: 'Object properties can change, so they widen, even in a const object.' },
    { q: 'What is the type of <code>[1, "a"]</code>?', options: ['[number, string]', '(string | number)[]', 'any[]', 'unknown[]'], answer: 1, explain: 'The best common type of the elements, as an array. Use as const for a tuple.' },
    { q: 'Why does <code>[1, 2].map((n) =&gt; n * 2)</code> need no annotation on <code>n</code>?', options: ['n is any', 'Contextual typing: map tells the callback its parameter is a number', 'Arrow functions are untyped', 'Because of as const'], answer: 1, explain: 'The type flows in from where the callback is used.' },
    { q: 'Where is an explicit return type most valuable?', options: ['On every tiny helper', 'On exported functions, as a contract', 'On callbacks', 'Never'], answer: 1, explain: 'A mistake is then reported inside the function, not in every caller.' }
  ],
  project: {
    id: 'ti-project',
    title: 'Project: Typed settings without repeating yourself',
    instructions: `<p>Write the default settings <b>once</b> as a value and derive every type from it, so adding a setting needs only one change:</p>
      <ul>
        <li><code>DEFAULTS</code>: <code>{ theme: "light", fontSize: 14, language: "en", autosave: true }</code>. Make the values keep the right types (for example <code>"light" as Theme</code>, so the property is <code>"light" | "dark"</code> and not just <code>string</code>), and check the whole object with <code>satisfies SettingsShape</code>, a type you write.</li>
        <li><code>type Settings = typeof DEFAULTS</code> must come out as: <code>theme</code> is <code>"light" | "dark"</code>, <code>fontSize</code> is <code>number</code>, <code>language</code> is <code>"en" | "fr" | "de"</code>, <code>autosave</code> is <code>boolean</code>.</li>
        <li><code>update(current, changes)</code>: takes <code>Settings</code> and a <code>Partial&lt;Settings&gt;</code> and returns a new object; it must not change <code>current</code>.</li>
        <li><code>describe(s)</code>: returns a string like <code>"dark, 16px, fr, autosave on"</code>.</li>
      </ul>`,
    starter: ts`type Theme = "light" | "dark";
type Language = "en" | "fr" | "de";

const DEFAULTS = { theme: "light", fontSize: 14, language: "en", autosave: true };
type Settings = typeof DEFAULTS;

function update(current: Settings, changes: Partial<Settings>): Settings {
  return current;
}

function describe(s: Settings): string {
  return "";
}`,
    hint: 'const DEFAULTS = { theme: "light" as Theme, fontSize: 14, language: "en" as Language, autosave: true as boolean } satisfies SettingsShape (satisfies keeps true as the literal type true otherwise); update: return { ...current, ...changes }.',
    solution: ts`type Theme = "light" | "dark";
type Language = "en" | "fr" | "de";
type SettingsShape = { theme: Theme; fontSize: number; language: Language; autosave: boolean };

const DEFAULTS = { theme: "light" as Theme, fontSize: 14, language: "en" as Language, autosave: true as boolean } satisfies SettingsShape;
type Settings = typeof DEFAULTS;

function update(current: Settings, changes: Partial<Settings>): Settings {
  return { ...current, ...changes };
}

function describe(s: Settings): string {
  return s.theme + ", " + s.fontSize + "px, " + s.language + ", autosave " + (s.autosave ? "on" : "off");
}`,
    tests: ts`
test('update merges', () => assertEqual(update(DEFAULTS, { theme: "dark", fontSize: 16 }), { theme: "dark", fontSize: 16, language: "en", autosave: true }));
test('update does not change the input', () => { update(DEFAULTS, { autosave: false }); assertEqual(DEFAULTS.autosave, true); });
test('describe', () => assertEqual(describe(update(DEFAULTS, { theme: "dark", fontSize: 16, language: "fr" })), "dark, 16px, fr, autosave on"));
// @check: theme is the union
typeIs<Equal<Settings["theme"], "light" | "dark">>();
// @check: fontSize is number
typeIs<Equal<Settings["fontSize"], number>>();
// @check: language is the union
typeIs<Equal<Settings["language"], "en" | "fr" | "de">>();
// @check: autosave is boolean
typeIs<Equal<Settings["autosave"], boolean>>();
// @check: bad values are rejected
// @ts-expect-error
() => { update(DEFAULTS, { theme: "blue" }); };
// @end
`
  }
});
