window.LESSONS.push({
  id: 'keyof-typeof',
  title: 'keyof, typeof and Indexed Access',
  summary: 'Three type operators that let you build types from other types and from values: keyof (the keys), typeof (the type of a value) and T[K] (the type of a property).',
  sections: [
    {
      heading: 'Types from types',
      html: `
        <p>So far you have written every type by hand. Real code often needs a type that <b>follows</b> another one: "the keys of User", "the type of the email property", "the type of this config object". If you copy them by hand, they drift apart the first time someone edits one. TypeScript has <b>type operators</b> that compute these types for you, so there is a single source of truth.</p>
        <p>This lesson covers the three everyday operators. Chapter 5 builds whole new types with them.</p>`
    },
    {
      heading: 'keyof: the keys of a type',
      html: `
        <p><code>keyof T</code> is the union of the property names of <code>T</code>, as literal types:</p>
        <pre>type User = { id: number; name: string; email: string };
type UserKey = keyof User;   // "id" | "name" | "email"</pre>
        <p>Add a property to <code>User</code>, and <code>UserKey</code> updates by itself.</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; email: string };
type UserKey = keyof User;

function sortableBy(key: UserKey): string {
  return "you can sort users by " + key;
}

console.log(sortableBy("name"));
sortableBy("age");      // error: "age" is not a key of User`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Indexed access types: T[K]',
      html: `
        <p>Just as <code>user["name"]</code> reads a property <b>value</b>, <code>User["name"]</code> reads a property <b>type</b>. This is an <b>indexed access type</b>. You can index with a union of keys to get a union of property types, and <code>T[keyof T]</code> gives the union of all property types.</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; tags: string[]; address: { city: string } };

type Id = User["id"];                    // number
type IdOrName = User["id" | "name"];     // number | string
type Tag = User["tags"][number];         // string: [number] reads the item type of an array
type City = User["address"]["city"];     // string
type AnyValue = User[keyof User];        // number | string | string[] | { city: string }

const t: Tag = "admin";
const c: City = "Oslo";
console.log(t, c);`,
          expect: 'admin Oslo'
        }
      ]
    },
    {
      heading: 'typeof: the type of a value',
      html: `
        <p>In a <b>type position</b> (after a colon, in a <code>type</code> alias), <code>typeof x</code> means "the type TypeScript has for the variable <code>x</code>". It is a different thing from JavaScript's run-time <code>typeof</code> operator, which returns a string.</p>
        <p>It is perfect when a value is the source of truth, for example a config object or a list of constants: write the value once, and derive the type from it.</p>`,
      examples: [
        {
          code: ts`const defaults = {
  theme: "light",
  fontSize: 14,
  showTips: true
};

type Settings = typeof defaults;          // { theme: string; fontSize: number; showTips: boolean }

function save(s: Settings): string {
  return JSON.stringify(s);
}

console.log(save({ theme: "dark", fontSize: 16, showTips: false }));
console.log(typeof defaults);             // run-time typeof: just "object"`,
          expect: '{"theme":"dark","fontSize":16,"showTips":false}\nobject'
        }
      ]
    },
    {
      heading: 'Putting them together: values as the source of truth',
      html: `
        <p>Combine <code>as const</code>, <code>typeof</code>, <code>keyof</code> and indexed access and you can derive precise types from plain data. This is exactly the pattern you saw for enum-like objects in Chapter 2:</p>
        <pre>const ROLES = ["admin", "editor", "viewer"] as const;
type Role = (typeof ROLES)[number];          // "admin" | "editor" | "viewer"

const PRICES = { basic: 5, pro: 15 } as const;
type Plan = keyof typeof PRICES;             // "basic" | "pro"
type Price = (typeof PRICES)[Plan];          // 5 | 15</pre>
        <p>Read <code>(typeof ROLES)[number]</code> as "the type of an item of ROLES". Add a role to the array and the type follows automatically, and you can still loop over the array at run time.</p>`,
      examples: [
        {
          code: ts`const ROLES = ["admin", "editor", "viewer"] as const;
type Role = (typeof ROLES)[number];

function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

const PRICES = { basic: 5, pro: 15 } as const;
type Plan = keyof typeof PRICES;

function price(plan: Plan): number { return PRICES[plan]; }

console.log(isRole("editor"), isRole("owner"), price("pro"));
for (const r of ROLES) console.log("-", r);`,
          expect: 'true false 15\n- admin\n- editor\n- viewer'
        }
      ]
    },
    {
      heading: 'Safe property access with K extends keyof T',
      html: `
        <p>Now the famous <code>getProperty</code> function makes sense. It is generic in both the object type <code>T</code> and the key <code>K</code>, and the key must be one of T's keys. The return type <code>T[K]</code> is the exact type of that property:</p>`,
      examples: [
        {
          code: ts`function getProperty<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}

const book = { title: "Dune", year: 1965, inPrint: true };
const title = getProperty(book, "title");   // string
const year = getProperty(book, "year");     // number
console.log(title.toUpperCase(), year + 1);
getProperty(book, "author");                 // error: not a key of book`,
          expectError: true
        }
      ],
      tip: '<code>K extends keyof T</code> is a <b>constraint</b>: K may only be one of T\'s keys. Constraints are the subject of the next lesson.'
    },
    {
      heading: 'keyof with index signatures and arrays',
      html: `
        <p>Two surprises worth knowing:</p>
        <ul>
          <li>For a type with a string index signature, <code>keyof</code> is <code>string | number</code> (because <code>obj[1]</code> is read as <code>obj["1"]</code> in JavaScript).</li>
          <li><code>keyof</code> an array type includes <code>number</code> plus all the method names (<code>"length"</code>, <code>"push"</code>…). To get the item type, use <code>T[number]</code> instead.</li>
        </ul>`,
      examples: [
        {
          code: ts`type Dict = { [key: string]: boolean };
type DictKey = keyof Dict;            // string | number

const k1: DictKey = "any text";
const k2: DictKey = 42;

type Item = string[][number];         // string
const i: Item = "hello";
console.log(k1, k2, i);`,
          expect: 'any text 42 hello'
        }
      ]
    }
  ],
  mistakes: [
    'Confusing type-level <code>typeof x</code> (a type) with run-time <code>typeof x</code> (a string like "object").',
    'Writing <code>keyof PRICES</code> when PRICES is a value. You need <code>keyof typeof PRICES</code>.',
    'Forgetting <code>as const</code>, so <code>(typeof ROLES)[number]</code> is just <code>string</code>.',
    'Using <code>keyof</code> on an array to get item types. Use <code>T[number]</code>.'
  ],
  recap: [
    '<code>keyof T</code>: a union of T\'s property names.',
    '<code>T[K]</code>: the type of property K (also <code>T[number]</code> for array items).',
    '<code>typeof value</code> in a type position: the type of a variable.',
    'Derive types from data: <code>(typeof ARR)[number]</code>, <code>keyof typeof OBJ</code> with <code>as const</code>.',
    '<code>&lt;T, K extends keyof T&gt;(obj: T, key: K): T[K]</code> is fully type-safe property access.'
  ],
  exercises: [
    {
      id: 'kt-keys',
      title: 'Only real keys',
      instructions: `<p>Create <code>type CarKey = keyof Car</code> and change <code>describe</code> so its <code>key</code> parameter is a <code>CarKey</code>. Then passing <code>"colour"</code> becomes a type error.</p>`,
      starter: ts`type Car = { make: string; model: string; year: number };

function describe(car: Car, key: string): string {
  return key + ": " + car[key];
}`,
      hint: 'type CarKey = keyof Car; and key: CarKey. Then car[key] type-checks.',
      solution: ts`type Car = { make: string; model: string; year: number };
type CarKey = keyof Car;

function describe(car: Car, key: CarKey): string {
  return key + ": " + car[key];
}`,
      tests: ts`
// @check: CarKey is "make" | "model" | "year"
typeIs<Equal<CarKey, "make" | "model" | "year">>();
// @check: unknown keys are rejected
// @ts-expect-error
describe({ make: "a", model: "b", year: 1 }, "colour");
// @end
test('describe', () => assertEqual(describe({ make: "Fiat", model: "500", year: 1957 }, "year"), "year: 1957"));
`
    },
    {
      id: 'kt-derive',
      title: 'Derive types from data',
      instructions: `<p>Using <code>typeof</code>, <code>keyof</code> and indexed access (no typing the values out by hand!), create:</p>
        <ul><li><code>Size</code>: the union of the items of <code>SIZES</code> (<code>"S" | "M" | "L"</code>)</li><li><code>Country</code>: the keys of <code>SHIPPING</code></li><li><code>Shipping</code>: the type of <code>SHIPPING</code></li></ul>
        <p>Add <code>as const</code> where needed.</p>`,
      starter: ts`const SIZES = ["S", "M", "L"];
const SHIPPING = { uk: 4.5, fr: 6, jp: 12 };

type Size = string;
type Country = string;
type Shipping = object;`,
      hint: 'const SIZES = [...] as const; type Size = (typeof SIZES)[number]; type Country = keyof typeof SHIPPING;',
      solution: ts`const SIZES = ["S", "M", "L"] as const;
const SHIPPING = { uk: 4.5, fr: 6, jp: 12 };

type Size = (typeof SIZES)[number];
type Country = keyof typeof SHIPPING;
type Shipping = typeof SHIPPING;`,
      tests: ts`
// @check: Size is "S" | "M" | "L"
typeIs<Equal<Size, "S" | "M" | "L">>();
// @check: Country is "uk" | "fr" | "jp"
typeIs<Equal<Country, "uk" | "fr" | "jp">>();
// @check: Shipping has number values
typeIs<Equal<Shipping["jp"], number>>();
// @end
test('no hand-written unions', () => assert(!/"S"\s*\|/.test(source) && !/"uk"\s*\|/.test(source), 'Derive the types; do not type the unions by hand.'));
`
    },
    {
      id: 'kt-pluck',
      title: 'Pluck a property',
      instructions: `<p>Write <code>pluck&lt;T, K extends keyof T&gt;(items: T[], key: K): T[K][]</code> that returns that property from every item. <code>pluck(users, "name")</code> gives a <code>string[]</code>.</p>`,
      starter: ts`function pluck(items: any[], key: string): any[] {
  return items.map((item) => item[key]);
}`,
      hint: 'Copy the signature from the instructions; the body can stay the same.',
      solution: ts`function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((item) => item[key]);
}`,
      tests: ts`
const users = [{ name: "Ada", age: 36 }, { name: "Alan", age: 41 }];
// @check: pluck gives the right array type
const names = pluck(users, "name");
typeIs<Equal<typeof names, string[]>>();
const ages = pluck(users, "age");
typeIs<Equal<typeof ages, number[]>>();
// @check: unknown keys are rejected
// @ts-expect-error
pluck(users, "email");
// @end
test('pluck', () => { assertEqual(pluck(users, "name"), ["Ada", "Alan"]); assertEqual(pluck(users, "age"), [36, 41]); });
`
    }
  ],
  quiz: [
    {
      q: 'What is <code>keyof { a: number; b: string }</code>?',
      options: ['<code>number | string</code>', '<code>"a" | "b"</code>', '<code>string</code>', '<code>["a", "b"]</code>'],
      answer: 1,
      explain: 'keyof gives the property names as a union of literal types.'
    },
    {
      q: 'What is <code>User["email"]</code> in a type position?',
      options: ['The email value', 'The type of the email property', 'An error', 'The string "email"'],
      answer: 1,
      explain: 'Indexed access types read property types.'
    },
    {
      q: 'Given <code>const cfg = { port: 80 }</code>, what is <code>typeof cfg</code> in a type alias?',
      options: ['"object"', '<code>{ port: number }</code>', '<code>number</code>', '<code>any</code>'],
      answer: 1,
      explain: 'In a type position, typeof gives the variable\'s TypeScript type.'
    },
    {
      q: 'How do you get the item type of <code>const LIST = ["a", "b"] as const</code>?',
      options: ['<code>keyof LIST</code>', '<code>(typeof LIST)[number]</code>', '<code>LIST[number]</code>', '<code>typeof LIST[0]</code> only'],
      answer: 1,
      explain: 'typeof turns the value into a type; [number] reads its item type.'
    },
    {
      q: 'What does <code>K extends keyof T</code> mean?',
      options: ['K is a subclass of T', 'K must be one of T\'s keys', 'K and T are the same', 'K is optional'],
      answer: 1,
      explain: 'It constrains K to the keys of T.'
    }
  ],
  project: {
    id: 'kt-form',
    title: 'Project: A type-safe form',
    instructions: `<p>Build a tiny form state helper whose field names and value types all come from one <code>initial</code> object.</p>
      <ol>
        <li><code>const initial = { name: "", age: 0, subscribe: false };</code> and <code>type FormValues = typeof initial</code>; <code>type Field = keyof FormValues</code>.</li>
        <li><code>setField&lt;K extends Field&gt;(values: FormValues, field: K, value: FormValues[K]): FormValues</code> returns a new object. Passing a string for <code>age</code> must be a type error.</li>
        <li><code>changedFields(before: FormValues, after: FormValues): Field[]</code>: the fields whose values differ, in the order of <code>Object.keys(initial)</code>.</li>
        <li><code>validate(values: FormValues): Partial&lt;Record&lt;Field, string&gt;&gt;</code>: an object of error messages: <code>name</code> → <code>"Required"</code> when empty (after trim), <code>age</code> → <code>"Must be 18+"</code> when under 18. No entry for fields that are fine.</li>
      </ol>`,
    starter: ts`const initial = { name: "", age: 0, subscribe: false };
`,
    hint: 'Object.keys returns string[]; cast it once: const fields = Object.keys(initial) as Field[]; then filter with before[f] !== after[f].',
    solution: ts`const initial = { name: "", age: 0, subscribe: false };
type FormValues = typeof initial;
type Field = keyof FormValues;

function setField<K extends Field>(values: FormValues, field: K, value: FormValues[K]): FormValues {
  return { ...values, [field]: value };
}

function changedFields(before: FormValues, after: FormValues): Field[] {
  const fields = Object.keys(initial) as Field[];
  return fields.filter((f) => before[f] !== after[f]);
}

function validate(values: FormValues): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  if (values.name.trim() === "") errors.name = "Required";
  if (values.age < 18) errors.age = "Must be 18+";
  return errors;
}`,
    tests: ts`
// @check: Field and FormValues come from initial
typeIs<Equal<Field, "name" | "age" | "subscribe">>();
// @check: setField checks the value type
// @ts-expect-error
setField(initial, "age", "20");
setField(initial, "subscribe", true);
// @end
const v1 = setField(setField(initial, "name", "Ada"), "age", 36);
test('setField makes a new object', () => { assertEqual(v1, { name: "Ada", age: 36, subscribe: false }); assertEqual(initial.name, ""); });
test('changedFields', () => assertEqual(changedFields(initial, v1), ["name", "age"]));
test('validate', () => {
  assertEqual(validate(initial), { name: "Required", age: "Must be 18+" });
  assertEqual(validate(v1), {});
  assertEqual(validate({ name: "  ", age: 30, subscribe: true }), { name: "Required" });
});
`,
    stretch: [
      'Add an <code>email</code> field to <code>initial</code> and notice which code needs no changes at all.',
      'Write <code>resetField&lt;K extends Field&gt;(values, field: K)</code> using <code>initial[field]</code>.'
    ]
  }
});
