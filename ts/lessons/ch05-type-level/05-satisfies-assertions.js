window.LESSONS.push({
  id: 'satisfies-assertions',
  title: 'as const, satisfies and Assertions',
  summary: 'The tools that sit between values and types: const assertions, the satisfies operator, type assertions with as (and when they are dangerous), non-null assertions, and assertion functions.',
  sections: [
    {
      heading: 'Annotation, assertion, satisfies',
      html: `
        <p>There are three ways to connect a value with a type, and they do very different things:</p>
        <table class="ty-table">
          <tr><th>Syntax</th><th>What it does</th><th>Safe?</th></tr>
          <tr><td><code>const x: T = value</code></td><td>Checks the value against T; <b>the variable becomes T</b></td><td>Yes</td></tr>
          <tr><td><code>const x = value satisfies T</code></td><td>Checks the value against T; <b>the variable keeps the value's own, more precise type</b></td><td>Yes</td></tr>
          <tr><td><code>const x = value as T</code></td><td><b>Tells</b> TypeScript to treat it as T; checks very little</td><td>Only if you are right</td></tr>
        </table>`
    },
    {
      heading: 'as const, again',
      html: `
        <p><code>as const</code> (Chapter 2) asks for the <b>narrowest</b> type: literal types instead of string or number, <code>readonly</code> properties and readonly tuples instead of arrays. It is not unsafe: it only makes the type more exact.</p>`,
      examples: [
        {
          code: ts`const a = { mode: "dark", sizes: [1, 2] };
const b = { mode: "dark", sizes: [1, 2] } as const;

type A = typeof a;    // { mode: string; sizes: number[] }
type B = typeof b;    // { readonly mode: "dark"; readonly sizes: readonly [1, 2] }

const m: B["mode"] = "dark";
console.log(m, b.sizes.length);
b.sizes.push(3);      // error: readonly tuple`,
          expectError: true
        }
      ]
    },
    {
      heading: 'satisfies: check without widening',
      html: `
        <p>Annotating a config object with a type makes TypeScript <b>forget</b> the details. Here, <code>colors.red</code> becomes <code>string | number[]</code>, so you cannot call string methods on it without narrowing:</p>
        <pre>const colors: Record&lt;string, string | number[]&gt; = { red: "#f00", green: [0, 255, 0] };
colors.red.toUpperCase();   // error: might be number[]</pre>
        <p><code>satisfies</code> checks the value against the type (typos and wrong values are still caught) but keeps the precise type the value really has:</p>`,
      examples: [
        {
          code: ts`type Color = string | [number, number, number];

const palette = {
  red: "#f00",
  green: [0, 255, 0],
  blue: "#00f"
} satisfies Record<string, Color>;

console.log(palette.red.toUpperCase());         // known to be a string
console.log(palette.green.map((n) => n / 255)); // known to be a tuple`,
          expect: '#F00\n[ 0, 1, 0 ]'
        },
        {
          code: ts`type Route = { path: string; auth: boolean };

const routes = {
  home: { path: "/", auth: false },
  admin: { path: "/admin", auth: "yes" }      // error: auth must be boolean
} satisfies Record<string, Route>;`,
          expectError: true
        }
      ],
      tip: 'Combine them: <code>{ ... } as const satisfies Config</code> gives you literal types and a check.'
    },
    {
      heading: 'Type assertions with as',
      html: `
        <p><code>value as T</code> is an <b>assertion</b>: you tell the checker "trust me, this is a T". Nothing happens at run time. TypeScript only refuses when the two types are completely unrelated.</p>
        <p>Legitimate uses: values from outside that TypeScript cannot know (<code>JSON.parse</code>, DOM queries), and the few places where you know more than the checker (see the conditional return type in lesson 1). Everywhere else, prefer narrowing, because a wrong <code>as</code> hides real bugs:</p>`,
      examples: [
        {
          code: ts`type User = { name: string; age: number };

const fromServer = JSON.parse('{"name":"Ada"}') as User;   // a lie: no age
console.log(fromServer.age.toFixed(0));                     // crashes at run time`,
          expect: '',
          noRun: true
        },
        {
          code: ts`const n = 42;
const s = n as string;     // error: number and string do not overlap
const forced = n as unknown as string;   // compiles: the "double assertion" escape hatch`,
          expectError: true
        }
      ]
    },
    {
      heading: 'The non-null assertion !',
      html: `
        <p>A <code>!</code> after an expression removes <code>null</code> and <code>undefined</code> from its type: <code>map.get(key)!</code>. It is an assertion too: if you are wrong, the program crashes later with "Cannot read properties of undefined". Use it only right after code that guarantees the value exists, and prefer <code>??</code> or a check when you can.</p>`,
      examples: [
        {
          code: ts`const scores = new Map<string, number>([["ada", 9]]);

if (scores.has("ada")) {
  const s = scores.get("ada")!;     // has() guarantees it, but TS cannot see that
  console.log(s + 1);
}

const safer = scores.get("bob") ?? 0;   // no assertion needed
console.log(safer);`,
          expect: '10\n0'
        }
      ]
    },
    {
      heading: 'Assertion functions',
      html: `
        <p>A function whose return type is <code>asserts value is T</code> (or <code>asserts condition</code>) narrows the type <b>after</b> the call, because if it returns at all, the check passed. This is the safe, checked way to tell TypeScript something: the check really runs.</p>`,
      examples: [
        {
          code: ts`function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}
function assertIsString(value: unknown): asserts value is string {
  if (typeof value !== "string") throw new Error("Expected a string, got " + typeof value);
}

function shout(input: unknown): string {
  assertIsString(input);
  return input.toUpperCase();        // input is a string from here on
}

const el: { width?: number } = { width: 10 };
assert(el.width !== undefined, "no width");
console.log(shout("hi"), el.width * 2);
try { shout(5); } catch (e) { console.log((e as Error).message); }`,
          expect: 'HI 20\nExpected a string, got number'
        }
      ],
      tip: 'Assertion functions must be declared with an explicit type, like <code>function</code> declarations or <code>const check: (v: unknown) =&gt; asserts v is string = ...</code>.'
    }
  ],
  mistakes: [
    'Using <code>as</code> to silence an error instead of fixing the type. The bug is still there, now hidden.',
    'Annotating a config object and losing its precise types; use <code>satisfies</code>.',
    'Sprinkling <code>!</code> everywhere instead of handling the missing case.',
    'Believing <code>as</code> converts values. It never changes anything at run time.'
  ],
  recap: [
    '<code>: T</code> checks and widens to T; <code>satisfies T</code> checks and keeps the precise type; <code>as T</code> asserts without checking.',
    '<code>as const</code> gives literal, readonly types.',
    '<code>!</code> removes null/undefined: an unchecked promise.',
    '<code>asserts x is T</code> functions narrow after a real run-time check.',
    'Prefer narrowing and satisfies; keep <code>as</code> rare and documented.'
  ],
  exercises: [
    {
      id: 'sa-config',
      title: 'Keep the details',
      instructions: `<p>The annotation on <code>theme</code> makes <code>theme.spacing</code> a union, so <code>double</code> does not compile. Replace the annotation with <code>satisfies</code> so the code compiles and every value is still checked.</p>`,
      starter: ts`type Theme = Record<string, string | number[]>;

const theme: Theme = {
  primary: "#3178c6",
  spacing: [4, 8, 16]
};

function double(): number[] {
  return theme.spacing.map((n) => n * 2);
}`,
      hint: 'const theme = { ... } satisfies Theme;',
      solution: ts`type Theme = Record<string, string | number[]>;

const theme = {
  primary: "#3178c6",
  spacing: [4, 8, 16]
} satisfies Theme;

function double(): number[] {
  return theme.spacing.map((n) => n * 2);
}`,
      tests: ts`
// @check: theme keeps precise types
typeIs<Equal<typeof theme.spacing, number[]>>();
typeIs<Equal<typeof theme.primary, string>>();
// @end
test('uses satisfies', () => assert(/satisfies\s+Theme/.test(source), 'Use satisfies Theme.'));
test('double', () => assertEqual(double(), [8, 16, 32]));
`
    },
    {
      id: 'sa-assert',
      title: 'Write an assertion function',
      instructions: `<p>Write <code>assertIsNumberArray(value: unknown): asserts value is number[]</code> that throws <code>new Error("Not a number array")</code> unless value is an array whose items are all numbers. Then <code>sum</code> (already written) compiles.</p>`,
      starter: ts`function assertIsNumberArray(value: unknown) {
}

function sum(input: unknown): number {
  assertIsNumberArray(input);
  return input.reduce((a, b) => a + b, 0);
}`,
      hint: 'if (!Array.isArray(value) || !value.every((x) => typeof x === "number")) throw new Error("Not a number array");',
      solution: ts`function assertIsNumberArray(value: unknown): asserts value is number[] {
  if (!Array.isArray(value) || !value.every((x) => typeof x === "number")) {
    throw new Error("Not a number array");
  }
}

function sum(input: unknown): number {
  assertIsNumberArray(input);
  return input.reduce((a, b) => a + b, 0);
}`,
      tests: ts`
test('sum works', () => assertEqual(sum([1, 2, 3]), 6));
test('throws on bad input', () => { assertThrows(() => sum([1, "2"])); assertThrows(() => sum("12")); });
`
    },
    {
      id: 'sa-no-as',
      title: 'Remove the lies',
      instructions: `<p><code>parsePoint</code> uses <code>as</code>, so bad input crashes later. Rewrite it <b>without</b> <code>as</code>: check the parsed value and return <code>null</code> when it is not an object with numeric <code>x</code> and <code>y</code>.</p>`,
      starter: ts`type Point = { x: number; y: number };

function parsePoint(json: string): Point | null {
  return JSON.parse(json) as Point;
}`,
      hint: 'const v: unknown = JSON.parse(json); if (typeof v === "object" && v !== null && "x" in v && "y" in v && typeof v.x === "number" && typeof v.y === "number") return { x: v.x, y: v.y }; return null;',
      solution: ts`type Point = { x: number; y: number };

function parsePoint(json: string): Point | null {
  const v: unknown = JSON.parse(json);
  if (typeof v === "object" && v !== null && "x" in v && "y" in v && typeof v.x === "number" && typeof v.y === "number") {
    return { x: v.x, y: v.y };
  }
  return null;
}`,
      tests: ts`
test('no as', () => assert(!/\bas\s+[A-Z{]/.test(source), 'Do not use a type assertion.'));
test('valid', () => assertEqual(parsePoint('{"x":1,"y":2}'), { x: 1, y: 2 }));
test('invalid', () => { assertEqual(parsePoint('{"x":1}'), null); assertEqual(parsePoint('[1,2]'), null); assertEqual(parsePoint('{"x":"1","y":2}'), null); });
`
    }
  ],
  quiz: [
    {
      q: 'What is the difference between <code>const x: T = v</code> and <code>const x = v satisfies T</code>?',
      options: ['None', 'Both check v; satisfies keeps v\'s more precise type for x', 'satisfies skips the check', 'The annotation keeps the precise type'],
      answer: 1,
      explain: 'satisfies checks but does not widen.'
    },
    {
      q: 'What does <code>as</code> do at run time?',
      options: ['Converts the value', 'Throws if the type is wrong', 'Nothing at all', 'Validates JSON'],
      answer: 2,
      explain: 'Assertions are erased; they only affect the checker.'
    },
    {
      q: 'When is <code>map.get(k)!</code> reasonable?',
      options: ['Always', 'Right after code that guarantees the key exists', 'Never', 'When the map is empty'],
      answer: 1,
      explain: 'The ! is an unchecked promise; keep it next to the proof.'
    },
    {
      q: 'What does <code>asserts value is string</code> mean for code after the call?',
      options: ['Nothing', 'value is narrowed to string, because the function returns only if the check passed', 'value becomes any', 'The function returns a boolean'],
      answer: 1,
      explain: 'Assertion functions narrow by throwing on failure.'
    },
    {
      q: 'What does <code>as const</code> do to <code>[1, 2]</code>?',
      options: ['number[]', 'readonly [1, 2]', 'any[]', '[number, number]'],
      answer: 1,
      explain: 'A readonly tuple of literal types.'
    }
  ],
  project: {
    id: 'sa-routes',
    title: 'Project: A checked route table',
    instructions: `<p>Build a route table that is checked against a type but keeps exact literal types, then derive types from it.</p>
      <ol>
        <li><code>type RouteDef = { path: \`/\${string}\`; auth: boolean; title: string }</code>.</li>
        <li><code>const ROUTES = { ... } as const satisfies Record&lt;string, RouteDef&gt;</code> with <code>home</code> ("/", no auth, "Home"), <code>profile</code> ("/me", auth, "Profile") and <code>admin</code> ("/admin", auth, "Admin").</li>
        <li><code>type RouteName = keyof typeof ROUTES</code>; <code>type PrivateRoute</code>: the names whose <code>auth</code> is <code>true</code> (derived with a mapped type).</li>
        <li><code>assertRouteName(name: string): asserts name is RouteName</code>, throwing <code>new Error("Unknown route: " + name)</code>.</li>
        <li><code>canVisit(name: string, loggedIn: boolean): boolean</code>: uses the assertion, then checks auth.</li>
      </ol>`,
    starter: ts`type RouteDef = { path: \`/\${string}\`; auth: boolean; title: string };
`,
    hint: 'PrivateRoute = { [K in RouteName]: (typeof ROUTES)[K]["auth"] extends true ? K : never }[RouteName]. The assertion: if (!(name in ROUTES)) throw ...',
    solution: ts`type RouteDef = { path: \`/\${string}\`; auth: boolean; title: string };

const ROUTES = {
  home: { path: "/", auth: false, title: "Home" },
  profile: { path: "/me", auth: true, title: "Profile" },
  admin: { path: "/admin", auth: true, title: "Admin" }
} as const satisfies Record<string, RouteDef>;

type RouteName = keyof typeof ROUTES;
type PrivateRoute = { [K in RouteName]: (typeof ROUTES)[K]["auth"] extends true ? K : never }[RouteName];

function assertRouteName(name: string): asserts name is RouteName {
  if (!(name in ROUTES)) throw new Error("Unknown route: " + name);
}

function canVisit(name: string, loggedIn: boolean): boolean {
  assertRouteName(name);
  return loggedIn || !ROUTES[name].auth;
}`,
    tests: ts`
// @check: exact literal types are kept
typeIs<Equal<(typeof ROUTES)["profile"]["path"], "/me">>();
// @check: derived names
typeIs<Equal<RouteName, "home" | "profile" | "admin">>();
typeIs<Equal<PrivateRoute, "profile" | "admin">>();
// @end
test('uses satisfies', () => assert(/satisfies\s+Record/.test(source), 'Check ROUTES with satisfies.'));
test('canVisit', () => {
  assertEqual(canVisit("home", false), true);
  assertEqual(canVisit("admin", false), false);
  assertEqual(canVisit("admin", true), true);
});
test('unknown route', () => assertThrows(() => canVisit("nope", true)));
`,
    stretch: [
      'Make a path with no leading slash (like <code>"me"</code>) and read the error.',
      'Derive <code>type Title = (typeof ROUTES)[RouteName]["title"]</code> and use it for a page header.'
    ]
  }
});
