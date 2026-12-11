window.LESSONS.push({
  id: 'how-tsc-works',
  title: 'How the TypeScript Compiler Works',
  summary: 'Follow your code through the compiler: the scanner, the parser and its syntax tree, the binder and symbols, the lazy checker with control-flow analysis, and the emitter. Then build a tiny type checker of your own.',
  sections: [
    {
      heading: 'The pipeline',
      html: `
        <p>Every time you save a file, <code>tsc</code> (or the editor's language service) runs your code through five stages:</p>
        <ol>
          <li><b>Scanner</b>: turns the text into <b>tokens</b>: <code>let</code>, <code>total</code>, <code>:</code>, <code>number</code>, <code>=</code>, <code>5</code>, <code>;</code>.</li>
          <li><b>Parser</b>: turns tokens into a <b>syntax tree</b> (AST): a <code>VariableStatement</code> containing a <code>VariableDeclaration</code> with a name, a type annotation and an initializer.</li>
          <li><b>Binder</b>: walks the tree and creates a <b>symbol</b> for every declared name, records which scope it lives in, merges declarations (Chapter 5), and builds the <b>control-flow graph</b> used for narrowing.</li>
          <li><b>Checker</b>: works out the type of every expression and checks each assignment, call and return. It is by far the biggest and slowest part (over 50,000 lines).</li>
          <li><b>Emitter</b>: prints JavaScript (types removed, newer syntax lowered for old targets) and, for libraries, <code>.d.ts</code> files.</li>
        </ol>
        <p>Only the checker needs the whole program. That is why tools like esbuild can skip it and run so fast (Chapter 7).</p>`
    },
    {
      heading: 'Tokens and the syntax tree',
      html: `
        <p>The scanner does not know about meaning, only shapes of text. The parser then builds a tree of <b>nodes</b>, each with a <b>kind</b> (<code>SyntaxKind.Identifier</code>, <code>SyntaxKind.CallExpression</code>...) and children. Tools that read or change code (ESLint, Prettier, codemods, the TypeScript Playground's AST viewer) all work on this tree. In code, a tree like this is a textbook <b>discriminated union</b>:</p>`,
      examples: [
        {
          code: ts`type Node =
  | { kind: "Num"; value: number }
  | { kind: "Str"; value: string }
  | { kind: "Add"; left: Node; right: Node }
  | { kind: "Call"; callee: string; args: Node[] };

// the tree for:  len("hi") + 40
const tree: Node = {
  kind: "Add",
  left: { kind: "Call", callee: "len", args: [{ kind: "Str", value: "hi" }] },
  right: { kind: "Num", value: 40 }
};

function show(n: Node): string {
  switch (n.kind) {
    case "Num": return String(n.value);
    case "Str": return JSON.stringify(n.value);
    case "Add": return "(" + show(n.left) + " + " + show(n.right) + ")";
    case "Call": return n.callee + "(" + n.args.map(show).join(", ") + ")";
  }
}
console.log(show(tree));`,
          expect: '(len("hi") + 40)'
        }
      ]
    },
    {
      heading: 'Symbols and scopes',
      html: `
        <p>The binder answers "which declaration does this name refer to?". Each declaration gets a <b>symbol</b>, stored in the table of the scope it belongs to (the file, a function, a block). A symbol can have several declarations: an interface declared twice, or a function plus a namespace. The symbol also records whether it is a value, a type or a namespace, which is why a class and an interface with the same name are a conflict, but a const and a type are not.</p>`,
      examples: [
        {
          code: ts`const scopes: Map<string, string>[] = [new Map([["total", "let total: number"]])];

function enter() { scopes.push(new Map()); }
function leave() { scopes.pop(); }
function declare(name: string, decl: string) { scopes[scopes.length - 1].set(name, decl); }
function lookup(name: string): string {
  for (let i = scopes.length - 1; i >= 0; i--) {
    const found = scopes[i].get(name);
    if (found) return found;
  }
  return "Cannot find name '" + name + "'";
}

enter();                                    // function body
declare("total", "const total: string");    // shadows the outer one
console.log(lookup("total"));
leave();
console.log(lookup("total"), "|", lookup("totl"));`,
          expect: "const total: string\nlet total: number | Cannot find name 'totl'"
        }
      ]
    },
    {
      heading: 'The checker is lazy',
      html: `
        <p>The checker does not compute every type up front. It works out a type <b>when something asks for it</b> (an error check, a hover in your editor) and caches the answer. Asking "is A assignable to B?" for big types is cached too. That is why editors stay fast in huge projects: hovering one variable only computes what that one needs.</p>
        <p>Narrowing is done by walking the <b>control-flow graph</b> backwards from the place you ask about: TypeScript follows every path that could lead there and combines what each <code>if</code>, <code>return</code> and assignment says about the variable.</p>`,
      examples: [
        {
          code: ts`function describe(input: string | number | null) {
  if (input === null) return "nothing";
  // flow: the null path returned, so here input is string | number
  if (typeof input === "number") {
    input = input.toFixed(1);          // assignment: input is now string on this path
  }
  return input.toUpperCase();          // both paths arrive with a string
}
console.log(describe(null), describe(2.5), describe("ok"));`,
          expect: 'nothing 2.5 OK'
        }
      ]
    },
    {
      heading: 'Limits you can hit',
      html: `
        <p>Because the checker evaluates type-level code, it protects itself from runaway work. The most common limit: a type that recurses too deeply fails with "Type instantiation is excessively deep and possibly infinite". Conditional types that recurse in <b>tail position</b> (the recursive call is the whole result, with an accumulator) are optimised and can go about 1000 levels deep; others stop much earlier.</p>`,
      examples: [
        {
          caption: 'Not tail-recursive: the recursive call is inside a template string, so the checker gives up.',
          code: ts`type Repeat<S extends string, N extends number, Acc extends unknown[] = []> =
  Acc["length"] extends N ? "" : \`\${S}\${Repeat<S, N, [...Acc, 1]>}\`;
type Sixty = Repeat<"a", 60>;`,
          expectError: true
        },
        {
          caption: 'Tail-recursive with an accumulator: fine.',
          code: ts`type Repeat<S extends string, N extends number, Acc extends unknown[] = [], Out extends string = ""> =
  Acc["length"] extends N ? Out : Repeat<S, N, [...Acc, 1], \`\${Out}\${S}\`>;
type Sixty = Repeat<"ab", 60>;
const s: Sixty = "ab".repeat(60) as Sixty;
console.log(s.length);`,
          expect: '120'
        }
      ]
    },
    {
      heading: 'The emitter and TypeScript 7',
      html: `
        <p>The emitter walks the checked tree and prints JavaScript. Most of its work is deleting type syntax; for older <code>target</code>s it also rewrites newer features (for example <code>?.</code> into longer checks). With <code>declaration</code> on, a second printer writes the public types into <code>.d.ts</code> files.</p>
        <p>TypeScript 7 (<code>tsgo</code>) is the same design ported to Go, using real parallelism: files are parsed and checked on many cores at once, about ten times faster. The language and its rules stay the same, so everything in this course applies.</p>`
    }
  ],
  mistakes: [
    'Thinking types are checked while the program runs. All checking happens before, in the checker.',
    'Assuming every type in a project is computed on each save; the checker is lazy and caches.',
    'Writing deeply recursive types without an accumulator and hitting the depth limit.',
    'Expecting a transpile-only tool to report errors: it never runs the checker.'
  ],
  recap: [
    'Scanner → parser (AST) → binder (symbols, scopes, flow graph) → checker → emitter.',
    'An AST is a tree of nodes with a kind: a discriminated union.',
    'Symbols connect names to declarations, per scope, as values, types and namespaces.',
    'The checker is lazy and caches; narrowing walks the control-flow graph.',
    'Tail-recursive conditional types go much deeper than other recursive types.'
  ],
  exercises: [
    {
      id: 'tsc-scan',
      title: 'Write a scanner',
      instructions: `<p>Write <code>scan(text)</code> for a tiny TypeScript subset. Return an array of tokens <code>{ kind, text }</code> where <code>kind</code> is one of <code>"keyword"</code> (<code>let</code>, <code>const</code>, <code>number</code>, <code>string</code>), <code>"name"</code> (letters, digits, <code>_</code>, not starting with a digit), <code>"number"</code> (digits, optionally with a <code>.</code> part), <code>"string"</code> (double-quoted, no escapes) or <code>"punct"</code> (one of <code>: = ; + ( ) ,</code>). Skip spaces. Throw <code>Error("Unexpected character X at N")</code> for anything else. Type <code>kind</code> as a union.</p>`,
      starter: ts`type Token = { kind: string; text: string };

function scan(text: string): Token[] {
  return [];
}`,
      hint: 'Loop with an index i. Use small regex tests on text[i]: /\\s/, /[A-Za-z_]/, /[0-9]/, and a string of punctuation characters. Read a whole word or number with a while loop.',
      solution: ts`type TokenKind = "keyword" | "name" | "number" | "string" | "punct";
type Token = { kind: TokenKind; text: string };

const KEYWORDS = new Set(["let", "const", "number", "string"]);

function scan(text: string): Token[] {
  const out: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (/\s/.test(c)) { i++; continue; }
    if (/[A-Za-z_]/.test(c)) {
      let j = i;
      while (j < text.length && /[A-Za-z0-9_]/.test(text[j])) j++;
      const word = text.slice(i, j);
      out.push({ kind: KEYWORDS.has(word) ? "keyword" : "name", text: word });
      i = j;
    } else if (/[0-9]/.test(c)) {
      const m = /^[0-9]+(\.[0-9]+)?/.exec(text.slice(i))!;
      out.push({ kind: "number", text: m[0] });
      i += m[0].length;
    } else if (c === '"') {
      const end = text.indexOf('"', i + 1);
      if (end < 0) throw new Error("Unexpected character " + c + " at " + i);
      out.push({ kind: "string", text: text.slice(i, end + 1) });
      i = end + 1;
    } else if (":=;+(),".includes(c)) {
      out.push({ kind: "punct", text: c });
      i++;
    } else {
      throw new Error("Unexpected character " + c + " at " + i);
    }
  }
  return out;
}`,
      tests: ts`
test('a declaration', () => assertEqual(scan('let total: number = 4.5;').map((t) => t.kind + ":" + t.text), ["keyword:let", "name:total", "punct::", "keyword:number", "punct:=", "number:4.5", "punct:;"]));
test('strings and calls', () => assertEqual(scan('greet("Ada", x1)').map((t) => t.kind), ["name", "punct", "string", "punct", "name", "punct"]));
test('errors', () => assertThrows(() => scan("let a = 1 * 2"), "Unexpected character * at 10"));
// @check: kind is a union, not string
typeIs<Equal<Token["kind"], "keyword" | "name" | "number" | "string" | "punct">>();
// @end
`
    },
    {
      id: 'tsc-scope',
      title: 'Resolve names in nested scopes',
      instructions: `<p>Write <code>class Scope</code> with <code>constructor(parent?: Scope)</code>, <code>declare(name, type)</code> (throws <code>Error("Duplicate identifier 'NAME'")</code> if the name is already declared in <b>this</b> scope) and <code>lookup(name)</code> that returns the type from the nearest scope that has it, or throws <code>Error("Cannot find name 'NAME'")</code>. Inner scopes may shadow outer names.</p>`,
      starter: ts`class Scope {
}`,
      hint: 'private names = new Map<string, string>(); lookup: let s: Scope | undefined = this; while (s) { if (s.names.has(name)) return s.names.get(name)!; s = s.parent; }',
      solution: ts`class Scope {
  private names = new Map<string, string>();
  constructor(private parent?: Scope) {}

  declare(name: string, type: string): void {
    if (this.names.has(name)) throw new Error("Duplicate identifier '" + name + "'");
    this.names.set(name, type);
  }

  lookup(name: string): string {
    let s: Scope | undefined = this;
    while (s) {
      const t = s.names.get(name);
      if (t !== undefined) return t;
      s = s.parent;
    }
    throw new Error("Cannot find name '" + name + "'");
  }
}`,
      tests: ts`
const file = new Scope();
file.declare("x", "number");
file.declare("f", "() => void");
const fn = new Scope(file);
fn.declare("x", "string");
const block = new Scope(fn);
test('shadowing', () => assertEqual([block.lookup("x"), file.lookup("x"), block.lookup("f")], ["string", "number", "() => void"]));
test('missing', () => assertThrows(() => block.lookup("y"), "Cannot find name 'y'"));
test('duplicate', () => assertThrows(() => fn.declare("x", "boolean"), "Duplicate identifier 'x'"));
`
    }
  ],
  quiz: [
    { q: 'Which stage turns text into tokens?', options: ['Parser', 'Scanner', 'Binder', 'Emitter'], answer: 1, explain: 'The scanner (lexer) reads characters and produces tokens.' },
    { q: 'What does the binder create for each declared name?', options: ['A type', 'A symbol', 'A token', 'A .d.ts file'], answer: 1, explain: 'Symbols link names to declarations within scopes.' },
    { q: 'Why can esbuild be so much faster than tsc?', options: ['It is written in Rust', 'It skips the checker and only strips types', 'It caches more', 'It uses TypeScript 7'], answer: 1, explain: 'Checking needs the whole program; stripping is per file.' },
    { q: 'Which recursive conditional types can go about 1000 levels deep?', options: ['Any', 'Tail-recursive ones with an accumulator', 'Ones over strings only', 'None'], answer: 1, explain: 'The checker optimises tail calls in conditional types.' }
  ],
  project: {
    id: 'tsc-project',
    title: 'Project: A tiny type checker',
    instructions: `<p>Write a type checker for a mini expression language, the way the real checker works on its AST:</p>
      <ul>
        <li><code>type Ty = "number" | "string" | "boolean"</code>.</li>
        <li><code>type Expr</code>: a union of <code>Num</code> (<code>value: number</code>), <code>Str</code>, <code>Bool</code>, <code>Var</code> (<code>name</code>), <code>Add</code> (<code>left</code>, <code>right</code>), <code>If</code> (<code>cond</code>, <code>then</code>, <code>else</code>) and <code>Let</code> (<code>name</code>, <code>value</code>, <code>body</code>), with a <code>kind</code> tag of the same name.</li>
        <li><code>check(expr, env = new Map())</code> returns the <code>Ty</code> of the expression or throws a <code>TypeError</code>:
          <ul>
            <li><code>Add</code>: number + number is number; if either side is a string, the result is string (like JavaScript); anything with a boolean throws <code>"Operator '+' cannot be applied to boolean"</code>.</li>
            <li><code>If</code>: the condition must be boolean (<code>"Condition must be boolean, got T"</code>), and both branches must have the same type (<code>"Branches differ: A and B"</code>).</li>
            <li><code>Var</code>: look up the name (<code>"Cannot find name 'x'"</code>). <code>Let</code> checks the value, then checks the body with the name added.</li>
          </ul>
        </li>
        <li>Use an exhaustive <code>switch</code> with a <code>never</code> check, so adding a new kind of node is a compile error until it is handled.</li>
      </ul>`,
    starter: ts`type Ty = "number" | "string" | "boolean";
`,
    hint: 'case "Let": { const t = check(e.value, env); const inner = new Map(env); inner.set(e.name, t); return check(e.body, inner); } default: { const never: never = e; throw new Error("unknown node"); }',
    solution: ts`type Ty = "number" | "string" | "boolean";

type Expr =
  | { kind: "Num"; value: number }
  | { kind: "Str"; value: string }
  | { kind: "Bool"; value: boolean }
  | { kind: "Var"; name: string }
  | { kind: "Add"; left: Expr; right: Expr }
  | { kind: "If"; cond: Expr; then: Expr; else: Expr }
  | { kind: "Let"; name: string; value: Expr; body: Expr };

function check(e: Expr, env: Map<string, Ty> = new Map()): Ty {
  switch (e.kind) {
    case "Num": return "number";
    case "Str": return "string";
    case "Bool": return "boolean";
    case "Var": {
      const t = env.get(e.name);
      if (!t) throw new TypeError("Cannot find name '" + e.name + "'");
      return t;
    }
    case "Add": {
      const l = check(e.left, env), r = check(e.right, env);
      if (l === "boolean" || r === "boolean") throw new TypeError("Operator '+' cannot be applied to boolean");
      return l === "string" || r === "string" ? "string" : "number";
    }
    case "If": {
      const c = check(e.cond, env);
      if (c !== "boolean") throw new TypeError("Condition must be boolean, got " + c);
      const a = check(e.then, env), b = check(e.else, env);
      if (a !== b) throw new TypeError("Branches differ: " + a + " and " + b);
      return a;
    }
    case "Let": {
      const inner = new Map(env);
      inner.set(e.name, check(e.value, env));
      return check(e.body, inner);
    }
    default: {
      const unreachable: never = e;
      throw new Error("unknown node " + JSON.stringify(unreachable));
    }
  }
}`,
    tests: ts`
const num = (value: number): Expr => ({ kind: "Num", value });
const str = (value: string): Expr => ({ kind: "Str", value });
const bool = (value: boolean): Expr => ({ kind: "Bool", value });
const v = (name: string): Expr => ({ kind: "Var", name });
const add = (left: Expr, right: Expr): Expr => ({ kind: "Add", left, right });
test('arithmetic', () => assertEqual([check(add(num(1), num(2))), check(add(num(1), str("a")))], ["number", "string"]));
test('let and var', () => assertEqual(check({ kind: "Let", name: "x", value: num(5), body: add(v("x"), num(1)) }), "number"));
test('if', () => assertEqual(check({ kind: "If", cond: bool(true), then: str("y"), else: str("n") }), "string"));
test('errors', () => {
  assertThrows(() => check(add(bool(true), num(1))), "Operator '+' cannot be applied to boolean");
  assertThrows(() => check({ kind: "If", cond: num(1), then: num(1), else: num(2) }), "Condition must be boolean, got number");
  assertThrows(() => check({ kind: "If", cond: bool(false), then: num(1), else: str("a") }), "Branches differ: number and string");
  assertThrows(() => check(add(v("y"), num(1))), "Cannot find name 'y'");
});
test('scopes do not leak', () => assertThrows(() => check(add({ kind: "Let", name: "x", value: num(1), body: v("x") }, v("x"))), "Cannot find name 'x'"));
// @check: Expr is a discriminated union
typeIs<Equal<Expr["kind"], "Num" | "Str" | "Bool" | "Var" | "Add" | "If" | "Let">>();
// @end
`
  }
});
