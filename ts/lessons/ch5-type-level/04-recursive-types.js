window.LESSONS.push({
  id: 'recursive-types',
  title: 'Recursive Types',
  summary: 'Types that refer to themselves: trees, JSON, linked lists, deep versions of Partial and Readonly, and type-level loops over tuples and strings.',
  sections: [
    {
      heading: 'A type that contains itself',
      html: `
        <p>Many data structures are <b>recursive</b>: a folder contains folders, a comment has replies that are comments, a JSON value can contain JSON values. TypeScript lets a type refer to itself to describe them:</p>
        <pre>type TreeNode = { name: string; children: TreeNode[] };</pre>
        <p>Functions over recursive data are usually recursive too, and the types guide you through every level.</p>`,
      examples: [
        {
          code: ts`type FileNode = { name: string; size?: number; children?: FileNode[] };

function totalSize(node: FileNode): number {
  const own = node.size ?? 0;
  const kids = (node.children ?? []).reduce((sum, child) => sum + totalSize(child), 0);
  return own + kids;
}

const project: FileNode = {
  name: "src",
  children: [
    { name: "app.ts", size: 120 },
    { name: "lib", children: [{ name: "math.ts", size: 40 }, { name: "io.ts", size: 60 }] }
  ]
};
console.log(totalSize(project));`,
          expect: '220'
        }
      ]
    },
    {
      heading: 'JSON as a type',
      html: `
        <p>The classic recursive union: every value that <code>JSON.stringify</code> can handle exactly.</p>
        <pre>type Json = string | number | boolean | null | Json[] | { [key: string]: Json };</pre>
        <p>Functions, <code>undefined</code>, dates and class instances do not fit, which is what you want.</p>`,
      examples: [
        {
          code: ts`type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function depth(value: Json): number {
  if (Array.isArray(value)) return 1 + Math.max(0, ...value.map(depth));
  if (value !== null && typeof value === "object") return 1 + Math.max(0, ...Object.values(value).map(depth));
  return 0;
}

const data: Json = { user: { name: "Ada", tags: ["math", "code"] }, active: true };
console.log(depth(data));
const bad: Json = { when: new Date() };      // error: a Date is not Json`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Generic recursive types',
      html: `
        <p>Recursive types can be generic. A linked list and a tree that hold any value:</p>`,
      examples: [
        {
          code: ts`type List<T> = { value: T; next: List<T> | null };
type Tree<T> = { value: T; left?: Tree<T>; right?: Tree<T> };

function toArray<T>(list: List<T> | null): T[] {
  const out: T[] = [];
  for (let node = list; node; node = node.next) out.push(node.value);
  return out;
}
function inOrder<T>(tree: Tree<T> | undefined): T[] {
  return tree ? [...inOrder(tree.left), tree.value, ...inOrder(tree.right)] : [];
}

const list: List<string> = { value: "a", next: { value: "b", next: null } };
const tree: Tree<number> = { value: 5, left: { value: 2 }, right: { value: 9, left: { value: 7 } } };
console.log(toArray(list), inOrder(tree));`,
          expect: "[ 'a', 'b' ] [ 2, 5, 7, 9 ]"
        }
      ]
    },
    {
      heading: 'Deep versions of utility types',
      html: `
        <p>The built-in <code>Partial</code> and <code>Readonly</code> only touch the top level. A recursive mapped type goes all the way down: if a property is an object, apply the same type to it.</p>`,
      examples: [
        {
          code: ts`type DeepReadonly<T> = T extends (...args: any[]) => any
  ? T
  : T extends object
    ? { readonly [K in keyof T]: DeepReadonly<T[K]> }
    : T;

type DeepPartial<T> = T extends object ? { [K in keyof T]?: DeepPartial<T[K]> } : T;

type Settings = { theme: { color: string; dark: boolean }; tabs: number[] };

const patch: DeepPartial<Settings> = { theme: { dark: true } };
const frozen: DeepReadonly<Settings> = { theme: { color: "red", dark: false }, tabs: [2] };
console.log(patch, frozen.theme.color);
frozen.theme.color = "blue";      // error: read-only, even one level down`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Loops at the type level',
      html: `
        <p>Type-level code has no <code>for</code> loops. Instead, a conditional type calls itself on a smaller piece (the "tail") until nothing is left, exactly like a recursive function. This works on <b>tuples</b> and on <b>strings</b>:</p>`,
      examples: [
        {
          code: ts`type Reverse<T extends any[]> = T extends [infer First, ...infer Rest] ? [...Reverse<Rest>, First] : [];
type Length<S extends string, Acc extends any[] = []> =
  S extends \`\${string}\${infer Rest}\` ? Length<Rest, [...Acc, 1]> : Acc["length"];
type Join<T extends string[], Sep extends string> =
  T extends [infer A extends string] ? A :
  T extends [infer A extends string, ...infer R extends string[]] ? \`\${A}\${Sep}\${Join<R, Sep>}\` : "";

const r: Reverse<[1, 2, 3]> = [3, 2, 1];
const n: Length<"hello"> = 5;
const j: Join<["a", "b", "c"], "-"> = "a-b-c";
console.log(r, n, j);`,
          expect: '[ 3, 2, 1 ] 5 a-b-c'
        }
      ],
      tip: 'Counting is done with a tuple that grows (<code>Acc</code>) because <code>Acc["length"]</code> is a number literal type. This "accumulator" trick appears in many type puzzles.'
    },
    {
      heading: 'Flattening and limits',
      html: `
        <p><code>Flatten</code> removes nested arrays, like <code>Array.prototype.flat(Infinity)</code> but for types. TypeScript has a <b>depth limit</b> (about 1000 levels for tail-recursive conditional types, less for others). If you hit "Type instantiation is excessively deep", simplify the type, or accept a less precise one.</p>`,
      examples: [
        {
          code: ts`type Flatten<T> = T extends readonly (infer I)[] ? Flatten<I> : T;

function flatDeep<T>(items: readonly T[]): Flatten<T>[] {
  return (items as unknown[]).flat(Infinity) as Flatten<T>[];
}

const nums = flatDeep([1, [2, [3, [4]]]]);   // number[]
console.log(nums, nums.reduce((a, b) => a + b, 0));`,
          expect: '[ 1, 2, 3, 4 ] 10'
        }
      ]
    }
  ],
  mistakes: [
    'Writing a recursive type with no base case (it never stops, and TypeScript reports an error).',
    'Making DeepReadonly recurse into functions, which breaks calling them. Stop at functions.',
    'Building very deep or very wide recursive types; they slow your editor. Keep them for places where they pay off.',
    'Forgetting that recursion on strings and tuples goes one element at a time.'
  ],
  recap: [
    'A type can refer to itself: trees, lists, JSON.',
    'Recursive generic types (List<T>, Tree<T>) hold any value type.',
    'DeepPartial / DeepReadonly: a mapped type that calls itself on object properties.',
    'Conditional types call themselves on the tail of a tuple or string: that is a loop.',
    'An accumulator tuple counts; its ["length"] is a number literal.'
  ],
  exercises: [
    {
      id: 'rt-comments',
      title: 'A comment thread',
      instructions: `<p>Write <code>type Comment</code> with <code>id: number</code>, <code>text: string</code> and <code>replies: Comment[]</code>. Then write <code>countAll(comments: Comment[]): number</code>: the total number of comments at every level.</p>`,
      starter: ts`type Comment = { id: number; text: string };

function countAll(comments: Comment[]): number {
  return comments.length;
}`,
      hint: 'return comments.reduce((n, c) => n + 1 + countAll(c.replies), 0);',
      solution: ts`type Comment = { id: number; text: string; replies: Comment[] };

function countAll(comments: Comment[]): number {
  return comments.reduce((n, c) => n + 1 + countAll(c.replies), 0);
}`,
      tests: ts`
// @check: Comment is recursive
typeIs<Equal<Comment["replies"], Comment[]>>();
// @end
const thread: Comment[] = [
  { id: 1, text: "First", replies: [{ id: 2, text: "Re", replies: [{ id: 3, text: "Re re", replies: [] }] }] },
  { id: 4, text: "Second", replies: [] }
];
test('countAll', () => { assertEqual(countAll(thread), 4); assertEqual(countAll([]), 0); });
`
    },
    {
      id: 'rt-deep-required',
      title: 'DeepRequired',
      instructions: `<p>Write <code>type DeepRequired&lt;T&gt;</code>: like <code>Required</code>, but on every level. Arrays should stay arrays (with their items made deep-required) and functions should be left alone.</p>`,
      starter: ts`type DeepRequired<T> = Required<T>;`,
      hint: 'T extends (...a: any[]) => any ? T : T extends (infer I)[] ? DeepRequired<I>[] : T extends object ? { [K in keyof T]-?: DeepRequired<T[K]> } : T',
      solution: ts`type DeepRequired<T> = T extends (...args: any[]) => any
  ? T
  : T extends (infer I)[]
    ? DeepRequired<I>[]
    : T extends object
      ? { [K in keyof T]-?: DeepRequired<T[K]> }
      : T;`,
      tests: ts`
type Opts = { a?: { b?: number; c?: string[] }; list?: { x?: boolean }[]; fn?: () => void };
// @check: nested objects
typeIs<Equal<DeepRequired<Opts>["a"], { b: number; c: string[] }>>();
// @check: arrays of objects
typeIs<Equal<DeepRequired<Opts>["list"], { x: boolean }[]>>();
// @check: functions are kept
typeIs<Equal<DeepRequired<Opts>["fn"], () => void>>();
// @end
`
    },
    {
      id: 'rt-tuple',
      title: 'Tuple tools',
      instructions: `<p>Write two type-level loops:</p>
        <ul>
          <li><code>type Includes&lt;T extends any[], U&gt;</code>: <code>true</code> if U is one of the items (use <code>Equal</code>-like exact matching: <code>[A] extends [B]</code> both ways), else <code>false</code>.</li>
          <li><code>type Repeat&lt;S extends string, N extends number, Acc extends string[] = []&gt;</code>: a tuple of N copies of S.</li>
        </ul>`,
      starter: ts`type Includes<T extends any[], U> = false;
type Repeat<S extends string, N extends number, Acc extends string[] = []> = [];`,
      hint: 'Includes: T extends [infer F, ...infer R] ? ([F] extends [U] ? ([U] extends [F] ? true : Includes<R, U>) : Includes<R, U>) : false. Repeat: Acc["length"] extends N ? Acc : Repeat<S, N, [...Acc, S]>.',
      solution: ts`type Includes<T extends any[], U> = T extends [infer F, ...infer R]
  ? ([F] extends [U] ? ([U] extends [F] ? true : Includes<R, U>) : Includes<R, U>)
  : false;
type Repeat<S extends string, N extends number, Acc extends string[] = []> =
  Acc["length"] extends N ? Acc : Repeat<S, N, [...Acc, S]>;`,
      tests: ts`
// @check: Includes
typeIs<Equal<Includes<[1, 2, 3], 2>, true>>();
typeIs<Equal<Includes<[1, 2, 3], 4>, false>>();
typeIs<Equal<Includes<["a", string], "a">, true>>();
typeIs<Equal<Includes<[string], "a">, false>>();
// @check: Repeat
typeIs<Equal<Repeat<"x", 3>, ["x", "x", "x"]>>();
typeIs<Equal<Repeat<"x", 0>, []>>();
// @end
`
    }
  ],
  quiz: [
    {
      q: 'What does a recursive type need so it does not go on forever?',
      options: ['A default', 'A base case (a branch that does not call itself)', 'An interface', 'Nothing'],
      answer: 1,
      explain: 'Like recursive functions, recursive types need a stopping point.'
    },
    {
      q: 'Why is Readonly&lt;T&gt; not enough to freeze nested objects in types?',
      options: ['It is slow', 'It only changes top-level properties', 'It removes properties', 'It is deprecated'],
      answer: 1,
      explain: 'A recursive DeepReadonly is needed for every level.'
    },
    {
      q: 'How do type-level "loops" work?',
      options: ['With for loops in types', 'A conditional type calls itself on the rest of a tuple or string', 'With mapped types only', 'They do not exist'],
      answer: 1,
      explain: 'Recursion on the tail plays the role of a loop.'
    },
    {
      q: 'Which value does NOT fit <code>Json</code>?',
      options: ['null', '[1, "a"]', '{ a: { b: true } }', 'new Date()'],
      answer: 3,
      explain: 'A Date is an object with methods, not a plain JSON value.'
    }
  ],
  project: {
    id: 'rt-menu',
    title: 'Project: A nested menu',
    instructions: `<p>An app menu has items and sub-menus nested to any depth.</p>
      <ol>
        <li><code>type MenuItem = { label: string; action: string } | { label: string; items: MenuItem[] }</code>.</li>
        <li><code>findAction(menu: MenuItem[], path: string[]): string | undefined</code>: follow the labels in <code>path</code> (e.g. <code>["File", "Export", "PDF"]</code>) and return the action of the final item, or undefined.</li>
        <li><code>allActions(menu: MenuItem[]): string[]</code>: every action, depth first.</li>
        <li><code>render(menu: MenuItem[], indent?: number): string</code>: one line per item, two spaces per level, sub-menus followed by <code>" ▸"</code>. Lines joined with "\\n".</li>
      </ol>`,
    starter: ts`type MenuItem = { label: string; action: string };
`,
    hint: 'Narrow with "items" in item. findAction: const [head, ...rest] = path; const item = menu.find(i => i.label === head); then recurse into item.items when rest.length > 0.',
    solution: ts`type MenuItem = { label: string; action: string } | { label: string; items: MenuItem[] };

function findAction(menu: MenuItem[], path: string[]): string | undefined {
  const [head, ...rest] = path;
  const item = menu.find((i) => i.label === head);
  if (!item) return undefined;
  if (rest.length === 0) return "action" in item ? item.action : undefined;
  return "items" in item ? findAction(item.items, rest) : undefined;
}

function allActions(menu: MenuItem[]): string[] {
  return menu.flatMap((item) => ("items" in item ? allActions(item.items) : [item.action]));
}

function render(menu: MenuItem[], indent = 0): string {
  const pad = "  ".repeat(indent);
  return menu
    .map((item) => ("items" in item ? pad + item.label + " ▸\n" + render(item.items, indent + 1) : pad + item.label))
    .join("\n");
}`,
    tests: ts`
const menu: MenuItem[] = [
  { label: "File", items: [
    { label: "New", action: "file.new" },
    { label: "Export", items: [{ label: "PDF", action: "export.pdf" }, { label: "PNG", action: "export.png" }] }
  ] },
  { label: "Help", action: "help" }
];
// @check: MenuItem is recursive
typeIs<Equal<Extract<MenuItem, { items: unknown }>["items"], MenuItem[]>>();
// @end
test('findAction', () => {
  assertEqual(findAction(menu, ["File", "Export", "PDF"]), "export.pdf");
  assertEqual(findAction(menu, ["Help"]), "help");
  assertEqual(findAction(menu, ["File"]), undefined);
  assertEqual(findAction(menu, ["File", "Nope"]), undefined);
});
test('allActions', () => assertEqual(allActions(menu), ["file.new", "export.pdf", "export.png", "help"]));
test('render', () => assertEqual(render(menu), "File ▸\n  New\n  Export ▸\n    PDF\n    PNG\nHelp"));
`,
    stretch: [
      'Write a type <code>MenuPaths</code> that lists every valid path as a tuple type, for a menu declared with <code>as const</code>.',
      'Add an optional <code>shortcut</code> and show it right-aligned in render.'
    ]
  }
});
