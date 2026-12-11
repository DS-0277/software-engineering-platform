/*
 * The TypeScript course's final exam: questions from every chapter.
 */
window.FINAL_QUIZ = {
  title: 'TypeScript Final Exam',
  summary: '45 questions from all 11 chapters, from basic types to type-level programming, real-world type design, the compiler and the capstones. Score 70% or more to pass.',
  questions: [
    // Chapter 1: Basics
    {
      q: 'What happens to type annotations when TypeScript is compiled?',
      options: ['They become run-time checks', 'They are erased: only JavaScript runs', 'They become comments', 'They are kept for the browser'],
      answer: 1,
      explain: 'Types exist only at compile time. The emitted JavaScript has none.'
    },
    {
      q: 'What type does <code>const level = "high"</code> get?',
      options: ['<code>string</code>', '<code>"high"</code>', '<code>any</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'A const keeps the literal type, because it can never change. A let would widen to string.'
    },
    {
      q: 'Which type must be narrowed before you can use it?',
      options: ['<code>any</code>', '<code>unknown</code>', '<code>never</code>', '<code>void</code>'],
      answer: 1,
      explain: 'unknown accepts anything but allows nothing until you check what it is.'
    },
    {
      q: 'What is the type of <code>[1, 2, 3].find(n =&gt; n &gt; 5)</code>?',
      options: ['<code>number</code>', '<code>number | undefined</code>', '<code>boolean</code>', '<code>number[]</code>'],
      answer: 1,
      explain: 'find may find nothing, so undefined is part of the type.'
    },
    {
      q: 'Inside <code>if (typeof x === "string") { ... }</code> where <code>x: string | number</code>, what is x?',
      options: ['<code>string | number</code>', '<code>string</code>', '<code>number</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'typeof checks narrow a union inside the branch.'
    },
    // Chapter 2: Building types
    {
      q: 'Why can a variable holding an object with extra properties be passed where <code>{ name: string }</code> is expected?',
      options: ['TypeScript ignores objects', 'Structural typing: it has the required shape', 'Extra properties are deleted', 'It cannot'],
      answer: 1,
      explain: 'Compatibility is about shape. Only fresh object literals get an excess property check.'
    },
    {
      q: 'In a discriminated union, what lets TypeScript tell the members apart?',
      options: ['Their class names', 'A shared literal property such as <code>kind</code>', 'Their order in the union', 'instanceof'],
      answer: 1,
      explain: 'A common literal tag like kind: "circle" | "square" narrows the union in a switch.'
    },
    {
      q: 'In the <code>default</code> branch of an exhaustive switch, <code>const n: never = shape</code> is used to...',
      options: ['Delete the shape', 'Get a compile error if a new member is not handled', 'Throw at run time', 'Make the switch faster'],
      answer: 1,
      explain: 'If any member is left, shape is not never, so the assignment fails to compile.'
    },
    {
      q: 'What is <code>readonly string[]</code> missing compared with <code>string[]</code>?',
      options: ['Indexing', 'Methods that change it, such as push', 'length', 'map and filter'],
      answer: 1,
      explain: 'A readonly array has no push, pop, splice or sort, and its items cannot be assigned.'
    },
    // Chapter 3: Classes
    {
      q: 'What does <code>constructor(private name: string) {}</code> do?',
      options: ['Nothing, it is a comment', 'Declares and assigns a private property name', 'Makes name a static', 'Makes the class abstract'],
      answer: 1,
      explain: 'A parameter property declares the field and assigns it in one step.'
    },
    {
      q: 'How does TypeScript <code>private</code> differ from JavaScript <code>#private</code>?',
      options: ['They are the same', 'TS private is only checked at compile time; #private is enforced at run time', '#private is only a type', 'TS private is faster'],
      answer: 1,
      explain: 'TS private is erased; #fields are truly hidden by the JavaScript engine.'
    },
    {
      q: 'What can you NOT do with an <code>abstract</code> class?',
      options: ['Extend it', 'Give it normal methods', 'Create an instance of it with new', 'Give it a constructor'],
      answer: 2,
      explain: 'Abstract classes are only for extending; subclasses must implement the abstract members.'
    },
    // Chapter 4: Generics
    {
      q: 'For <code>function first&lt;T&gt;(items: T[]): T | undefined</code>, what is T in <code>first([1, 2])</code>?',
      options: ['<code>any</code>', '<code>number</code>', '<code>1 | 2</code>', '<code>unknown</code>'],
      answer: 1,
      explain: 'T is inferred from the argument, an array of numbers.'
    },
    {
      q: 'What is <code>keyof { id: number; name: string }</code>?',
      options: ['<code>string</code>', '<code>"id" | "name"</code>', '<code>number | string</code>', '<code>["id", "name"]</code>'],
      answer: 1,
      explain: 'keyof gives the union of property names.'
    },
    {
      q: 'Why write <code>&lt;T extends { length: number }&gt;</code>?',
      options: ['To make T a number', 'So the function can safely read .length on T', 'To allow any type', 'To make T optional'],
      answer: 1,
      explain: 'A constraint promises T has at least that shape.'
    },
    {
      q: 'Which type is the same as <code>{ name: string }</code> made from <code>User = { id: number; name: string }</code>?',
      options: ['<code>Partial&lt;User&gt;</code>', '<code>Omit&lt;User, "id"&gt;</code>', '<code>Required&lt;User&gt;</code>', '<code>Record&lt;"name", User&gt;</code>'],
      answer: 1,
      explain: 'Omit removes the listed keys. Pick&lt;User, "name"&gt; would also work.'
    },
    {
      q: 'What does <code>T[K]</code> mean when <code>K extends keyof T</code>?',
      options: ['An array of T', 'The type of property K of T', 'T or K', 'A tuple'],
      answer: 1,
      explain: 'An indexed access type looks up the type of that property.'
    },
    // Chapter 5: Type-level programming
    {
      q: 'What is <code>T extends string ? "yes" : "no"</code> when T is <code>string | number</code>?',
      options: ['<code>"yes"</code>', '<code>"no"</code>', '<code>"yes" | "no"</code>', '<code>never</code>'],
      answer: 2,
      explain: 'Conditional types distribute over a bare union: string gives "yes", number gives "no".'
    },
    {
      q: 'What does <code>infer</code> do in <code>T extends Promise&lt;infer V&gt; ? V : T</code>?',
      options: ['Runs the promise', 'Captures the inner type as V', 'Makes V optional', 'Declares a variable'],
      answer: 1,
      explain: 'infer names a piece of the matched type so the true branch can use it.'
    },
    {
      q: 'What does <code>{ [K in keyof T]?: T[K] }</code> build?',
      options: ['<code>Required&lt;T&gt;</code>', '<code>Partial&lt;T&gt;</code>', '<code>Readonly&lt;T&gt;</code>', '<code>keyof T</code>'],
      answer: 1,
      explain: 'A mapped type walks every key; the ? makes each one optional.'
    },
    {
      q: 'What is <code>`on${Capitalize&lt;"click" | "focus"&gt;}`</code>?',
      options: ['<code>string</code>', '<code>"onClick" | "onFocus"</code>', '<code>"onclick" | "onfocus"</code>', '<code>"onClickFocus"</code>'],
      answer: 1,
      explain: 'Template literal types run over every member of a union.'
    },
    {
      q: 'Why use <code>const config = {...} satisfies Config</code> rather than <code>const config: Config = {...}</code>?',
      options: ['It is shorter', 'It checks against Config but keeps the precise inferred type', 'It skips type checking', 'It works at run time'],
      answer: 1,
      explain: 'satisfies validates without widening, so literal values and exact keys are kept.'
    },
    // Chapter 6: Async, errors, modules
    {
      q: 'What is the return type of <code>async function load() { return 42; }</code>?',
      options: ['<code>number</code>', '<code>Promise&lt;number&gt;</code>', '<code>Promise&lt;void&gt;</code>', '<code>any</code>'],
      answer: 1,
      explain: 'An async function always returns a promise of its return value.'
    },
    {
      q: 'In <code>catch (err)</code> with strict settings, what type is <code>err</code>?',
      options: ['<code>Error</code>', '<code>unknown</code>', '<code>any</code>', '<code>string</code>'],
      answer: 1,
      explain: 'Anything can be thrown, so you must narrow it, for example with instanceof Error.'
    },
    {
      q: 'What does <code>import type { User } from "./user"</code> guarantee?',
      options: ['The module is loaded twice', 'The import is erased: no code is loaded at run time', 'User becomes a value', 'Nothing'],
      answer: 1,
      explain: 'Type-only imports disappear from the emitted JavaScript.'
    },
    {
      q: 'Why do API responses need run-time validation (for example a schema) even in TypeScript?',
      options: ['They do not', 'Types are erased, so nothing checks data that arrives from outside', 'fetch is untyped in TypeScript', 'For speed'],
      answer: 1,
      explain: 'A cast like <code>as User</code> only tells the compiler what to believe. Validate at the boundary.'
    },
    // Chapter 7: In practice
    {
      q: 'Which tsconfig flag makes <code>arr[0]</code> have type <code>T | undefined</code>?',
      options: ['<code>strict</code>', '<code>noUncheckedIndexedAccess</code>', '<code>noImplicitAny</code>', '<code>isolatedModules</code>'],
      answer: 1,
      explain: 'It is not part of strict, but catches reading past the end of arrays and records.'
    },
    {
      q: 'What is the type of <code>document.querySelector("input")</code>?',
      options: ['<code>Element</code>', '<code>HTMLInputElement | null</code>', '<code>HTMLInputElement</code>', '<code>any</code>'],
      answer: 1,
      explain: 'A tag name selector maps to its element type, and it may find nothing.'
    },
    {
      q: 'What is a <code>.d.ts</code> file for?',
      options: ['Running tests', 'Describing the types of JavaScript code, with no implementation', 'Storing data', 'Compiling faster'],
      answer: 1,
      explain: 'Declaration files hold only types, for JavaScript libraries or published packages.'
    },
    {
      q: 'What does a branded type like <code>string &amp; { __brand: "UserId" }</code> prevent?',
      options: ['Using strings at all', 'Mixing up two kinds of string, such as a UserId and an OrderId', 'Run-time errors', 'Long strings'],
      answer: 1,
      explain: 'Brands make structurally equal types incompatible, at no run-time cost.'
    },
    {
      q: 'What is a good first step when moving a JavaScript project to TypeScript?',
      options: ['Rewrite everything at once', 'Turn on allowJs and checkJs, then convert files one at a time', 'Turn off all checks forever', 'Add any everywhere'],
      answer: 1,
      explain: 'Gradual migration keeps the project working while types are added step by step.'
    },
    // Chapter 10: Capstones
    {
      q: 'In the store capstone, why does the reducer return a new state object instead of changing the old one?',
      options: ['To use more memory', 'So undo history and change detection work: old states stay intact', 'TypeScript requires it', 'It is faster'],
      answer: 1,
      explain: 'Immutable updates keep earlier states for undo and let subscribers compare references.'
    },
    {
      q: 'In the router capstone, what type does <code>Params&lt;"/users/:id/posts/:postId"&gt;</code> produce?',
      options: ['<code>string[]</code>', '<code>{ id: string; postId: string }</code>', '<code>Record&lt;string, string&gt;</code>', '<code>never</code>'],
      answer: 1,
      explain: 'A recursive template literal type pulls every :name out of the path.'
    },
    // New lessons in chapters 1-7
    {
      q: 'Why is <code>const raw = { x: 1, y: 2 }; const p: { x: number } = raw;</code> allowed, while <code>const p: { x: number } = { x: 1, y: 2 }</code> is not?',
      options: ['It is a bug', 'Only fresh object literals get the excess property check', 'Variables are any', 'y is optional'],
      answer: 1,
      explain: 'Structural typing allows extra properties; the excess property check only targets fresh literals, where an extra key is probably a typo.'
    },
    {
      q: 'What does a function type returning <code>void</code> mean for a callback?',
      options: ['It must return undefined', 'Its result will be ignored, so it may return anything', 'It must not return', 'It returns never'],
      answer: 1,
      explain: 'That is why <code>arr.forEach((x) =&gt; list.push(x))</code> is fine.'
    },
    {
      q: 'A type that both reads and writes T (like a mutable box) is...',
      options: ['Covariant', 'Contravariant', 'Invariant', 'Bivariant'],
      answer: 2,
      explain: 'Neither direction is safe, so Box&lt;Dog&gt; and Box&lt;Animal&gt; are not assignable to each other.'
    },
    {
      q: 'What does <code>NoInfer&lt;T&gt;</code> on a parameter do?',
      options: ['Makes it any', 'The argument is checked against T but does not help infer T', 'Makes it optional', 'Stops checking'],
      answer: 1,
      explain: 'Useful for fallbacks and initial values that should not widen T.'
    },
    {
      q: 'What is <code>[...[1, 2], ...[string]]</code> as a type?',
      options: ['(1 | 2 | string)[]', '[1, 2, string]', '[[1, 2], [string]]', 'never'],
      answer: 1,
      explain: 'Variadic tuple spreads keep each element type in place.'
    },
    {
      q: 'Which pair of declarations with the same name merges?',
      options: ['Two type aliases', 'Two interfaces', 'Two consts', 'A const and a let'],
      answer: 1,
      explain: 'Interfaces merge; repeating a type alias is an error.'
    },
    {
      q: 'Why does <code>erasableSyntaxOnly</code> reject <code>enum</code>?',
      options: ['Enums are deprecated', 'Enums generate JavaScript, so stripping types is not enough', 'Enums are slow', 'Enums are not typed'],
      answer: 1,
      explain: 'Node type stripping can only delete type syntax, never generate code.'
    },
    // Chapter 8: Real-world type design
    {
      q: 'Why replace <code>isLoading</code> and <code>hasError</code> flags with a discriminated union?',
      options: ['Unions are faster', 'Flags allow combinations that make no sense', 'Booleans cannot be optional', 'For JSON'],
      answer: 1,
      explain: 'A union lists only the valid states, each with exactly its own data.'
    },
    {
      q: 'In a typed DI container, what makes <code>resolve(TOKEN)</code> return the right type?',
      options: ['A cast at each call', 'The token carries its type as a phantom type parameter', 'A string name', 'Decorators'],
      answer: 1,
      explain: 'Token&lt;T&gt; stores T only in the type, so resolve&lt;T&gt;(token: Token&lt;T&gt;): T works from any module.'
    },
    // Chapter 9: Inside the compiler
    {
      q: 'Which compiler stage needs the whole program and is skipped by tools like esbuild?',
      options: ['Scanner', 'Parser', 'Checker', 'Emitter'],
      answer: 2,
      explain: 'Transpile-only tools parse and emit file by file but never check types.'
    },
    {
      q: 'How many members does <code>`${A}-${B}`</code> have when A has 10 members and B has 20?',
      options: ['30', '200', '10', '20'],
      answer: 1,
      explain: 'Template literal types multiply union sizes, which can make checking slow.'
    },
    // Chapter 10: new capstones
    {
      q: 'In the workflow capstone, in which order do saga compensations run after a failure?',
      options: ['Original order', 'Reverse order, newest finished step first', 'All at once', 'Only the failed step'],
      answer: 1,
      explain: 'Undo the most recent change first so the system returns to a consistent state.'
    }
  ]
};
