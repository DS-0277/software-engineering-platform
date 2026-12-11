window.LESSONS.push({
  id: 'errors-performance',
  title: 'Reading Errors and Keeping Types Fast',
  summary: 'Read long TypeScript errors from the right end, know the common error codes, make your own types give good errors, and keep a big project fast to check: interfaces over intersections, explicit return types, limited unions, and the compiler\'s own diagnostics.',
  sections: [
    {
      heading: 'Reading a long error',
      html: `
        <p>Errors about big types come as a <b>chain</b>: each indented line explains the line above it, one level deeper. The first line says where things went wrong; the <b>last</b> line says why. Read the first line, then jump to the last, then read the middle only if needed.</p>
        <pre>Type '{ user: { name: string; age: string; }; }' is not assignable to type 'Payload'.
  The types of 'user.age' are incompatible between these types.
    Type 'string' is not assignable to type 'number'.</pre>
        <p>Here the last line is the real problem: <code>user.age</code> is a string. Every error also has a code (<code>TS2322</code>); searching for the code plus a few words usually finds an explanation.</p>
        <table class="tbl">
          <tr><th>Code</th><th>Means</th></tr>
          <tr><td>2322</td><td>A value does not fit the type it is assigned to.</td></tr>
          <tr><td>2345</td><td>An argument does not fit its parameter.</td></tr>
          <tr><td>2339</td><td>Property does not exist on this type (often: narrow first).</td></tr>
          <tr><td>2532 / 18048</td><td>Object is possibly undefined.</td></tr>
          <tr><td>7006</td><td>Parameter implicitly has an any type.</td></tr>
          <tr><td>2589</td><td>Type instantiation is excessively deep.</td></tr>
          <tr><td>2578</td><td>Unused <code>@ts-expect-error</code>.</td></tr>
        </table>`,
      examples: [
        {
          code: ts`interface Payload { user: { name: string; age: number } }
const fromForm = { user: { name: "Ada", age: "36" } };
const p: Payload = fromForm;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Make your own types give good errors',
      html: `
        <p>Clever types can produce errors like <code>Argument of type 'string' is not assignable to parameter of type 'never'</code>, which tells the user nothing. Two tricks help:</p>
        <ul>
          <li>Instead of <code>never</code>, return a <b>message type</b>: a string literal or object that explains the problem. It shows up in the error text.</li>
          <li>Constrain type parameters (<code>&lt;K extends keyof T&gt;</code>) so the error points at the argument the user wrote, with a list of the allowed values.</li>
        </ul>`,
      examples: [
        {
          caption: 'The error now says what is wrong:',
          code: ts`type NonEmpty<S extends string> = S extends "" ? "Error: the name must not be empty" : S;

function tag<S extends string>(name: NonEmpty<S>): string { return "#" + name; }
console.log(tag("news"));
tag("");`,
          expectError: true
        }
      ]
    },
    {
      heading: 'What makes checking slow',
      html: `
        <p>In big projects the checker can take minutes. The usual causes, and what to do:</p>
        <ul>
          <li><b>Huge unions.</b> Comparing a union of 1,000 members against another is up to a million checks. Template literal types multiply: <code>\`\${A}-\${B}\`</code> with 100 and 100 members is 10,000. Keep generated unions small.</li>
          <li><b>Intersections of object types</b> are recomputed each time; an <code>interface ... extends</code> is computed once and cached. Prefer interfaces for object types you combine a lot.</li>
          <li><b>Missing return types</b> on exported functions make the checker infer big types again in every file that uses them. Writing the return type (or <code>isolatedDeclarations</code>) gives it a ready answer.</li>
          <li><b>Deep conditional and recursive types</b> in hot paths, especially in libraries used everywhere.</li>
          <li><b>Checking other people's .d.ts files</b>: <code>skipLibCheck: true</code> skips them.</li>
        </ul>`,
      examples: [
        {
          caption: 'A template literal type multiplies union sizes:',
          code: ts`type Size = "xs" | "sm" | "md" | "lg" | "xl";
type Color = "red" | "blue" | "green" | "gray";
type Shade = 100 | 200 | 300 | 400 | 500;
type ClassName = \`\${Size}-\${Color}-\${Shade}\`;     // 5 * 4 * 5 = 100 members

const all: ClassName[] = [];
for (const s of ["xs", "sm", "md", "lg", "xl"] as const)
  for (const c of ["red", "blue", "green", "gray"] as const)
    for (const n of [100, 200, 300, 400, 500] as const) all.push(\`\${s}-\${c}-\${n}\`);
console.log(all.length, all[0], all[99]);`,
          expect: '100 xs-red-100 xl-gray-500'
        },
        {
          caption: 'interface extends instead of an intersection:',
          code: ts`interface Entity { id: string; createdAt: number }
interface Named { name: string }

// type User = Entity & Named & { email: string };   // recomputed at each use
interface User extends Entity, Named { email: string } // computed once, cached

const u: User = { id: "u1", createdAt: 0, name: "Ada", email: "ada@x.com" };
console.log(Object.keys(u).length);`,
          expect: '4'
        }
      ]
    },
    {
      heading: 'Measuring instead of guessing',
      html: `
        <p>The compiler can tell you where the time goes:</p>
        <pre>npx tsc --noEmit --extendedDiagnostics
  Files:                 1,204
  Types:               214,880
  Instantiations:    3,912,410
  Check time:           18.42s

npx tsc --noEmit --generateTrace trace   # open trace/ in chrome://tracing or Perfetto
npx @typescript/analyze-trace trace      # lists the slowest files and types</pre>
        <p>Watch <b>Instantiations</b> and <b>Check time</b>. A sudden jump after a change points at a new heavy type. In the editor, the "TypeScript: Restart TS server" command and the TS server log help when hovers get slow.</p>`
    },
    {
      heading: 'Escape hatches, ranked',
      html: `
        <p>Sometimes you know better than the checker. From best to worst:</p>
        <ol>
          <li>Narrow with a check (<code>typeof</code>, <code>in</code>, a type guard). Real safety at run time.</li>
          <li><code>satisfies</code>: check without changing the type.</li>
          <li>A cast through a validation function (assertion function, parser).</li>
          <li><code>as SomeType</code>: trust me, in one place, with a comment saying why.</li>
          <li><code>// @ts-expect-error</code> with a reason: at least it complains when the error goes away.</li>
          <li><code>any</code> and <code>// @ts-ignore</code>: switch the checker off. Avoid.</li>
        </ol>`
    }
  ],
  mistakes: [
    'Reading only the first line of a long error. The last line usually says what is really wrong.',
    'Library types that fail with <code>never</code> instead of a readable message.',
    'Generating giant unions with template literal types.',
    'Long intersections where an <code>interface extends</code> would be cached.',
    'Guessing at slow builds instead of running <code>--extendedDiagnostics</code> or <code>--generateTrace</code>.'
  ],
  recap: [
    'Error chains: first line is where, last line is why.',
    'Return a message type instead of never to explain type errors.',
    'Huge unions, intersections and missing return types slow the checker.',
    '<code>--extendedDiagnostics</code> and <code>--generateTrace</code> measure it.',
    'Prefer narrowing and satisfies over as, and as over any.'
  ],
  exercises: [
    {
      id: 'ep-message',
      title: 'An error that explains itself',
      instructions: `<p><code>setPort(port)</code> takes a number literal. Write <code>ValidPort&lt;N&gt;</code> so that zero and negative numbers are rejected with a readable message: for those, <code>ValidPort</code> must be the string type <code>"Error: port must be a positive number"</code>, so the message shows up in the error. Other numbers stay as they are. Tip: a negative literal turned into a template string looks like <code>\`-\${number}\`</code>.</p>`,
      starter: ts`type ValidPort<N extends number> = N;

function setPort<N extends number>(port: ValidPort<N>): string {
  return "listening on " + port;
}`,
      hint: 'type ValidPort<N extends number> = N extends 0 ? Msg : `${N}` extends `-${string}` ? Msg : N;',
      solution: ts`type PortError = "Error: port must be a positive number";
type ValidPort<N extends number> = N extends 0 ? PortError : \`\${N}\` extends \`-\${string}\` ? PortError : N;

function setPort<N extends number>(port: ValidPort<N>): string {
  return "listening on " + port;
}`,
      tests: ts`
test('good port', () => assertEqual(setPort(8080), "listening on 8080"));
// @check: bad ports explain themselves
typeIs<Equal<ValidPort<0>, "Error: port must be a positive number">>();
typeIs<Equal<ValidPort<-1>, "Error: port must be a positive number">>();
typeIs<Equal<ValidPort<443>, 443>>();
// @ts-expect-error
() => { setPort(0); };
// @ts-expect-error
() => { setPort(-80); };
// @end
`
    },
    {
      id: 'ep-interfaces',
      title: 'Intersections to interfaces',
      instructions: `<p>Rewrite the three intersection types as <b>interfaces</b> that extend each other, keeping exactly the same members, so the checker can cache them. <code>Timestamps</code> and <code>Owned</code> stay as they are.</p>`,
      starter: ts`interface Timestamps { createdAt: number; updatedAt: number }
interface Owned { ownerId: string }

type Doc = Timestamps & { id: string; title: string };
type SharedDoc = Doc & Owned & { sharedWith: string[] };
type Template = SharedDoc & { uses: number };`,
      hint: 'interface Doc extends Timestamps { id: string; title: string } ... interface SharedDoc extends Doc, Owned { ... }',
      solution: ts`interface Timestamps { createdAt: number; updatedAt: number }
interface Owned { ownerId: string }

interface Doc extends Timestamps { id: string; title: string }
interface SharedDoc extends Doc, Owned { sharedWith: string[] }
interface Template extends SharedDoc { uses: number }`,
      tests: ts`
const t: Template = { id: "1", title: "Plan", createdAt: 1, updatedAt: 2, ownerId: "u", sharedWith: ["v"], uses: 3 };
test('same members', () => assertEqual(Object.keys(t).length, 7));
test('uses interfaces', () => {
  const s = source.replace(/\s+/g, " ");
  assert(!/type (Doc|SharedDoc|Template) =/.test(s), "turn the type aliases into interfaces");
  assert(/interface SharedDoc extends Doc, Owned/.test(s), "SharedDoc should extend Doc and Owned");
});
// @check: members unchanged
typeIs<Equal<keyof Template, "id" | "title" | "createdAt" | "updatedAt" | "ownerId" | "sharedWith" | "uses">>();
// @end
`
    }
  ],
  quiz: [
    { q: 'In a long error chain, which line usually says what is really wrong?', options: ['The first', 'The last', 'The middle', 'None'], answer: 1, explain: 'Each line goes one level deeper; the last is the root cause.' },
    { q: 'How many members does <code>\`\${A}-\${B}\`</code> have when A has 20 and B has 30?', options: ['50', '600', '20', '30'], answer: 1, explain: 'Template literal types multiply union sizes.' },
    { q: 'Why can <code>interface X extends A, B</code> be faster than <code>A &amp; B &amp; {...}</code>?', options: ['Interfaces are shorter', 'The interface is computed once and cached', 'Intersections are deprecated', 'They are the same'], answer: 1, explain: 'Intersections are re-evaluated where used.' },
    { q: 'Which flag prints check time and instantiation counts?', options: ['--verbose', '--extendedDiagnostics', '--strict', '--watch'], answer: 1, explain: 'Use --generateTrace for a detailed timeline.' }
  ],
  project: {
    id: 'ep-project',
    title: 'Project: An error explainer',
    instructions: `<p>Write <code>explain(message: string): Explanation</code> that turns a TypeScript error text into help for a learner:</p>
      <ul>
        <li>Parse the code from text like <code>"error TS2322: Type 'string' is not ..."</code> (the code may be missing: then <code>code</code> is <code>null</code>).</li>
        <li>Split the message into its chain: lines after the first are indented by two spaces per level. Return <code>where</code> (the first line, trimmed) and <code>why</code> (the last line, trimmed).</li>
        <li><code>hint</code>: from a table <code>Record&lt;number, string&gt;</code> with at least 2322, 2345, 2339 and 7006 (any helpful text), or <code>"Search for the error code online."</code> when unknown, or <code>"Read the last line first."</code> when there is no code.</li>
        <li><code>depth</code>: the deepest indentation level in the chain (0 for a single line).</li>
        <li>Type the result as an interface <code>Explanation</code>.</li>
      </ul>`,
    starter: ts`function explain(message: string) {
  return {};
}`,
    hint: 'const lines = message.split("\\n").filter((l) => l.trim() !== ""); const m = /TS(\\d+)/.exec(lines[0]); depth = Math.max(...lines.map((l) => (l.length - l.trimStart().length) / 2)).',
    solution: ts`interface Explanation {
  code: number | null;
  where: string;
  why: string;
  depth: number;
  hint: string;
}

const HINTS: Record<number, string> = {
  2322: "A value does not fit the type it is assigned to. Compare the two types in the last line.",
  2345: "An argument does not fit the parameter. Check what the function expects.",
  2339: "That property is not on this type. You may need to narrow first.",
  7006: "Give the parameter a type."
};

function explain(message: string): Explanation {
  const lines = message.split("\n").filter((l) => l.trim() !== "");
  const m = /TS(\d+)/.exec(lines[0]);
  const code = m ? Number(m[1]) : null;
  const depth = Math.max(0, ...lines.map((l) => Math.floor((l.length - l.trimStart().length) / 2)));
  const hint = code === null ? "Read the last line first." : HINTS[code] ?? "Search for the error code online.";
  return { code, where: lines[0].trim(), why: lines[lines.length - 1].trim(), depth, hint };
}`,
    tests: ts`
const msg = "error TS2322: Type '{ age: string; }' is not assignable to type 'User'.\n  Types of property 'age' are incompatible.\n    Type 'string' is not assignable to type 'number'.";
const e = explain(msg);
test('chain', () => assertEqual([e.code, e.depth, e.why], [2322, 2, "Type 'string' is not assignable to type 'number'."]));
test('where', () => assert(e.where.startsWith("error TS2322"), "where is the first line"));
test('known hint', () => assert(e.hint.length > 10 && e.hint !== "Search for the error code online."));
test('unknown code', () => assertEqual(explain("error TS9999: Something").hint, "Search for the error code online."));
test('no code', () => assertEqual([explain("Something odd").code, explain("Something odd").hint, explain("Something odd").depth], [null, "Read the last line first.", 0]));
// @check: typed result
typeIs<Equal<ReturnType<typeof explain>["code"], number | null>>();
// @end
`
  }
});
