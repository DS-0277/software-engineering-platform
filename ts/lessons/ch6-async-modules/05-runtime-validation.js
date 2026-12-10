window.LESSONS.push({
  id: 'runtime-validation',
  title: 'Validating Data at Run Time',
  summary: 'Types vanish at run time, so data from users, files and servers must be checked. Write type guards, then build a tiny schema library where the TypeScript type is inferred from the validator, the idea behind Zod and Valibot.',
  sections: [
    {
      heading: 'Types do not exist at run time',
      html: `
        <p>Everything TypeScript knows is erased when the code runs. A type annotation on <code>JSON.parse</code> output is a <b>promise you make</b>, not a check:</p>
        <pre>const user: User = JSON.parse(text);   // compiles; nothing is checked</pre>
        <p>Data that crosses a <b>boundary</b> into your program (HTTP responses, form input, files, localStorage, environment variables, messages from other windows) must be <b>validated</b>. Inside the boundary you can then trust the types.</p>`
    },
    {
      heading: 'Hand-written type guards',
      html: `
        <p>The simplest validator is a <b>type guard</b> (Chapter 2): a function returning <code>value is T</code> that checks every property. It works, but it repeats the type: change one and you must remember to change the other.</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; tags: string[] };

function isUser(v: unknown): v is User {
  return (
    typeof v === "object" && v !== null &&
    "id" in v && typeof v.id === "number" &&
    "name" in v && typeof v.name === "string" &&
    "tags" in v && Array.isArray(v.tags) && v.tags.every((t) => typeof t === "string")
  );
}

for (const text of ['{"id":1,"name":"Ada","tags":["math"]}', '{"id":"1","name":"Ada","tags":[]}']) {
  const data: unknown = JSON.parse(text);
  console.log(isUser(data) ? "valid user " + data.name : "invalid");
}`,
          expect: 'valid user Ada\ninvalid'
        }
      ]
    },
    {
      heading: 'Schemas: one source of truth',
      html: `
        <p>Libraries like <b>Zod</b>, <b>Valibot</b> and <b>ArkType</b> flip it around: you write a <b>schema</b> (a value that can validate) and TypeScript <b>infers</b> the type from it. One definition, both run-time checking and a static type:</p>
        <pre>const User = z.object({ id: z.number(), name: z.string() });
type User = z.infer&lt;typeof User&gt;;   // { id: number; name: string }</pre>
        <p>We can't install packages in this offline course, so let's build a tiny version ourselves. It is a great exercise in everything you learned: generics, conditional types, mapped types and <code>infer</code>.</p>`
    },
    {
      heading: 'Building a mini schema library',
      html: `
        <p>A schema is an object with a <code>parse</code> method that returns a typed value or throws. Its type parameter <code>T</code> is the type it produces. <code>Infer&lt;S&gt;</code> pulls T out with <code>infer</code>, and <code>object()</code> uses a mapped type to build an object type from a record of schemas.</p>`,
      examples: [
        {
          code: ts`type Schema<T> = { parse(value: unknown, path?: string): T };
type Infer<S> = S extends Schema<infer T> ? T : never;

const fail = (path: string, msg: string): never => { throw new Error((path || "value") + ": " + msg); };

const string = (): Schema<string> => ({
  parse: (v, path = "") => (typeof v === "string" ? v : fail(path, "expected a string"))
});
const number = (): Schema<number> => ({
  parse: (v, path = "") => (typeof v === "number" && !Number.isNaN(v) ? v : fail(path, "expected a number"))
});
const array = <T,>(item: Schema<T>): Schema<T[]> => ({
  parse: (v, path = "") => (Array.isArray(v) ? v.map((x, i) => item.parse(x, path + "[" + i + "]")) : fail(path, "expected an array"))
});
const object = <S extends Record<string, Schema<any>>>(shape: S): Schema<{ [K in keyof S]: Infer<S[K]> }> => ({
  parse: (v, path = "") => {
    if (typeof v !== "object" || v === null || Array.isArray(v)) return fail(path, "expected an object");
    const out: Record<string, unknown> = {};
    for (const key in shape) out[key] = shape[key].parse((v as Record<string, unknown>)[key], path ? path + "." + key : key);
    return out as { [K in keyof S]: Infer<S[K]> };
  }
});

const UserSchema = object({ id: number(), name: string(), tags: array(string()) });
type User = Infer<typeof UserSchema>;            // { id: number; name: string; tags: string[] }

const ok: User = UserSchema.parse(JSON.parse('{"id":1,"name":"Ada","tags":["math"]}'));
console.log(ok.name, ok.tags);
try { UserSchema.parse({ id: 1, name: "Ada", tags: ["x", 2] }); } catch (e) { console.log((e as Error).message); }`,
          expect: "Ada [ 'math' ]\ntags[1]: expected a string"
        }
      ]
    },
    {
      heading: 'Optional values and safe parsing',
      html: `
        <p>Two more pieces make it practical: <code>optional()</code> wraps a schema to also accept <code>undefined</code>, and <code>safeParse</code> returns a Result instead of throwing, which fits well at boundaries such as form handlers.</p>`,
      examples: [
        {
          code: ts`type Schema<T> = { parse(value: unknown): T };
type Infer<S> = S extends Schema<infer T> ? T : never;
type SafeResult<T> = { success: true; data: T } | { success: false; error: string };

const optional = <T,>(s: Schema<T>): Schema<T | undefined> => ({
  parse: (v) => (v === undefined ? undefined : s.parse(v))
});
const literal = <L extends string | number>(...allowed: L[]): Schema<L> => ({
  parse: (v) => {
    if (allowed.includes(v as L)) return v as L;
    throw new Error("expected one of " + allowed.join(", "));
  }
});
function safeParse<T>(s: Schema<T>, v: unknown): SafeResult<T> {
  try { return { success: true, data: s.parse(v) }; }
  catch (e) { return { success: false, error: (e as Error).message }; }
}

const Role = literal("admin", "member");
const Nick = optional(literal("ada", "bob"));
type RoleT = Infer<typeof Role>;           // "admin" | "member"

console.log(safeParse(Role, "admin"), safeParse(Role, "root"));
console.log(safeParse(Nick, undefined));`,
          expect: "{ success: true, data: 'admin' } { success: false, error: 'expected one of admin, member' }\n{ success: true, data: undefined }"
        }
      ]
    },
    {
      heading: 'Where to validate',
      html: `
        <ul>
          <li><b>At the edges only</b>: right after <code>fetch</code>, when reading a form, when loading a file or env var. Then pass typed values inward.</li>
          <li><b>Fail with good messages</b>: include the path (<code>tags[1]</code>) so problems are easy to find.</li>
          <li><b>Do not re-validate</b> inside the program; that is what the types are for.</li>
          <li>For real projects use a maintained library (Zod, Valibot, ArkType); the idea is exactly what you built.</li>
        </ul>`
    }
  ],
  mistakes: [
    'Annotating <code>JSON.parse</code> or <code>res.json()</code> output with a type and calling it safe.',
    'Writing a type and a separate validator that slowly drift apart. Infer one from the other.',
    'Validating the same data again and again deep inside the app.',
    'Throwing errors without saying which field was wrong.'
  ],
  recap: [
    'Types are erased: data from outside must be checked at run time.',
    'Type guards (<code>v is T</code>) work but repeat the type.',
    'Schema libraries infer the type from the validator: one source of truth.',
    '<code>Infer&lt;S&gt;</code> uses <code>infer</code>; <code>object()</code> uses a mapped type over the shape.',
    'Validate at the boundaries, then trust the types inside.'
  ],
  exercises: [
    {
      id: 'rv-guard',
      title: 'Guard a product',
      instructions: `<p>Write <code>isProduct(v: unknown): v is Product</code> for <code>Product = { sku: string; price: number; inStock: boolean }</code>. The price must also be a finite number ≥ 0.</p>`,
      starter: ts`type Product = { sku: string; price: number; inStock: boolean };

function isProduct(v: unknown): v is Product {
  return true;
}`,
      hint: 'typeof v === "object" && v !== null && "sku" in v && typeof v.sku === "string" && "price" in v && typeof v.price === "number" && Number.isFinite(v.price) && v.price >= 0 && ...',
      solution: ts`type Product = { sku: string; price: number; inStock: boolean };

function isProduct(v: unknown): v is Product {
  return (
    typeof v === "object" && v !== null &&
    "sku" in v && typeof v.sku === "string" &&
    "price" in v && typeof v.price === "number" && Number.isFinite(v.price) && v.price >= 0 &&
    "inStock" in v && typeof v.inStock === "boolean"
  );
}`,
      tests: ts`
test('valid', () => assertEqual(isProduct({ sku: "A1", price: 3.5, inStock: true }), true));
test('invalid', () => {
  assertEqual(isProduct(null), false);
  assertEqual(isProduct({ sku: "A1", price: "3", inStock: true }), false);
  assertEqual(isProduct({ sku: "A1", price: -1, inStock: true }), false);
  assertEqual(isProduct({ sku: "A1", price: Infinity, inStock: true }), false);
  assertEqual(isProduct({ sku: "A1", price: 1 }), false);
});
`
    },
    {
      id: 'rv-boolean',
      title: 'Add boolean() and Infer',
      instructions: `<p>The mini library is given. Add a <code>boolean()</code> schema, then define <code>SettingsSchema</code> as an object with <code>theme: string</code>, <code>fontSize: number</code> and <code>autosave: boolean</code>, and <code>type Settings = Infer&lt;typeof SettingsSchema&gt;</code>.</p>`,
      starter: ts`type Schema<T> = { parse(value: unknown): T };
type Infer<S> = S extends Schema<infer T> ? T : never;

const string = (): Schema<string> => ({ parse: (v) => { if (typeof v !== "string") throw new Error("expected a string"); return v; } });
const number = (): Schema<number> => ({ parse: (v) => { if (typeof v !== "number") throw new Error("expected a number"); return v; } });
const object = <S extends Record<string, Schema<any>>>(shape: S): Schema<{ [K in keyof S]: Infer<S[K]> }> => ({
  parse: (v) => {
    if (typeof v !== "object" || v === null) throw new Error("expected an object");
    const out: Record<string, unknown> = {};
    for (const k in shape) out[k] = shape[k].parse((v as Record<string, unknown>)[k]);
    return out as { [K in keyof S]: Infer<S[K]> };
  }
});
`,
      hint: 'const boolean = (): Schema<boolean> => ({ parse: (v) => { if (typeof v !== "boolean") throw new Error("expected a boolean"); return v; } });',
      solution: ts`type Schema<T> = { parse(value: unknown): T };
type Infer<S> = S extends Schema<infer T> ? T : never;

const string = (): Schema<string> => ({ parse: (v) => { if (typeof v !== "string") throw new Error("expected a string"); return v; } });
const number = (): Schema<number> => ({ parse: (v) => { if (typeof v !== "number") throw new Error("expected a number"); return v; } });
const object = <S extends Record<string, Schema<any>>>(shape: S): Schema<{ [K in keyof S]: Infer<S[K]> }> => ({
  parse: (v) => {
    if (typeof v !== "object" || v === null) throw new Error("expected an object");
    const out: Record<string, unknown> = {};
    for (const k in shape) out[k] = shape[k].parse((v as Record<string, unknown>)[k]);
    return out as { [K in keyof S]: Infer<S[K]> };
  }
});
const boolean = (): Schema<boolean> => ({ parse: (v) => { if (typeof v !== "boolean") throw new Error("expected a boolean"); return v; } });

const SettingsSchema = object({ theme: string(), fontSize: number(), autosave: boolean() });
type Settings = Infer<typeof SettingsSchema>;`,
      tests: ts`
// @check: Settings is inferred
typeIs<Equal<Settings, { theme: string; fontSize: number; autosave: boolean }>>();
// @end
test('parse', () => { assertEqual(SettingsSchema.parse({ theme: "dark", fontSize: 14, autosave: false }), { theme: "dark", fontSize: 14, autosave: false }); assertThrows(() => SettingsSchema.parse({ theme: "dark", fontSize: 14, autosave: "no" }), "expected a boolean"); });
`
    }
  ],
  quiz: [
    {
      q: 'What does <code>const u: User = JSON.parse(text)</code> check at run time?',
      options: ['Every property', 'Only that it is an object', 'Nothing', 'That text is valid JSON and matches User'],
      answer: 2,
      explain: 'JSON.parse returns any; the annotation is just trusted.'
    },
    {
      q: 'What is the main advantage of a schema library over hand-written guards?',
      options: ['Speed', 'The type is inferred from the schema, so the two cannot drift apart', 'No run-time cost', 'It works without TypeScript only'],
      answer: 1,
      explain: 'One definition gives both the check and the type.'
    },
    {
      q: 'Where should data be validated?',
      options: ['In every function', 'At the boundaries where it enters the program', 'Never', 'Only in tests'],
      answer: 1,
      explain: 'Validate once at the edge, then trust the types.'
    },
    {
      q: 'In <code>type Infer&lt;S&gt; = S extends Schema&lt;infer T&gt; ? T : never</code>, what is Infer&lt;Schema&lt;number[]&gt;&gt;?',
      options: ['Schema<number[]>', 'number[]', 'number', 'never'],
      answer: 1,
      explain: 'infer captures the type parameter.'
    }
  ],
  project: {
    id: 'rv-signup',
    title: 'Project: Validate a signup API request',
    instructions: `<p>Build a small schema library and use it to validate a signup request body.</p>
      <ol>
        <li><code>Schema&lt;T&gt;</code> with <code>parse(value: unknown, path: string): T</code>; <code>Infer&lt;S&gt;</code>.</li>
        <li>Schemas: <code>str(opts?: { min?: number; email?: boolean })</code> (errors <code>"too short"</code>, <code>"not an email"</code> when there is no "@" with text on both sides), <code>int(opts?: { min?: number; max?: number })</code> (must be an integer, errors <code>"not an integer"</code>, <code>"too small"</code>, <code>"too large"</code>), <code>bool()</code>, <code>optional(s)</code>, <code>obj(shape)</code>. Values of the wrong type give <code>"expected string"</code>, <code>"not an integer"</code>, <code>"expected boolean"</code> or <code>"expected object"</code>.</li>
        <li>Every error message is <code>path + ": " + problem</code>; nested keys join with dots.</li>
        <li><code>const Signup = obj({ email: str({ email: true }), password: str({ min: 8 }), age: int({ min: 13, max: 120 }), newsletter: optional(bool()) })</code>; <code>type SignupBody = Infer&lt;typeof Signup&gt;</code>.</li>
        <li><code>handleSignup(body: unknown): { status: 201; user: { email: string } } | { status: 400; error: string }</code>.</li>
      </ol>`,
    starter: ts`type Schema<T> = { parse(value: unknown, path: string): T };
`,
    hint: 'A helper const bad = (path: string, problem: string): never => { throw new Error(path + ": " + problem); }; For email: /^[^@]+@[^@]+$/.test(v).',
    solution: ts`type Schema<T> = { parse(value: unknown, path: string): T };
type Infer<S> = S extends Schema<infer T> ? T : never;

const bad = (path: string, problem: string): never => {
  throw new Error(path + ": " + problem);
};

function str(opts: { min?: number; email?: boolean } = {}): Schema<string> {
  return {
    parse(v, path) {
      if (typeof v !== "string") return bad(path, "expected string");
      if (opts.min !== undefined && v.length < opts.min) return bad(path, "too short");
      if (opts.email && !/^[^@]+@[^@]+$/.test(v)) return bad(path, "not an email");
      return v;
    }
  };
}

function int(opts: { min?: number; max?: number } = {}): Schema<number> {
  return {
    parse(v, path) {
      if (typeof v !== "number" || !Number.isInteger(v)) return bad(path, "not an integer");
      if (opts.min !== undefined && v < opts.min) return bad(path, "too small");
      if (opts.max !== undefined && v > opts.max) return bad(path, "too large");
      return v;
    }
  };
}

function bool(): Schema<boolean> {
  return { parse: (v, path) => (typeof v === "boolean" ? v : bad(path, "expected boolean")) };
}

function optional<T>(s: Schema<T>): Schema<T | undefined> {
  return { parse: (v, path) => (v === undefined ? undefined : s.parse(v, path)) };
}

function obj<S extends Record<string, Schema<any>>>(shape: S): Schema<{ [K in keyof S]: Infer<S[K]> }> {
  return {
    parse(v, path) {
      if (typeof v !== "object" || v === null || Array.isArray(v)) return bad(path, "expected object");
      const out: Record<string, unknown> = {};
      for (const key in shape) {
        out[key] = shape[key].parse((v as Record<string, unknown>)[key], path ? path + "." + key : key);
      }
      return out as { [K in keyof S]: Infer<S[K]> };
    }
  };
}

const Signup = obj({
  email: str({ email: true }),
  password: str({ min: 8 }),
  age: int({ min: 13, max: 120 }),
  newsletter: optional(bool())
});
type SignupBody = Infer<typeof Signup>;

function handleSignup(body: unknown): { status: 201; user: { email: string } } | { status: 400; error: string } {
  try {
    const data: SignupBody = Signup.parse(body, "");
    return { status: 201, user: { email: data.email } };
  } catch (e) {
    return { status: 400, error: e instanceof Error ? e.message : String(e) };
  }
}`,
    tests: ts`
// @check: SignupBody is inferred
typeIs<Equal<SignupBody, { email: string; password: string; age: number; newsletter: boolean | undefined }>>();
// @end
const good = { email: "ada@x.dev", password: "correct horse", age: 36 };
test('valid', () => assertEqual(handleSignup(good), { status: 201, user: { email: "ada@x.dev" } }));
test('errors', () => {
  assertEqual(handleSignup({ ...good, email: "ada" }), { status: 400, error: "email: not an email" });
  assertEqual(handleSignup({ ...good, password: "short" }), { status: 400, error: "password: too short" });
  assertEqual(handleSignup({ ...good, age: 12 }), { status: 400, error: "age: too small" });
  assertEqual(handleSignup({ ...good, age: 20.5 }), { status: 400, error: "age: not an integer" });
  assertEqual(handleSignup({ ...good, newsletter: "yes" }), { status: 400, error: "newsletter: expected boolean" });
  assertEqual(handleSignup("nope").status, 400);
});
test('nested paths', () => {
  const Wrapper = obj({ profile: obj({ age: int() }) });
  assertThrows(() => Wrapper.parse({ profile: { age: "x" } }, ""), "profile.age: not an integer");
});
`,
    stretch: [
      'Make optional properties truly optional in the inferred type (<code>newsletter?: boolean</code>) with a mapped type that splits optional keys.',
      'Collect all errors instead of stopping at the first one.'
    ]
  }
});
