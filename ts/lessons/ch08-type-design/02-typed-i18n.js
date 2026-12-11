window.LESSONS.push({
  id: 'typed-i18n',
  title: 'Typed Translations (i18n)',
  summary: 'A real-world use of type-level programming: translation keys checked by the compiler, placeholders like {name} read out of the message text, other languages forced to match, nested keys as dotted paths, and typed plural rules.',
  sections: [
    {
      heading: 'The problem with string keys',
      html: `
        <p>Apps that speak several languages look up text by key: <code>t("cart.empty")</code>. With plain strings, three bugs are common and only found by users: a <b>typo</b> in a key, a <b>missing placeholder</b> value (<code>"Hello {name}"</code> shown literally), and a language file that <b>forgot</b> a key the English one has. All three can be compile errors.</p>`
    },
    {
      heading: 'Keys from the source language',
      html: `
        <p>Make one language the <b>source of truth</b>, written <code>as const</code> so each message keeps its literal text. <code>keyof typeof en</code> is then the list of valid keys, and the lookup function accepts only those.</p>`,
      examples: [
        {
          code: ts`const en = {
  title: "My shop",
  cartEmpty: "Your cart is empty"
} as const;

type Key = keyof typeof en;          // "title" | "cartEmpty"
const t = (key: Key): string => en[key];
console.log(t("cartEmpty"));`,
          expect: 'Your cart is empty'
        },
        {
          code: ts`const en = { title: "My shop", cartEmpty: "Your cart is empty" } as const;
const t = (key: keyof typeof en): string => en[key];
t("cart_empty");`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Placeholders read from the text',
      html: `
        <p>Because each message is a literal type, a template literal type can <b>parse</b> it and pull out every <code>{placeholder}</code>. A rest parameter typed as a tuple then makes the params argument required exactly when the message has placeholders, with exactly those names.</p>`,
      examples: [
        {
          code: ts`type Params<S extends string> =
  S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;
type Args<S extends string> =
  [Params<S>] extends [never] ? [] : [params: Record<Params<S>, string | number>];

const en = {
  bye: "Goodbye",
  greet: "Hello {name}",
  inbox: "{name}, you have {count} new messages"
} as const;
type Messages = typeof en;

function t<K extends keyof Messages>(key: K, ...args: Args<Messages[K]>): string {
  const params: Record<string, string | number> = args[0] ?? {};
  return en[key].replace(/\{(\w+)\}/g, (_, p: string) => String(params[p]));
}

console.log(t("bye"));
console.log(t("inbox", { name: "Ada", count: 3 }));`,
          expect: 'Goodbye\nAda, you have 3 new messages'
        },
        {
          caption: 'A forgotten placeholder value is a compile error:',
          code: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;
type Args<S extends string> = [Params<S>] extends [never] ? [] : [params: Record<Params<S>, string | number>];
const en = { inbox: "{name}, you have {count} new messages" } as const;
function t<K extends keyof typeof en>(key: K, ...args: Args<(typeof en)[K]>): string { return en[key]; }
t("inbox", { name: "Ada" });`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Other languages must match',
      html: `
        <p>The other language files should have <b>every key</b> and the <b>same placeholders</b> (the words change, the <code>{name}</code> slots do not). <code>satisfies</code> checks a whole object against a type built from the English one, while keeping its own literal types.</p>`,
      examples: [
        {
          code: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;

const en = { greet: "Hello {name}", bye: "Goodbye" } as const;

// For each key: the translation, if it has the same placeholders, otherwise never
type SameParams<M extends Record<string, string>, T extends Record<keyof M, string>> = {
  [K in keyof M]: [Params<M[K]>] extends [Params<T[K]>] ? ([Params<T[K]>] extends [Params<M[K]>] ? T[K] : never) : never;
};

const fr = { greet: "Bonjour {name}", bye: "Au revoir" } as const;
const checkedFr: SameParams<typeof en, typeof fr> = fr;
console.log(checkedFr.greet);`,
          expect: 'Bonjour {name}'
        },
        {
          caption: 'A translation with a wrong placeholder name is rejected:',
          code: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;
type SameParams<M extends Record<string, string>, T extends Record<keyof M, string>> = {
  [K in keyof M]: [Params<M[K]>] extends [Params<T[K]>] ? ([Params<T[K]>] extends [Params<M[K]>] ? T[K] : never) : never;
};
const en = { greet: "Hello {name}" } as const;
const de = { greet: "Hallo {nmae}" } as const;
const checkedDe: SameParams<typeof en, typeof de> = de;`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Nested keys as dotted paths',
      html: `
        <p>Big apps group messages: <code>{ cart: { empty: "...", total: "..." } }</code>. A recursive mapped type turns the nested object into the union of dotted paths, <code>"cart.empty" | "cart.total"</code>, and a lookup walks the path at run time.</p>`,
      examples: [
        {
          code: ts`const en = {
  nav: { home: "Home", back: "Back" },
  cart: { empty: "Your cart is empty", checkout: { pay: "Pay now" } }
} as const;

type Paths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? \`\${Prefix}\${K}\` : Paths<T[K], \`\${Prefix}\${K}.\`>;
}[keyof T & string];

type Key = Paths<typeof en>;   // "nav.home" | "nav.back" | "cart.empty" | "cart.checkout.pay"

function t(key: Key): string {
  return key.split(".").reduce<any>((node, part) => node[part], en);
}
console.log(t("cart.checkout.pay"), t("nav.back"));`,
          expect: 'Pay now Back'
        }
      ]
    },
    {
      heading: 'Plurals with Intl.PluralRules',
      html: `
        <p>"1 item", "2 items": languages have different plural forms (English has two, Polish and Arabic more). <code>Intl.PluralRules</code> picks the form for a number, and TypeScript's built-in type <code>Intl.LDMLPluralRule</code> (<code>"zero" | "one" | "two" | "few" | "many" | "other"</code>) types a table of forms. <code>other</code> is always required.</p>`,
      examples: [
        {
          code: ts`type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

function plural(locale: string, n: number, forms: PluralForms): string {
  const rule = new Intl.PluralRules(locale).select(n);
  return (forms[rule] ?? forms.other).replace("{n}", String(n));
}

const items: PluralForms = { one: "{n} item", other: "{n} items" };
console.log(plural("en", 1, items), "|", plural("en", 5, items));`,
          expect: '1 item | 5 items'
        }
      ]
    }
  ],
  mistakes: [
    'Forgetting <code>as const</code> on the source messages: the texts widen to string and placeholders cannot be read.',
    'Typing other languages as <code>Record&lt;string, string&gt;</code>, so missing keys go unnoticed.',
    'Building plurals with <code>n === 1 ? ... : ...</code>, which is wrong for many languages.',
    'Making type-level parsers so clever that error messages become unreadable. Keep them small.'
  ],
  recap: [
    'The source language object, as const, defines the valid keys.',
    'Template literal types read <code>{placeholders}</code> out of literal messages.',
    'A tuple rest parameter makes params required exactly when needed.',
    'Mapped types check that other languages have the same keys and placeholders.',
    'Use Intl.PluralRules with Intl.LDMLPluralRule for plurals.'
  ],
  exercises: [
    {
      id: 'i18n-params',
      title: 'Read the placeholders',
      instructions: `<p>Write the type <code>Params&lt;S&gt;</code>: the union of names inside <code>{...}</code> in the string type <code>S</code>, or <code>never</code> when there are none. Then write <code>fill(template, params)</code> that replaces each placeholder; its <code>params</code> parameter must be typed as <code>Record&lt;Params&lt;S&gt;, string | number&gt;</code>.</p>`,
      starter: ts`type Params<S extends string> = never;

function fill<S extends string>(template: S, params: Record<Params<S>, string | number>): string {
  return template;
}`,
      hint: 'S extends `${string}{${infer P}}${infer Rest}` ? P | Params<Rest> : never. At run time: template.replace(/\\{(\\w+)\\}/g, (_, p) => String(params[p])).',
      solution: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;

function fill<S extends string>(template: S, params: Record<Params<S>, string | number>): string {
  const values = params as Record<string, string | number>;
  return template.replace(/\{(\w+)\}/g, (_, p: string) => String(values[p]));
}`,
      tests: ts`
test('fills', () => assertEqual(fill("{a} + {b} = {c}", { a: 1, b: 2, c: 3 }), "1 + 2 = 3"));
test('none', () => assertEqual(fill("plain", {}), "plain"));
// @check: placeholder names
typeIs<Equal<Params<"Hi {name}, {n} new">, "name" | "n">>();
typeIs<Equal<Params<"none">, never>>();
// @ts-expect-error
() => { fill("Hi {name}", { nam: "x" }); };
// @end
`
    },
    {
      id: 'i18n-missing',
      title: 'Find missing translations at run time too',
      instructions: `<p>Types protect code you compile, but translation files often arrive as JSON from translators. Write <code>missingKeys(source, other)</code> that returns every dotted path that exists in <code>source</code> (nested objects of strings) but is missing or not a string in <code>other</code>, in the order they appear in <code>source</code>. Type <code>Messages</code> as a recursive type: <code>{ [key: string]: string | Messages }</code>.</p>`,
      starter: ts`function missingKeys(source: any, other: any): string[] {
  return [];
}`,
      hint: 'Recurse with a prefix: for (const [k, v] of Object.entries(source)) { const path = prefix + k; if (typeof v === "string") { if (typeof other?.[k] !== "string") out.push(path); } else out.push(...missingKeys(v, other?.[k], path + ".")); }',
      solution: ts`type Messages = { [key: string]: string | Messages };

function missingKeys(source: Messages, other: unknown, prefix = ""): string[] {
  const out: string[] = [];
  const o = (typeof other === "object" && other !== null ? other : {}) as Record<string, unknown>;
  for (const [k, v] of Object.entries(source)) {
    const path = prefix + k;
    if (typeof v === "string") {
      if (typeof o[k] !== "string") out.push(path);
    } else {
      out.push(...missingKeys(v, o[k], path + "."));
    }
  }
  return out;
}`,
      tests: ts`
const en = { title: "Shop", cart: { empty: "Empty", pay: { now: "Pay now", later: "Later" } }, bye: "Bye" };
test('finds gaps', () => assertEqual(missingKeys(en, { title: "Boutique", cart: { empty: 3, pay: { now: "Payer" } } }), ["cart.empty", "cart.pay.later", "bye"]));
test('complete', () => assertEqual(missingKeys({ a: "x" }, { a: "y", extra: "z" }), []));
test('nothing', () => assertEqual(missingKeys({ a: { b: "x" } }, null), ["a.b"]));
`
    }
  ],
  quiz: [
    { q: 'Why must the source messages be <code>as const</code>?', options: ['To freeze them at run time', 'So each message keeps its literal text type and placeholders can be read', 'To make keys optional', 'It is required for objects'], answer: 1, explain: 'Without it every message is just string.' },
    { q: 'What is <code>Params&lt;"Hi {name}, {n} new"&gt;</code>?', options: ['string', '"name" | "n"', '["name", "n"]', 'never'], answer: 1, explain: 'The recursive template literal type collects every placeholder.' },
    { q: 'How can the params argument be required only for messages with placeholders?', options: ['Overloads for each key', 'A rest parameter typed as [] or [params]', 'Optional parameter', 'It cannot'], answer: 1, explain: 'A conditional tuple decides how many arguments are allowed.' },
    { q: 'Which form must every plural table have?', options: ['one', 'two', 'other', 'many'], answer: 2, explain: 'Intl.PluralRules can always return "other".' }
  ],
  project: {
    id: 'i18n-project',
    title: 'Project: A typed translator',
    instructions: `<p>Build <code>createTranslator(messages, fallback?)</code>:</p>
      <ul>
        <li><code>messages</code> is a nested, <code>as const</code> object of strings (the source language). Keys are dotted paths (<code>Paths</code> type).</li>
        <li>It returns <code>t(key, ...args)</code>: <code>args</code> is <code>[]</code> when the message has no placeholders, otherwise <code>[params]</code> with exactly its placeholder names.</li>
        <li>Optional <code>fallback</code>: a function called with the key when a value is missing at run time (for translations loaded later); <code>t</code> returns its result.</li>
        <li>Placeholders whose value is a number are formatted with <code>toLocaleString("en-US")</code> (so 1200 becomes <code>"1,200"</code>).</li>
      </ul>`,
    starter: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;
type Paths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? \`\${Prefix}\${K}\` : Paths<T[K], \`\${Prefix}\${K}.\`>;
}[keyof T & string];
`,
    hint: 'type At<T, P extends string> = P extends `${infer H}.${infer R}` ? (H extends keyof T ? At<T[H], R> : never) : P extends keyof T ? T[P] : never. Then Args<At<M, K> & string>.',
    solution: ts`type Params<S extends string> = S extends \`\${string}{\${infer P}}\${infer Rest}\` ? P | Params<Rest> : never;
type Paths<T, Prefix extends string = ""> = {
  [K in keyof T & string]: T[K] extends string ? \`\${Prefix}\${K}\` : Paths<T[K], \`\${Prefix}\${K}.\`>;
}[keyof T & string];

type At<T, P extends string> =
  P extends \`\${infer H}.\${infer R}\` ? (H extends keyof T ? At<T[H], R> : never) : P extends keyof T ? T[P] : never;

type Args<S extends string> = [Params<S>] extends [never] ? [] : [params: Record<Params<S>, string | number>];

function createTranslator<M extends object>(messages: M, fallback?: (key: string) => string) {
  return function t<K extends Paths<M>>(key: K, ...args: Args<At<M, K> & string>): string {
    const value = (key as string).split(".").reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], messages);
    if (typeof value !== "string") return fallback ? fallback(key) : key;
    const params: Record<string, string | number> = args[0] ?? {};
    return value.replace(/\{(\w+)\}/g, (_, p: string) => {
      const v = params[p];
      return typeof v === "number" ? v.toLocaleString("en-US") : String(v);
    });
  };
}`,
    tests: ts`
const en = {
  title: "Shop",
  cart: { items: "{count} items in your cart", total: "Total: {amount} {currency}" }
} as const;
const t = createTranslator(en, (k) => "[" + k + "]");
test('plain', () => assertEqual(t("title"), "Shop"));
test('params and numbers', () => assertEqual(t("cart.total", { amount: 1200, currency: "EUR" }), "Total: 1,200 EUR"));
test('fallback', () => {
  const partial = { a: { b: "x" } } as { a: { b: "x"; c: "y" } };
  assertEqual(createTranslator(partial, (k) => "?" + k)("a.c"), "?a.c");
});
// @check: keys and params are checked
// @ts-expect-error
() => { t("cart.missing"); };
// @ts-expect-error
() => { t("cart.items"); };
// @ts-expect-error
() => { t("cart.items", { cnt: 2 }); };
// @ts-expect-error
() => { t("title", { x: 1 }); };
// @end
`
  }
});
