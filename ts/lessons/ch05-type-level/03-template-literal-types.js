window.LESSONS.push({
  id: 'template-literal-types',
  title: 'Template Literal Types',
  summary: 'Build and pull apart string types with the same backtick syntax as template strings: combine unions, change case, parse strings with infer.',
  sections: [
    {
      heading: 'Template strings, but for types',
      html: `
        <p>You know template strings at run time: <code>\`Hello \${name}\`</code>. TypeScript has the same syntax at the <b>type</b> level. Insert a type into the string and you get a new string literal type:</p>
        <pre>type Greeting = \`Hello \${"world"}\`;     // "Hello world"</pre>
        <p>The fun begins with unions: every combination is produced.</p>`,
      examples: [
        {
          code: ts`type Size = "sm" | "md" | "lg";
type Color = "red" | "blue";
type ClassName = \`btn-\${Size}-\${Color}\`;   // 6 combinations

const ok: ClassName = "btn-md-blue";
console.log(ok);
const bad: ClassName = "btn-xl-red";          // error: "xl" is not a Size`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Patterns with string and number',
      html: `
        <p>You can insert wide types too: <code>\`\${number}px\`</code> means "any number followed by px". This describes string formats that plain <code>string</code> cannot:</p>`,
      examples: [
        {
          code: ts`type Px = \`\${number}px\`;
type Id = \`user_\${string}\`;
type Version = \`v\${number}.\${number}.\${number}\`;

function setWidth(w: Px): string { return "width: " + w; }

const id: Id = "user_ada";
const v: Version = "v6.0.3";
console.log(setWidth("120px"), id, v);
setWidth("120");          // error: missing "px"`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Changing case',
      html: `
        <p>Four built-in types change the case of string literal types: <code>Uppercase</code>, <code>Lowercase</code>, <code>Capitalize</code>, <code>Uncapitalize</code>. Together with mapped types they generate names:</p>`,
      examples: [
        {
          code: ts`type Events = "click" | "focus" | "blur";
type HandlerName = \`on\${Capitalize<Events>}\`;     // "onClick" | "onFocus" | "onBlur"
type Const = Uppercase<"max_size">;                  // "MAX_SIZE"

type Props = { [E in Events as \`on\${Capitalize<E>}\`]?: () => void };

const props: Props = { onClick: () => console.log("clicked") };
const name: HandlerName = "onBlur";
const c: Const = "MAX_SIZE";
props.onClick?.();
console.log(name, c);`,
          expect: 'clicked\nonBlur MAX_SIZE'
        }
      ]
    },
    {
      heading: 'Parsing strings with infer',
      html: `
        <p>Inside a conditional type, a template pattern with <code>infer</code> <b>takes a string apart</b>. TypeScript matches the fixed text and captures the rest:</p>
        <pre>type After&lt;S&gt; = S extends \`\${string}:\${infer Rest}\` ? Rest : never;
After&lt;"user:42"&gt;   // "42"</pre>
        <p>When two <code>infer</code>s are next to each other, the first one captures as <b>little</b> as possible (one character), and the last one gets the rest.</p>`,
      examples: [
        {
          code: ts`type Split<S extends string> = S extends \`\${infer Head}.\${infer Tail}\` ? [Head, Tail] : [S];
type FirstChar<S extends string> = S extends \`\${infer C}\${string}\` ? C : never;
type Trim<S extends string> = S extends \` \${infer R}\` ? Trim<R> : S extends \`\${infer L} \` ? Trim<L> : S;

const s: Split<"user.name"> = ["user", "name"];
const f: FirstChar<"TypeScript"> = "T";
const t: Trim<"   hi  "> = "hi";
console.log(s, f, t);`,
          expect: "[ 'user', 'name' ] T hi"
        }
      ],
      tip: '<code>Trim</code> calls itself. Recursive types are the topic of the next lesson.'
    },
    {
      heading: 'Real use: typed routes',
      html: `
        <p>Web frameworks use this to read parameters out of route strings, so <code>"/users/:id/posts/:postId"</code> gives you <code>{ id: string; postId: string }</code> automatically:</p>`,
      examples: [
        {
          code: ts`type Params<Path extends string> =
  Path extends \`\${string}:\${infer Param}/\${infer Rest}\`
    ? { [K in Param | keyof Params<Rest>]: string }
    : Path extends \`\${string}:\${infer Param}\`
      ? { [K in Param]: string }
      : {};

function link<P extends string>(path: P, params: Params<P>): string {
  return path.replace(/:(\w+)/g, (_, key: string) => (params as Record<string, string>)[key]);
}

console.log(link("/users/:id/posts/:postId", { id: "7", postId: "99" }));
console.log(link("/about", {}));
link("/users/:id", { userId: "7" });     // error: needs id`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Dotted paths',
      html: `
        <p>Another popular pattern: every "path" into a nested object, like <code>"address.city"</code>. It combines mapped types, template literals and recursion:</p>`,
      examples: [
        {
          code: ts`type Paths<T> = {
  [K in keyof T & string]: T[K] extends object ? K | \`\${K}.\${Paths<T[K]>}\` : K;
}[keyof T & string];

type Settings = { theme: string; editor: { fontSize: number; tabs: { width: number } } };
type SettingPath = Paths<Settings>;
// "theme" | "editor" | "editor.fontSize" | "editor.tabs" | "editor.tabs.width"

const p: SettingPath = "editor.tabs.width";
console.log(p);`,
          expect: 'editor.tabs.width'
        }
      ]
    }
  ],
  mistakes: [
    'Creating huge unions by accident: three unions of 10 members make 1000 combinations. TypeScript stops at 100,000.',
    'Forgetting <code>string &amp;</code> when keys may be numbers or symbols.',
    'Expecting <code>`${number}`</code> to accept <code>"abc"</code>. It only accepts strings that parse as numbers.',
    'Thinking these types check strings at run time. They only check what TypeScript can see; data from outside still needs validation.'
  ],
  recap: [
    '<code>`a-${X}`</code> builds string literal types; unions multiply.',
    'Wide placeholders (<code>${number}</code>, <code>${string}</code>) describe formats.',
    'Uppercase, Lowercase, Capitalize, Uncapitalize change case.',
    'With infer, template patterns parse strings: routes, dotted paths, splitting.'
  ],
  exercises: [
    {
      id: 'tl-css',
      title: 'CSS units',
      instructions: `<p>Write <code>type CssLength</code> that accepts a number followed by <code>px</code>, <code>rem</code> or <code>%</code> (like <code>"10px"</code>, <code>"1.5rem"</code>, <code>"50%"</code>), and the string <code>"auto"</code>. Then type <code>setMargin</code> with it.</p>`,
      starter: ts`type CssLength = string;

function setMargin(value: CssLength): string {
  return "margin: " + value;
}`,
      hint: 'type Unit = "px" | "rem" | "%"; type CssLength = `${number}${Unit}` | "auto";',
      solution: ts`type Unit = "px" | "rem" | "%";
type CssLength = \`\${number}\${Unit}\` | "auto";

function setMargin(value: CssLength): string {
  return "margin: " + value;
}`,
      tests: ts`
// @check: valid lengths
setMargin("10px"); setMargin("1.5rem"); setMargin("50%"); setMargin("auto");
// @check: invalid lengths are rejected
() => {
  // @ts-expect-error
  setMargin("10");
  // @ts-expect-error
  setMargin("wide");
  // @ts-expect-error
  setMargin("10em");
};
// @end
test('setMargin', () => assertEqual(setMargin("2rem"), "margin: 2rem"));
`
    },
    {
      id: 'tl-handlers',
      title: 'Handler names',
      instructions: `<p>Write <code>type Handlers&lt;T&gt;</code>: for each key of T, an optional property <code>on</code> + capitalized key + <code>Change</code>, a function taking the new value. <code>Handlers&lt;{ name: string }&gt;</code> is <code>{ onNameChange?: (value: string) =&gt; void }</code>.</p>`,
      starter: ts`type Handlers<T> = {};`,
      hint: '{ [K in keyof T as `on${Capitalize<string & K>}Change`]?: (value: T[K]) => void }',
      solution: ts`type Handlers<T> = { [K in keyof T as \`on\${Capitalize<string & K>}Change\`]?: (value: T[K]) => void };`,
      tests: ts`
// @check: Handlers
typeIs<Equal<Handlers<{ name: string; age: number }>, { onNameChange?: (value: string) => void; onAgeChange?: (value: number) => void }>>();
// @end
`
    },
    {
      id: 'tl-split',
      title: 'Split a string type',
      instructions: `<p>Write <code>type SplitBy&lt;S extends string, D extends string&gt;</code> that splits S at every D into a tuple. <code>SplitBy&lt;"a,b,c", ","&gt;</code> is <code>["a", "b", "c"]</code>. An empty string gives <code>[""]</code>.</p>`,
      starter: ts`type SplitBy<S extends string, D extends string> = [S];`,
      hint: 'S extends `${infer Head}${D}${infer Rest}` ? [Head, ...SplitBy<Rest, D>] : [S]',
      solution: ts`type SplitBy<S extends string, D extends string> = S extends \`\${infer Head}\${D}\${infer Rest}\` ? [Head, ...SplitBy<Rest, D>] : [S];`,
      tests: ts`
// @check: splits on commas
typeIs<Equal<SplitBy<"a,b,c", ",">, ["a", "b", "c"]>>();
// @check: other delimiters
typeIs<Equal<SplitBy<"2026-12-10", "-">, ["2026", "12", "10"]>>();
// @check: no delimiter
typeIs<Equal<SplitBy<"abc", ",">, ["abc"]>>();
typeIs<Equal<SplitBy<"", ",">, [""]>>();
// @end
`
    }
  ],
  quiz: [
    {
      q: 'How many members does <code>`${"a" | "b"}-${"x" | "y" | "z"}`</code> have?',
      options: ['2', '5', '6', '1'],
      answer: 2,
      explain: 'Every combination: 2 × 3 = 6.'
    },
    {
      q: 'Which string fits <code>`${number}px`</code>?',
      options: ['"px"', '"ten px"', '"12.5px"', '"12"'],
      answer: 2,
      explain: 'The part before px must be a valid number.'
    },
    {
      q: 'What is <code>Capitalize&lt;"hello"&gt;</code>?',
      options: ['"HELLO"', '"Hello"', '"hello"', 'string'],
      answer: 1,
      explain: 'Capitalize upper-cases the first character only.'
    },
    {
      q: 'What does <code>S extends `${infer A}:${infer B}` ? A : never</code> give for <code>"key:value"</code>?',
      options: ['"value"', '"key"', '"key:value"', 'never'],
      answer: 1,
      explain: 'A captures the text before the first colon.'
    }
  ],
  project: {
    id: 'tl-i18n',
    title: 'Project: Type-safe translations',
    instructions: `<p>Messages can contain placeholders like <code>{name}</code>. Make TypeScript know which values each message needs.</p>
      <ol>
        <li><code>const messages = { welcome: "Hello {name}!", cart: "{count} items, total {total}", bye: "Goodbye" } as const;</code></li>
        <li><code>type Placeholders&lt;S extends string&gt;</code>: the union of names inside braces (<code>never</code> when none).</li>
        <li><code>type MessageKey = keyof typeof messages</code>.</li>
        <li><code>t&lt;K extends MessageKey&gt;(key: K, values: Record&lt;Placeholders&lt;(typeof messages)[K]&gt;, string | number&gt;): string</code> that fills in the placeholders.</li>
      </ol>
      <p><code>t("welcome", { name: "Ada" })</code> gives <code>"Hello Ada!"</code>; leaving out <code>name</code> is a type error.</p>`,
    starter: ts`const messages = { welcome: "Hello {name}!", cart: "{count} items, total {total}", bye: "Goodbye" } as const;
`,
    hint: 'type Placeholders<S> = S extends `${string}{${infer Name}}${infer Rest}` ? Name | Placeholders<Rest> : never. In t, use replace(/\\{(\\w+)\\}/g, ...).',
    solution: ts`const messages = { welcome: "Hello {name}!", cart: "{count} items, total {total}", bye: "Goodbye" } as const;

type Placeholders<S extends string> = S extends \`\${string}{\${infer Name}}\${infer Rest}\` ? Name | Placeholders<Rest> : never;
type MessageKey = keyof typeof messages;

function t<K extends MessageKey>(key: K, values: Record<Placeholders<(typeof messages)[K]>, string | number>): string {
  const vals = values as Record<string, string | number>;
  return messages[key].replace(/\{(\w+)\}/g, (_, name: string) => String(vals[name]));
}`,
    tests: ts`
// @check: Placeholders
typeIs<Equal<Placeholders<"Hello {name}!">, "name">>();
typeIs<Equal<Placeholders<"{count} items, total {total}">, "count" | "total">>();
typeIs<Equal<Placeholders<"Goodbye">, never>>();
// @check: t needs the right values
() => {
  // @ts-expect-error
  t("welcome", {});
  // @ts-expect-error
  t("cart", { count: 1 });
  // @ts-expect-error
  t("missing", {});
};
// @end
test('t', () => {
  assertEqual(t("welcome", { name: "Ada" }), "Hello Ada!");
  assertEqual(t("cart", { count: 3, total: "$9" }), "3 items, total $9");
  assertEqual(t("bye", {}), "Goodbye");
});
`,
    stretch: [
      'Support typed placeholders like <code>{count:number}</code> so count must be a number.',
      'Add a second language and make TypeScript check it has the same keys and placeholders.'
    ]
  }
});
