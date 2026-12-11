window.LESSONS.push({
  id: 'capstone-forms',
  title: 'Capstone 4: A Typed Form Library',
  summary: 'Build a small form library in the style of React Hook Form or TanStack Form: describe the fields once, and get typed values, typed validators, typed errors and a typed submit, all inferred from that one description.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Forms are where untyped code hurts most: field names are strings, values arrive as text, and errors are keyed by name. We will build a library where you write the field <b>definitions</b> once:</p>
        <pre>const signup = createForm({
  email: text({ required: true }),
  age: number({ min: 13 }),
  plan: select(["free", "pro"]),
  terms: checkbox()
});</pre>
        <p>and TypeScript works out everything else: <code>values.age</code> is a <code>number</code>, <code>values.plan</code> is <code>"free" | "pro"</code>, <code>setValue("emial", ...)</code> is an error, and a validator for <code>age</code> receives a number. You will build the pieces in the exercises, then the whole library in the project.</p>`
    },
    {
      heading: 'Field definitions carry their value type',
      html: `
        <p>Each field helper returns a <code>Field&lt;T&gt;</code>, where <code>T</code> is the type of the value. The field knows how to <b>parse</b> raw text from an input into a T, its initial value, and its built-in checks. <code>select</code> uses a <code>const</code> type parameter so the options become a union.</p>`,
      examples: [
        {
          code: ts`interface Field<T> {
  initial: T;
  parse(raw: string): T;
  check(value: T): string | undefined;      // an error message, or undefined
}

function text(opts: { required?: boolean } = {}): Field<string> {
  return { initial: "", parse: (r) => r.trim(), check: (v) => (opts.required && v === "" ? "Required" : undefined) };
}
function number(opts: { min?: number } = {}): Field<number> {
  return {
    initial: 0,
    parse: (r) => Number(r),
    check: (v) => (Number.isNaN(v) ? "Not a number" : opts.min !== undefined && v < opts.min ? "Must be at least " + opts.min : undefined)
  };
}
function select<const O extends string>(options: readonly O[]): Field<O> {
  return { initial: options[0], parse: (r) => r as O, check: (v) => (options.includes(v) ? undefined : "Pick one of " + options.join(", ")) };
}

const plan = select(["free", "pro"]);      // Field<"free" | "pro">
console.log(plan.initial, plan.check(plan.parse("team")), number({ min: 13 }).check(9));`,
          expect: 'free Pick one of free, pro Must be at least 13'
        }
      ]
    },
    {
      heading: 'Values, errors and touched, all derived',
      html: `
        <p>From the object of fields, mapped types derive every other shape the form needs. One description, no repetition:</p>`,
      examples: [
        {
          code: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }

type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
type Errors<F> = Partial<Record<keyof F, string>>;
type Touched<F> = { [K in keyof F]: boolean };

declare const fields: { email: Field<string>; age: Field<number>; plan: Field<"free" | "pro"> };
type V = Values<typeof fields>;     // { email: string; age: number; plan: "free" | "pro" }

const v: V = { email: "ada@x.com", age: 36, plan: "pro" };
const e: Errors<typeof fields> = { age: "Must be at least 13" };
const t: Touched<typeof fields> = { email: true, age: false, plan: false };
console.log(Object.keys(v).length, e.age, t.email);`,
          expect: '3 Must be at least 13 true'
        }
      ]
    },
    {
      heading: 'Typed setValue and cross-field rules',
      html: `
        <p><code>setValue&lt;K extends keyof F&gt;(name: K, value: Values&lt;F&gt;[K])</code> ties the value to the field. Rules that involve <b>several</b> fields (password and confirmation, start before end) get the whole typed values object and return errors keyed by field name.</p>`,
      examples: [
        {
          code: ts`type Values = { password: string; confirm: string; age: number };
type Rule = (v: Values) => Partial<Record<keyof Values, string>>;

const passwordsMatch: Rule = (v) => (v.password === v.confirm ? {} : { confirm: "Passwords do not match" });

const state: Values = { password: "secret1", confirm: "secret2", age: 20 };
function setValue<K extends keyof Values>(name: K, value: Values[K]) { state[name] = value; }

console.log(passwordsMatch(state));
setValue("confirm", "secret1");
console.log(passwordsMatch(state));`,
          expect: "{ confirm: 'Passwords do not match' }\n{}"
        },
        {
          code: ts`type Values = { password: string; age: number };
declare function setValue<K extends keyof Values>(name: K, value: Values[K]): void;
setValue("age", "20");`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Submit returns a Result',
      html: `
        <p><code>submit()</code> validates everything. It returns a discriminated union: <code>{ ok: true; values }</code> with fully typed values, or <code>{ ok: false; errors }</code>. The caller cannot use the values without checking <code>ok</code> first.</p>`
    }
  ],
  mistakes: [
    'Writing a separate Values interface by hand that can drift from the field definitions.',
    'Keying errors by <code>string</code> instead of <code>keyof F</code>.',
    'Letting <code>setValue</code> accept <code>unknown</code> for every field.',
    'Returning values from submit even when validation failed.'
  ],
  recap: [
    'Each field carries its value type: <code>Field&lt;T&gt;</code>.',
    'Mapped types derive Values, Errors and Touched from the fields.',
    '<code>K extends keyof F</code> with <code>Values&lt;F&gt;[K]</code> types setValue.',
    'Cross-field rules get the typed values; submit returns a Result.'
  ],
  exercises: [
    {
      id: 'cf-values',
      title: 'Values from fields',
      instructions: `<p>Write <code>Values&lt;F&gt;</code> (the value type of each field) and <code>initialValues(fields)</code> that returns an object with each field's <code>initial</code> value, typed as <code>Values&lt;F&gt;</code>.</p>`,
      starter: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }

type Values<F> = unknown;

function initialValues<F extends Record<string, Field<any>>>(fields: F): Values<F> {
  return {} as Values<F>;
}`,
      hint: 'type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never }; build the object with a for...in loop.',
      solution: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }

type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };

function initialValues<F extends Record<string, Field<any>>>(fields: F): Values<F> {
  const out = {} as Values<F>;
  for (const k in fields) out[k] = fields[k].initial;
  return out;
}`,
      tests: ts`
const fields = {
  name: { initial: "", parse: (r: string) => r, check: () => undefined } as Field<string>,
  qty: { initial: 1, parse: Number, check: () => undefined } as Field<number>,
  size: { initial: "m", parse: (r: string) => r as "s" | "m", check: () => undefined } as Field<"s" | "m">
};
const v = initialValues(fields);
test('initial', () => assertEqual(v, { name: "", qty: 1, size: "m" }));
// @check: typed values
typeIs<Equal<typeof v, { name: string; qty: number; size: "s" | "m" }>>();
// @end
`
    },
    {
      id: 'cf-validate',
      title: 'Validate every field',
      instructions: `<p>Write <code>validate(fields, values)</code> that runs each field's <code>check</code> on its value and returns <code>Errors&lt;F&gt;</code>: an object with only the fields that have an error message. Optionally accept extra cross-field <code>rules</code> (functions from values to errors); merge their errors in, keeping the first message per field.</p>`,
      starter: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }
type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
type Errors<F> = Partial<Record<keyof F, string>>;

function validate<F extends Record<string, Field<any>>>(fields: F, values: Values<F>, rules: ((v: Values<F>) => Errors<F>)[] = []): Errors<F> {
  return {};
}`,
      hint: 'for (const k in fields) { const msg = fields[k].check(values[k]); if (msg) errors[k] = msg; } then for each rule, for (const [k, m] of Object.entries(rule(values))) if (m && !(k in errors)) ...',
      solution: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }
type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
type Errors<F> = Partial<Record<keyof F, string>>;

function validate<F extends Record<string, Field<any>>>(fields: F, values: Values<F>, rules: ((v: Values<F>) => Errors<F>)[] = []): Errors<F> {
  const errors: Errors<F> = {};
  for (const k in fields) {
    const msg = fields[k].check(values[k]);
    if (msg) errors[k] = msg;
  }
  for (const rule of rules) {
    const extra = rule(values);
    for (const k in extra) {
      if (extra[k] && errors[k] === undefined) errors[k] = extra[k];
    }
  }
  return errors;
}`,
      tests: ts`
const req: Field<string> = { initial: "", parse: (r) => r, check: (v) => (v ? undefined : "Required") };
const fields = { password: req, confirm: req };
const same = (v: { password: string; confirm: string }) => (v.password === v.confirm ? {} : { confirm: "Does not match" });
test('field checks', () => assertEqual(validate(fields, { password: "", confirm: "x" }), { password: "Required" }));
test('rules', () => assertEqual(validate(fields, { password: "a", confirm: "b" }, [same]), { confirm: "Does not match" }));
test('first message wins', () => assertEqual(validate(fields, { password: "a", confirm: "" }, [same]), { confirm: "Required" }));
test('valid', () => assertEqual(validate(fields, { password: "a", confirm: "a" }, [same]), {}));
`
    }
  ],
  quiz: [
    { q: 'Where does the type of <code>values.age</code> come from?', options: ['A hand-written interface', 'The Field&lt;number&gt; returned by number()', 'The input element', 'any'], answer: 1, explain: 'Values&lt;F&gt; reads T out of each Field&lt;T&gt; with infer.' },
    { q: 'Why does <code>select(["free", "pro"])</code> give <code>Field&lt;"free" | "pro"&gt;</code>?', options: ['as const at the call', 'A const type parameter', 'Overloads', 'It does not'], answer: 1, explain: '&lt;const O extends string&gt; keeps the literals.' },
    { q: 'What should <code>submit()</code> return?', options: ['The values, always', 'A Result: ok with values, or errors', 'A boolean', 'Nothing'], answer: 1, explain: 'The caller must check ok before using values.' },
    { q: 'How is <code>setValue("age", "20")</code> rejected?', options: ['At run time', 'Values&lt;F&gt;["age"] is number, so a string does not fit', 'It is not rejected', 'By a regex'], answer: 1, explain: 'The value parameter is tied to the key.' }
  ],
  project: {
    id: 'cf-form',
    title: 'Project: createForm',
    instructions: `<p>Put it together. Write the field helpers and <code>createForm</code>:</p>
      <ul>
        <li><code>text({ required? })</code>, <code>number({ min?, max? })</code>, <code>checkbox({ mustBeChecked? })</code> and <code>select(options)</code> returning <code>Field&lt;T&gt;</code> (<code>checkbox</code> parses <code>"on"</code>/<code>"true"</code> as true). Messages: <code>"Required"</code>, <code>"Not a number"</code>, <code>"Must be at least N"</code>, <code>"Must be at most N"</code>, <code>"Must be checked"</code>, <code>"Pick one of A, B"</code>.</li>
        <li><code>createForm(fields, rules?)</code> returns an object with:
          <ul>
            <li><code>values</code> (starts from each initial value) and <code>touched</code> (all false),</li>
            <li><code>setValue(name, value)</code> (typed) and <code>setRaw(name, text)</code> (parses with the field), both mark the field touched,</li>
            <li><code>errors()</code>: errors only for <b>touched</b> fields,</li>
            <li><code>submit()</code>: marks every field touched, validates all, and returns <code>{ ok: true; values }</code> or <code>{ ok: false; errors }</code>.</li>
          </ul>
        </li>
      </ul>`,
    starter: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }
type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
type Errors<F> = Partial<Record<keyof F, string>>;
`,
    hint: 'Inside createForm keep const values = {...initial} and const touched = {} as Record<keyof F, boolean>. errors(): validate all, then keep only touched keys. submit(): set every touched[k] = true, then const e = all errors; return Object.keys(e).length ? { ok: false, errors: e } : { ok: true, values: { ...values } }.',
    solution: ts`interface Field<T> { initial: T; parse(raw: string): T; check(value: T): string | undefined }
type Values<F> = { [K in keyof F]: F[K] extends Field<infer T> ? T : never };
type Errors<F> = Partial<Record<keyof F, string>>;
type Submit<F> = { ok: true; values: Values<F> } | { ok: false; errors: Errors<F> };

function text(opts: { required?: boolean } = {}): Field<string> {
  return { initial: "", parse: (r) => r.trim(), check: (v) => (opts.required && v === "" ? "Required" : undefined) };
}

function number(opts: { min?: number; max?: number } = {}): Field<number> {
  return {
    initial: 0,
    parse: (r) => (r.trim() === "" ? NaN : Number(r)),
    check: (v) => {
      if (Number.isNaN(v)) return "Not a number";
      if (opts.min !== undefined && v < opts.min) return "Must be at least " + opts.min;
      if (opts.max !== undefined && v > opts.max) return "Must be at most " + opts.max;
      return undefined;
    }
  };
}

function checkbox(opts: { mustBeChecked?: boolean } = {}): Field<boolean> {
  return { initial: false, parse: (r) => r === "on" || r === "true", check: (v) => (opts.mustBeChecked && !v ? "Must be checked" : undefined) };
}

function select<const O extends string>(options: readonly O[]): Field<O> {
  return { initial: options[0], parse: (r) => r as O, check: (v) => (options.includes(v) ? undefined : "Pick one of " + options.join(", ")) };
}

function createForm<F extends Record<string, Field<any>>>(fields: F, rules: ((v: Values<F>) => Errors<F>)[] = []) {
  const values = {} as Values<F>;
  const touched = {} as Record<keyof F, boolean>;
  for (const k in fields) { values[k] = fields[k].initial; touched[k] = false; }

  function validateAll(): Errors<F> {
    const errors: Errors<F> = {};
    for (const k in fields) {
      const msg = fields[k].check(values[k]);
      if (msg) errors[k] = msg;
    }
    for (const rule of rules) {
      const extra = rule(values);
      for (const k in extra) if (extra[k] && errors[k] === undefined) errors[k] = extra[k];
    }
    return errors;
  }

  return {
    values,
    touched,
    setValue<K extends keyof F>(name: K, value: Values<F>[K]): void {
      values[name] = value;
      touched[name] = true;
    },
    setRaw(name: keyof F, raw: string): void {
      values[name] = fields[name].parse(raw);
      touched[name] = true;
    },
    errors(): Errors<F> {
      const all = validateAll();
      const shown: Errors<F> = {};
      for (const k in all) if (touched[k]) shown[k] = all[k];
      return shown;
    },
    submit(): Submit<F> {
      for (const k in fields) touched[k] = true;
      const errors = validateAll();
      return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, values: { ...values } };
    }
  };
}`,
    tests: ts`
const signup = createForm({
  email: text({ required: true }),
  age: number({ min: 13, max: 120 }),
  plan: select(["free", "pro"]),
  terms: checkbox({ mustBeChecked: true })
});
test('initial', () => assertEqual(signup.values, { email: "", age: 0, plan: "free", terms: false }));
test('only touched errors', () => {
  signup.setRaw("age", "9");
  assertEqual(signup.errors(), { age: "Must be at least 13" });
});
test('submit fails', () => {
  const r = signup.submit();
  assertEqual(r.ok ? null : r.errors, { email: "Required", age: "Must be at least 13", terms: "Must be checked" });
});
test('submit works', () => {
  signup.setValue("email", "ada@x.com");
  signup.setRaw("age", "36");
  signup.setRaw("terms", "on");
  signup.setValue("plan", "pro");
  const r = signup.submit();
  assertEqual(r, { ok: true, values: { email: "ada@x.com", age: 36, plan: "pro", terms: true } });
});
test('rules', () => {
  const f = createForm({ a: text(), b: text() }, [(v) => (v.a === v.b ? {} : { b: "Must match" })]);
  f.setValue("a", "x");
  assertEqual(f.submit(), { ok: false, errors: { b: "Must match" } });
});
// @check: everything is inferred from the fields
typeIs<Equal<typeof signup.values.plan, "free" | "pro">>();
typeIs<Equal<typeof signup.values.age, number>>();
// @ts-expect-error
() => { signup.setValue("age", "36"); };
// @ts-expect-error
() => { signup.setValue("emial", "x"); };
// @ts-expect-error
() => { signup.setValue("plan", "team"); };
// @end
`
  }
});
