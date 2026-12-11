window.LESSONS.push({
  id: 'tsconfig',
  title: 'tsconfig.json and Strictness',
  summary: 'How a real project is set up: the tsc command, tsconfig.json, what strict turns on, the extra safety flags worth enabling, and the settings for target, lib and modules.',
  sections: [
    {
      heading: 'Running TypeScript on your computer',
      html: `
        <p>In this course the compiler runs in your browser. In a real project you install it with npm and run <code>tsc</code> (the TypeScript compiler):</p>
        <pre>npm install --save-dev typescript
npx tsc --init          # creates tsconfig.json
npx tsc                 # type-check and compile the project
npx tsc --noEmit        # only type-check (common when a bundler builds the code)
npx tsc --watch         # re-check whenever a file changes</pre>
        <p>Modern Node.js (23.6+) can also run <code>.ts</code> files directly by stripping types (<code>node app.ts</code>), and tools like Vite, esbuild, Bun and Deno do the same. They <b>do not type-check</b>: they only delete the types. So <code>tsc --noEmit</code> (or your editor) is still what finds the errors, usually in CI.</p>
        <p>TypeScript 7 is a rewrite of the compiler in Go and is about ten times faster; the language and tsconfig options stay the same. (This course runs TypeScript 6, the last version written in JavaScript, because it can run inside a browser.)</p>`
    },
    {
      heading: 'tsconfig.json',
      html: `
        <p><code>tsconfig.json</code> in the project's root folder tells <code>tsc</code> which files to check and how. A good modern starting point for an app built with a bundler:</p>
        <pre>{
  "compilerOptions": {
    "target": "es2022",
    "lib": ["es2024", "dom", "dom.iterable"],
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "noEmit": true
  },
  "include": ["src"]
}</pre>
        <table class="ty-table">
          <tr><th>Option</th><th>Means</th></tr>
          <tr><td><code>target</code></td><td>Which JavaScript version to output. Newer syntax is rewritten for older targets.</td></tr>
          <tr><td><code>lib</code></td><td>Which built-in APIs exist (<code>dom</code> for browsers; for Node install <code>@types/node</code> instead).</td></tr>
          <tr><td><code>module</code> / <code>moduleResolution</code></td><td>How imports are written and found (see the modules lesson).</td></tr>
          <tr><td><code>include</code> / <code>exclude</code></td><td>Which files belong to the project.</td></tr>
          <tr><td><code>outDir</code>, <code>declaration</code></td><td>Where to write .js files, and whether to write .d.ts files (for libraries).</td></tr>
          <tr><td><code>skipLibCheck</code></td><td>Do not type-check other people's .d.ts files: faster, and their bugs do not block you.</td></tr>
        </table>`
    },
    {
      heading: 'What strict turns on',
      html: `
        <p><code>"strict": true</code> is a bundle of flags. This course has had them on all along. Each one closes a hole:</p>
        <table class="ty-table">
          <tr><th>Flag</th><th>Catches</th></tr>
          <tr><td><code>noImplicitAny</code></td><td>parameters and variables whose type silently becomes <code>any</code></td></tr>
          <tr><td><code>strictNullChecks</code></td><td>using a value that might be <code>null</code> or <code>undefined</code></td></tr>
          <tr><td><code>strictFunctionTypes</code></td><td>passing callbacks whose parameter types do not really fit</td></tr>
          <tr><td><code>strictPropertyInitialization</code></td><td>class fields that are never given a value</td></tr>
          <tr><td><code>useUnknownInCatchVariables</code></td><td><code>catch (e)</code> being <code>any</code> instead of <code>unknown</code></td></tr>
          <tr><td><code>noImplicitThis</code>, <code>strictBindCallApply</code>, <code>alwaysStrict</code></td><td><code>this</code> of type any; wrong arguments to bind/call/apply; non-strict JavaScript</td></tr>
        </table>
        <p>In the editors on this page, a first line like <code>// @tsconfig: { "strict": false }</code> changes flags for that code only. Try the example below with and without that line.</p>`,
      examples: [
        {
          code: ts`// @tsconfig: { "strict": false }
function double(x) {            // x is silently any
  return x * 2;
}
let title: string = null;       // allowed without strictNullChecks
console.log(double("oops"), title);   // NaN null: bugs nobody warned about`,
          expect: 'NaN null'
        },
        {
          code: ts`function double(x) {            // with strict: Parameter 'x' implicitly has an 'any' type
  return x * 2;
}
let title: string = null;       // with strict: null is not a string`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Extra safety beyond strict',
      html: `
        <p>A few flags are not in <code>strict</code> because they make existing code noisier, but they catch real bugs. For new projects, consider them:</p>
        <ul>
          <li><b><code>noUncheckedIndexedAccess</code></b>: reading <code>arr[i]</code> or <code>record[key]</code> gives <code>T | undefined</code>, because the index might be missing. This catches a whole class of "undefined is not a function" crashes.</li>
          <li><b><code>exactOptionalPropertyTypes</code></b>: <code>{ name?: string }</code> means "may be absent", not "may be set to undefined".</li>
          <li><b><code>noImplicitReturns</code></b>, <b><code>noFallthroughCasesInSwitch</code></b>: every path returns; no accidental fall-through.</li>
          <li><b><code>noImplicitOverride</code></b>: methods that override a parent's must say <code>override</code>.</li>
        </ul>`,
      examples: [
        {
          code: ts`// @tsconfig: { "noUncheckedIndexedAccess": true }
const scores: Record<string, number> = { ada: 9 };
const names = ["Ada", "Alan"];

const s = scores["bob"];           // number | undefined
const third = names[2];            // string | undefined
console.log(s.toFixed(1));         // error: s is possibly undefined
console.log(third.toUpperCase());  // error: third is possibly undefined`,
          expectError: true
        },
        {
          code: ts`// @tsconfig: { "noUncheckedIndexedAccess": true }
const scores: Record<string, number> = { ada: 9 };
const names = ["Ada", "Alan"];

console.log((scores["bob"] ?? 0).toFixed(1));
const third = names[2];
console.log(third ? third.toUpperCase() : "no third name");
for (const n of names) console.log(n.length);     // for...of items are not undefined`,
          expect: '0.0\nno third name\n3\n4'
        }
      ]
    },
    {
      heading: 'Turning strictness on in an old project',
      html: `
        <p>Switching <code>strict</code> on in a large codebase can show thousands of errors at once. A calm approach:</p>
        <ol>
          <li>Turn on one flag at a time, starting with <code>noImplicitAny</code>, then <code>strictNullChecks</code>.</li>
          <li>Fix errors folder by folder; commit often.</li>
          <li>Where a fix is hard right now, use <code>// @ts-expect-error</code> with a comment explaining why, and come back later. Unlike <code>@ts-ignore</code>, it complains when the error is gone, so stale suppressions get cleaned up.</li>
        </ol>`
    }
  ],
  mistakes: [
    'Assuming a tool that runs .ts files also checks types. Most only strip them; run <code>tsc --noEmit</code>.',
    'Setting <code>"lib": ["dom"]</code> for a Node.js program (use @types/node) or forgetting <code>dom</code> for a browser app.',
    'Turning <code>strict</code> off to make errors go away; the bugs stay.',
    'Using <code>@ts-ignore</code> instead of <code>@ts-expect-error</code>.'
  ],
  recap: [
    '<code>tsc</code> type-checks and compiles; <code>--noEmit</code> only checks.',
    'tsconfig.json holds compilerOptions, include and exclude.',
    '<code>strict</code> bundles noImplicitAny, strictNullChecks and more; always use it for new code.',
    '<code>noUncheckedIndexedAccess</code> and <code>exactOptionalPropertyTypes</code> add even more safety.',
    'Migrate strictness one flag at a time.'
  ],
  exercises: [
    {
      id: 'tc-safe-index',
      title: 'Safe with noUncheckedIndexedAccess',
      instructions: `<p>This code runs with <code>noUncheckedIndexedAccess</code> on (see the first line), so it has type errors. Fix <code>initials</code> and <code>priceOf</code> <b>without</b> <code>!</code> or <code>as</code>: skip empty names, and return 0 for unknown products.</p>`,
      starter: ts`// @tsconfig: { "noUncheckedIndexedAccess": true }
const PRICES: Record<string, number> = { pen: 2, ink: 9 };

function initials(names: string[]): string {
  return names.map((n) => n[0].toUpperCase()).join("");
}

function priceOf(product: string): number {
  return PRICES[product] * 1;
}`,
      hint: 'n[0] is string | undefined: use n[0]?.toUpperCase() ?? "". For the price: return PRICES[product] ?? 0;',
      solution: ts`// @tsconfig: { "noUncheckedIndexedAccess": true }
const PRICES: Record<string, number> = { pen: 2, ink: 9 };

function initials(names: string[]): string {
  return names.map((n) => n[0]?.toUpperCase() ?? "").join("");
}

function priceOf(product: string): number {
  return PRICES[product] ?? 0;
}`,
      tests: ts`
test('no assertions', () => assert(!/!\.|!\)|\bas\b/.test(source.replace(/\/\/.*$/gm, "")), 'Do not use ! or as.'));
test('initials', () => { assertEqual(initials(["ada", "alan"]), "AA"); assertEqual(initials(["", "grace"]), "G"); });
test('priceOf', () => { assertEqual(priceOf("ink"), 9); assertEqual(priceOf("cap"), 0); });
`
    },
    {
      id: 'tc-strict-fix',
      title: 'Make it strict',
      instructions: `<p>This code only compiles because strict mode is switched off in the first line. Delete that line, then fix every error: give the parameters types, handle the possible <code>undefined</code> from <code>find</code> (return <code>"nobody"</code>), and initialise the class field.</p>`,
      starter: ts`// @tsconfig: { "strict": false }
type User = { id: number; name: string };

function nameOf(users, id) {
  return users.find((u) => u.id === id).name;
}

class Counter {
  count: number;
  add() { this.count++; return this.count; }
}`,
      hint: 'function nameOf(users: User[], id: number): string { return users.find(...)?.name ?? "nobody"; } and count = 0;',
      solution: ts`type User = { id: number; name: string };

function nameOf(users: User[], id: number): string {
  return users.find((u) => u.id === id)?.name ?? "nobody";
}

class Counter {
  count = 0;
  add() { this.count++; return this.count; }
}`,
      tests: ts`
test('strict is on', () => assert(!/@tsconfig/.test(source), 'Remove the @tsconfig line so strict mode is on.'));
test('nameOf', () => { const us = [{ id: 1, name: "Ada" }]; assertEqual(nameOf(us, 1), "Ada"); assertEqual(nameOf(us, 2), "nobody"); });
test('Counter', () => { const c = new Counter(); c.add(); assertEqual(c.add(), 2); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>tsc --noEmit</code> do?',
      options: ['Deletes the output', 'Type-checks without writing JavaScript files', 'Runs the program', 'Turns off errors'],
      answer: 1,
      explain: 'Used when another tool builds the code.'
    },
    {
      q: 'Which flag makes <code>arr[i]</code> have type <code>T | undefined</code>?',
      options: ['strict', 'noImplicitAny', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes'],
      answer: 2,
      explain: 'It is not part of strict, but very useful.'
    },
    {
      q: 'Does running a .ts file with Node.js type stripping check the types?',
      options: ['Yes, fully', 'No, it only removes the types', 'Only with strict', 'Only for imports'],
      answer: 1,
      explain: 'Type stripping is fast because it skips checking.'
    },
    {
      q: 'Why prefer <code>@ts-expect-error</code> over <code>@ts-ignore</code>?',
      options: ['It is shorter', 'It reports when the error it hides is gone', 'It fixes the error', 'No difference'],
      answer: 1,
      explain: 'Unused expect-error comments become errors, so they get cleaned up.'
    }
  ],
  project: {
    id: 'tc-audit',
    title: 'Project: A tsconfig auditor',
    instructions: `<p>Write a function that reviews a tsconfig object and gives advice, a small tool you could run in CI.</p>
      <ol>
        <li><code>type Severity = "error" | "warning"</code>; <code>type Finding = { option: string; severity: Severity; message: string }</code>.</li>
        <li><code>type CompilerOptions = { strict?: boolean; noUncheckedIndexedAccess?: boolean; skipLibCheck?: boolean; target?: string; lib?: string[]; noImplicitAny?: boolean }</code> and <code>type TsConfig = { compilerOptions?: CompilerOptions; include?: string[] }</code>.</li>
        <li><code>audit(config: TsConfig, env: "browser" | "node"): Finding[]</code>, in this order:
          <ul>
            <li><code>strict</code> not true → error "Turn on strict"</li>
            <li><code>noImplicitAny</code> explicitly false → error "Do not disable noImplicitAny"</li>
            <li><code>noUncheckedIndexedAccess</code> not true → warning "Consider noUncheckedIndexedAccess"</li>
            <li>target is <code>"es5"</code> or <code>"es3"</code> (any case) → warning "Target is very old"</li>
            <li>env browser and lib given without <code>"dom"</code> (any case) → error "Browser code needs the dom lib"; env node and lib includes dom → warning "Node code should not use the dom lib"</li>
            <li>no <code>include</code> → warning "Say which files to include"</li>
          </ul>
        </li>
        <li><code>score(findings: Finding[]): number</code>: 100 minus 25 per error and 10 per warning, never below 0.</li>
      </ol>`,
    starter: ts`type Severity = "error" | "warning";
type Finding = { option: string; severity: Severity; message: string };
`,
    hint: 'const out: Finding[] = []; const o = config.compilerOptions ?? {}; then push findings in order. Use .toLowerCase() for target and lib entries.',
    solution: ts`type Severity = "error" | "warning";
type Finding = { option: string; severity: Severity; message: string };
type CompilerOptions = { strict?: boolean; noUncheckedIndexedAccess?: boolean; skipLibCheck?: boolean; target?: string; lib?: string[]; noImplicitAny?: boolean };
type TsConfig = { compilerOptions?: CompilerOptions; include?: string[] };

function audit(config: TsConfig, env: "browser" | "node"): Finding[] {
  const out: Finding[] = [];
  const o = config.compilerOptions ?? {};
  const add = (option: string, severity: Severity, message: string) => out.push({ option, severity, message });
  if (o.strict !== true) add("strict", "error", "Turn on strict");
  if (o.noImplicitAny === false) add("noImplicitAny", "error", "Do not disable noImplicitAny");
  if (o.noUncheckedIndexedAccess !== true) add("noUncheckedIndexedAccess", "warning", "Consider noUncheckedIndexedAccess");
  const target = (o.target ?? "").toLowerCase();
  if (target === "es5" || target === "es3") add("target", "warning", "Target is very old");
  if (o.lib) {
    const hasDom = o.lib.some((l) => l.toLowerCase() === "dom");
    if (env === "browser" && !hasDom) add("lib", "error", "Browser code needs the dom lib");
    if (env === "node" && hasDom) add("lib", "warning", "Node code should not use the dom lib");
  }
  if (!config.include) add("include", "warning", "Say which files to include");
  return out;
}

function score(findings: Finding[]): number {
  const total = findings.reduce((s, f) => s + (f.severity === "error" ? 25 : 10), 0);
  return Math.max(0, 100 - total);
}`,
    tests: ts`
const good: TsConfig = { compilerOptions: { strict: true, noUncheckedIndexedAccess: true, target: "ES2022", lib: ["ES2024", "DOM"] }, include: ["src"] };
test('good config', () => { assertEqual(audit(good, "browser"), []); assertEqual(score([]), 100); });
test('bad config', () => {
  const f = audit({ compilerOptions: { noImplicitAny: false, target: "ES5", lib: ["es2020"] } }, "browser");
  assertEqual(f.map((x) => x.message), ["Turn on strict", "Do not disable noImplicitAny", "Consider noUncheckedIndexedAccess", "Target is very old", "Browser code needs the dom lib", "Say which files to include"]);
  assertEqual(score(f), 0);
});
test('node with dom', () => assertEqual(audit(good, "node").map((x) => x.option), ["lib"]));
test('score', () => assertEqual(score([{ option: "a", severity: "warning", message: "" }, { option: "b", severity: "error", message: "" }]), 65));
`,
    stretch: [
      'Read a real tsconfig.json from one of your projects and run it through <code>audit</code>.',
      'Add a check for <code>"verbatimModuleSyntax"</code>.'
    ]
  }
});
