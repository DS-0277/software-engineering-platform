window.LESSONS.push({
  id: 'build-tools',
  title: 'Building and Publishing TypeScript',
  summary: 'How TypeScript gets from your editor to production: checking versus transpiling, why isolatedModules and erasableSyntaxOnly exist, declaration files for libraries, package.json exports with types, and project references for big repositories.',
  sections: [
    {
      heading: 'Two separate jobs: check and transpile',
      html: `
        <p>The TypeScript compiler does two jobs that modern projects split up:</p>
        <ol>
          <li><b>Type-check</b> the whole program. Only <code>tsc</code> (or <code>tsgo</code>, the TypeScript 7 native compiler) can do this, because it needs every file at once.</li>
          <li><b>Transpile</b> each file to JavaScript by deleting the types. esbuild, SWC, Babel, Vite, Bun, Deno and Node's built-in type stripping all do this, one file at a time, very fast.</li>
        </ol>
        <p>A typical setup: the bundler or runtime transpiles for speed, and <code>tsc --noEmit</code> runs in the editor and in CI to catch type errors. Tools that transpile alone never report type errors.</p>`,
      examples: [
        {
          caption: 'A typical package.json for an app:',
          code: ts`const scripts = {
  dev: "vite",                       // transpiles on the fly, no type check
  build: "tsc --noEmit && vite build", // check first, then bundle
  typecheck: "tsc --noEmit --watch",
  test: "vitest"
};
console.log(Object.keys(scripts).join(", "));`,
          expect: 'dev, build, typecheck, test'
        }
      ]
    },
    {
      heading: 'isolatedModules: rules for one-file-at-a-time tools',
      html: `
        <p>A per-file transpiler cannot look at other files. So some code that <code>tsc</code> could compile is ambiguous to it. For example, <code>export { User } from "./types"</code>: is <code>User</code> a value (keep the export) or a type (delete it)? The transpiler cannot know. The <code>isolatedModules</code> flag makes <code>tsc</code> report exactly these cases, and <code>verbatimModuleSyntax</code> goes further: anything imported or exported only as a type must say so with <code>import type</code> / <code>export type</code>.</p>
        <pre>// with verbatimModuleSyntax
import type { User } from "./types";     // erased completely
import { loadUser } from "./api";         // kept as written
export type { User };                     // a type-only re-export</pre>`
    },
    {
      heading: 'erasableSyntaxOnly: TypeScript that strips cleanly',
      html: `
        <p>Node.js runs <code>.ts</code> files by <b>replacing the types with spaces</b>. That only works for TypeScript syntax that has no runtime meaning. A few older features generate JavaScript and cannot be stripped: <code>enum</code>, <code>namespace</code> with code, constructor <b>parameter properties</b> (<code>constructor(public x: number)</code>) and <code>import x = require()</code>. The <code>erasableSyntaxOnly</code> flag (TypeScript 5.8+) reports them, so your code runs anywhere types are simply erased.</p>
        <p>In the editors here, the first line <code>// @tsconfig: { "erasableSyntaxOnly": true }</code> turns it on. Try it:</p>`,
      examples: [
        {
          code: ts`// @tsconfig: { "erasableSyntaxOnly": true }
enum Status { Active, Banned }
class User {
  constructor(public name: string, public status: Status) {}
}`,
          expectError: true
        },
        {
          caption: 'The erasable version: a const object plus a type, and plain fields.',
          code: ts`// @tsconfig: { "erasableSyntaxOnly": true }
const Status = { Active: "active", Banned: "banned" } as const;
type Status = (typeof Status)[keyof typeof Status];

class User {
  name: string;
  status: Status;
  constructor(name: string, status: Status) {
    this.name = name;
    this.status = status;
  }
}
console.log(new User("Ada", Status.Active));`,
          expect: "User { name: 'Ada', status: 'active' }"
        }
      ]
    },
    {
      heading: 'Publishing a library: declaration files',
      html: `
        <p>A library ships <b>JavaScript</b> plus <b>.d.ts files</b> that describe it, so users get types without your source. Settings for a library's <code>tsconfig.json</code>:</p>
        <pre>{
  "compilerOptions": {
    "declaration": true,          // write .d.ts files next to the .js
    "declarationMap": true,       // "go to definition" jumps to your .ts source
    "isolatedDeclarations": true, // exports need explicit types, so other tools can write .d.ts fast
    "outDir": "dist",
    "module": "nodenext",
    "strict": true
  }
}</pre>
        <p><code>isolatedDeclarations</code> asks you to write the return type of exported functions and the types of exported constants, the same way <code>isolatedModules</code> asks for <code>import type</code>. In return, tools like esbuild and oxc can generate declaration files per file without running the type checker.</p>`
    },
    {
      heading: 'package.json: exports and types',
      html: `
        <p>Modern packages describe their entry points with the <code>exports</code> field. Each entry can point TypeScript to the right declaration file with a <code>types</code> condition, which must come <b>first</b>:</p>
        <pre>{
  "name": "tiny-money",
  "type": "module",
  "exports": {
    ".": {
      "types": "./dist/index.d.ts",
      "import": "./dist/index.js"
    },
    "./format": {
      "types": "./dist/format.d.ts",
      "import": "./dist/format.js"
    }
  },
  "files": ["dist"]
}</pre>
        <p>Users then write <code>import { format } from "tiny-money/format"</code> and get types automatically. Tools such as <b>Are The Types Wrong?</b> (<code>npx @arethetypeswrong/cli</code>) check that the types resolve under every module setting.</p>`
    },
    {
      heading: 'Project references for big repositories',
      html: `
        <p>In a monorepo with many packages, checking everything as one giant program gets slow. <b>Project references</b> split it: each package has its own <code>tsconfig.json</code> with <code>"composite": true</code>, and lists the packages it depends on in <code>references</code>. <code>tsc --build</code> (<code>tsc -b</code>) then builds them in dependency order and skips the ones that did not change, using <code>.tsbuildinfo</code> files.</p>
        <pre>// packages/app/tsconfig.json
{
  "compilerOptions": { "composite": true, "outDir": "dist" },
  "references": [{ "path": "../core" }, { "path": "../ui" }]
}

// build everything that changed, in order
npx tsc -b packages/app</pre>`
    }
  ],
  mistakes: [
    'Shipping code built by a transpiler without ever running <code>tsc --noEmit</code>.',
    'Re-exporting types without <code>export type</code> under isolatedModules or verbatimModuleSyntax.',
    'Using enums or parameter properties in code meant to run with Node type stripping.',
    'Putting the <code>types</code> condition after <code>import</code> in package.json exports.',
    'Publishing a library without declaration files, forcing users to write their own.'
  ],
  recap: [
    'Only tsc type-checks; other tools just strip types, fast.',
    'isolatedModules and verbatimModuleSyntax make code safe for per-file transpilers.',
    'erasableSyntaxOnly rejects syntax that produces JavaScript (enum, namespaces with code, parameter properties).',
    'Libraries ship .d.ts files and map them in package.json exports with a types condition first.',
    'Project references and tsc -b split and speed up big repositories.'
  ],
  exercises: [
    {
      id: 'bt-erasable',
      title: 'Make it strip cleanly',
      instructions: `<p>This file must work with Node type stripping, so <code>erasableSyntaxOnly</code> is on. Rewrite it without the enum and without parameter properties, keeping the same behaviour: <code>Role</code> must still be usable both as a value (<code>Role.Admin</code>) and as a type, with values <code>"admin"</code> and <code>"viewer"</code>.</p>`,
      starter: ts`// @tsconfig: { "erasableSyntaxOnly": true }
enum Role { Admin = "admin", Viewer = "viewer" }

class Member {
  constructor(public name: string, public role: Role) {}
  canEdit(): boolean { return this.role === Role.Admin; }
}`,
      hint: 'const Role = { Admin: "admin", Viewer: "viewer" } as const; type Role = (typeof Role)[keyof typeof Role]; then declare name and role as fields and assign them in the constructor.',
      solution: ts`// @tsconfig: { "erasableSyntaxOnly": true }
const Role = { Admin: "admin", Viewer: "viewer" } as const;
type Role = (typeof Role)[keyof typeof Role];

class Member {
  name: string;
  role: Role;
  constructor(name: string, role: Role) {
    this.name = name;
    this.role = role;
  }
  canEdit(): boolean { return this.role === Role.Admin; }
}`,
      tests: ts`
test('behaviour', () => {
  const a = new Member("Ada", Role.Admin), v = new Member("Bo", "viewer");
  assertEqual([a.canEdit(), v.canEdit(), a.role, a.name], [true, false, "admin", "Ada"]);
});
// @check: Role is a value and a type
typeIs<Equal<Role, "admin" | "viewer">>();
// @end
`
    },
    {
      id: 'bt-exports',
      title: 'Check a package.json exports map',
      instructions: `<p>Write <code>checkExports(pkg)</code> that returns a list of problems in a package's <code>exports</code> map (an object from entry path to an object of conditions). For every entry, report:</p>
        <ul>
          <li><code>"ENTRY: missing types"</code> when there is no <code>types</code> condition,</li>
          <li><code>"ENTRY: types must come first"</code> when <code>types</code> exists but is not the first key,</li>
          <li><code>"ENTRY: types should point to a .d.ts file"</code> when it does not end in <code>.d.ts</code>, <code>.d.mts</code> or <code>.d.cts</code>.</li>
        </ul>
        <p>Type the input with an interface <code>PackageJson</code> where <code>exports</code> is optional.</p>`,
      starter: ts`function checkExports(pkg: any): string[] {
  return [];
}`,
      hint: 'interface PackageJson { name: string; exports?: Record<string, Record<string, string>> }. Object.keys(conditions)[0] tells you the first key. /\\.d\\.[cm]?ts$/ matches the endings.',
      solution: ts`interface PackageJson {
  name: string;
  exports?: Record<string, Record<string, string>>;
}

function checkExports(pkg: PackageJson): string[] {
  const problems: string[] = [];
  for (const [entry, conditions] of Object.entries(pkg.exports ?? {})) {
    const types = conditions.types;
    if (types === undefined) { problems.push(entry + ": missing types"); continue; }
    if (Object.keys(conditions)[0] !== "types") problems.push(entry + ": types must come first");
    if (!/\.d\.[cm]?ts$/.test(types)) problems.push(entry + ": types should point to a .d.ts file");
  }
  return problems;
}`,
      tests: ts`
test('good', () => assertEqual(checkExports({ name: "a", exports: { ".": { types: "./dist/index.d.ts", import: "./dist/index.js" } } }), []));
test('problems', () => assertEqual(checkExports({ name: "b", exports: {
  ".": { import: "./i.js", types: "./i.d.mts" },
  "./x": { import: "./x.js" },
  "./y": { types: "./y.ts", import: "./y.js" }
} }), [".: types must come first", "./x: missing types", "./y: types should point to a .d.ts file"]));
test('no exports', () => assertEqual(checkExports({ name: "c" }), []));
// @check: typed input
typeIs<Equal<Parameters<typeof checkExports>[0]["name"], string>>();
// @end
`
    }
  ],
  quiz: [
    { q: 'Which tool type-checks your whole program?', options: ['esbuild', 'Node type stripping', 'tsc', 'Vite'], answer: 2, explain: 'The others only remove types, one file at a time.' },
    { q: 'Why does <code>erasableSyntaxOnly</code> reject <code>enum</code>?', options: ['Enums are deprecated', 'Enums generate JavaScript, so deleting the types is not enough', 'Enums are slow', 'It does not'], answer: 1, explain: 'Type stripping can only delete, never generate.' },
    { q: 'Where must the <code>types</code> condition go in an exports entry?', options: ['Last', 'First', 'Anywhere', 'In a separate field only'], answer: 1, explain: 'Conditions are matched in order, so types must come before import/require.' },
    { q: 'What does <code>tsc -b</code> use project references for?', options: ['Bundling', 'Building packages in dependency order and skipping unchanged ones', 'Minifying', 'Publishing to npm'], answer: 1, explain: 'Each composite project is built incrementally.' }
  ],
  project: {
    id: 'bt-project',
    title: 'Project: A tsconfig doctor',
    instructions: `<p>Write <code>diagnose(config: TsConfig): string[]</code> that finds common mistakes in a tsconfig, in this order:</p>
      <ol>
        <li><code>"strict is off"</code> when <code>strict</code> is not <code>true</code>.</li>
        <li><code>"isolatedDeclarations needs declaration or composite"</code> when it is on and neither is.</li>
        <li><code>"declaration has no effect with noEmit"</code> when both are on.</li>
        <li><code>"module nodenext needs moduleResolution nodenext"</code> when <code>module</code> is <code>"nodenext"</code> and <code>moduleResolution</code> is set to something else.</li>
        <li><code>"bundler resolution needs module esnext or preserve"</code> when <code>moduleResolution</code> is <code>"bundler"</code> and <code>module</code> is not <code>"esnext"</code> or <code>"preserve"</code>.</li>
        <li><code>"composite projects should set outDir"</code> when <code>composite</code> is on and there is no <code>outDir</code>.</li>
      </ol>
      <p>Write the <code>TsConfig</code> type yourself: <code>compilerOptions</code> with the fields above (all optional), where <code>module</code> and <code>moduleResolution</code> are unions of allowed strings, so a typo like <code>"nodeNext"</code> is a type error.</p>`,
    starter: ts`function diagnose(config: any): string[] {
  return [];
}`,
    hint: 'type ModuleKind = "commonjs" | "es2022" | "esnext" | "node16" | "nodenext" | "preserve"; type Resolution = "node10" | "node16" | "nodenext" | "bundler"; const o = config.compilerOptions ?? {}.',
    solution: ts`type ModuleKind = "commonjs" | "es2022" | "esnext" | "node16" | "nodenext" | "preserve";
type Resolution = "node10" | "node16" | "nodenext" | "bundler";

interface TsConfig {
  compilerOptions?: {
    strict?: boolean;
    noEmit?: boolean;
    declaration?: boolean;
    composite?: boolean;
    isolatedDeclarations?: boolean;
    module?: ModuleKind;
    moduleResolution?: Resolution;
    outDir?: string;
  };
  include?: string[];
  references?: { path: string }[];
}

function diagnose(config: TsConfig): string[] {
  const o = config.compilerOptions ?? {};
  const out: string[] = [];
  if (o.strict !== true) out.push("strict is off");
  if (o.isolatedDeclarations && !o.declaration && !o.composite) out.push("isolatedDeclarations needs declaration or composite");
  if (o.declaration && o.noEmit) out.push("declaration has no effect with noEmit");
  if (o.module === "nodenext" && o.moduleResolution !== undefined && o.moduleResolution !== "nodenext") out.push("module nodenext needs moduleResolution nodenext");
  if (o.moduleResolution === "bundler" && o.module !== "esnext" && o.module !== "preserve") out.push("bundler resolution needs module esnext or preserve");
  if (o.composite && !o.outDir) out.push("composite projects should set outDir");
  return out;
}`,
    tests: ts`
test('healthy', () => assertEqual(diagnose({ compilerOptions: { strict: true, module: "esnext", moduleResolution: "bundler", noEmit: true } }), []));
test('many problems', () => assertEqual(diagnose({ compilerOptions: { isolatedDeclarations: true, module: "nodenext", moduleResolution: "bundler", composite: false } }), [
  "strict is off",
  "isolatedDeclarations needs declaration or composite",
  "module nodenext needs moduleResolution nodenext",
  "bundler resolution needs module esnext or preserve"
]));
test('emit and composite', () => assertEqual(diagnose({ compilerOptions: { strict: true, declaration: true, noEmit: true, composite: true } }), [
  "declaration has no effect with noEmit",
  "composite projects should set outDir"
]));
test('empty', () => assertEqual(diagnose({}), ["strict is off"]));
// @check: typos in option values are type errors
// @ts-expect-error
() => { diagnose({ compilerOptions: { module: "nodeNext" } }); };
// @end
`
  }
});
