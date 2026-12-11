window.LESSONS.push({
  id: 'component-props',
  title: 'Typing UI Components',
  summary: 'The prop patterns behind React, Vue and Svelte components, shown with plain functions: variants as unions, props that depend on each other, generic components like List<T>, extracting props from a component, and polymorphic "as" props.',
  sections: [
    {
      heading: 'A component is a function of its props',
      html: `
        <p>React, Preact, Solid, Vue and Svelte all describe UI as <b>components</b>: functions (or classes) that take a <b>props</b> object and return UI. The typing ideas are the same in every framework, so this lesson uses tiny components that return HTML strings. In React with TSX, <code>&lt;Button size="lg" /&gt;</code> is checked exactly like <code>Button({ size: "lg" })</code> here.</p>`,
      examples: [
        {
          code: ts`interface BadgeProps {
  text: string;
  tone?: "neutral" | "good" | "bad";      // a union of allowed variants
}

function Badge({ text, tone = "neutral" }: BadgeProps): string {
  return '<span class="badge ' + tone + '">' + text + "</span>";
}

console.log(Badge({ text: "New" }));
console.log(Badge({ text: "Paid", tone: "good" }));`,
          expect: '<span class="badge neutral">New</span>\n<span class="badge good">Paid</span>'
        },
        {
          code: ts`interface BadgeProps { text: string; tone?: "neutral" | "good" | "bad" }
declare function Badge(props: BadgeProps): string;
Badge({ text: "Paid", tone: "green" });`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Props that depend on each other',
      html: `
        <p>A button that can also be a link: when <code>href</code> is given it renders an <code>&lt;a&gt;</code>, and <code>onClick</code> makes no sense; without <code>href</code> it needs <code>onClick</code>. Two optional props allow both and neither. A union of prop shapes, with <code>?: never</code> to forbid the other side's props, describes exactly the valid combinations.</p>`,
      examples: [
        {
          code: ts`type ButtonProps = { label: string } & (
  | { href: string; onClick?: never }
  | { onClick: () => void; href?: never }
);

function Button(props: ButtonProps): string {
  if (props.href !== undefined) return '<a href="' + props.href + '">' + props.label + "</a>";
  return "<button>" + props.label + "</button>";
}

console.log(Button({ label: "Docs", href: "/docs" }));
console.log(Button({ label: "Save", onClick: () => {} }));`,
          expect: '<a href="/docs">Docs</a>\n<button>Save</button>'
        },
        {
          caption: 'Both at once is rejected, and so is neither:',
          code: ts`type ButtonProps = { label: string } & ({ href: string; onClick?: never } | { onClick: () => void; href?: never });
declare function Button(props: ButtonProps): string;
Button({ label: "Both", href: "/x", onClick: () => {} });
Button({ label: "Neither" });`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Generic components',
      html: `
        <p>A list, table or select works for <b>any</b> item type, but its callbacks should know which one. Make the component generic: <code>List&lt;T&gt;</code> takes <code>items: T[]</code> and <code>render: (item: T) =&gt; string</code>, and T is inferred from the items. In TSX you write <code>&lt;List items={users} render={(u) =&gt; u.name} /&gt;</code> and <code>u</code> is a User.</p>`,
      examples: [
        {
          code: ts`interface ListProps<T> {
  items: readonly T[];
  render: (item: T, index: number) => string;
  getKey: (item: T) => string | number;
  empty?: string;
}

function List<T>({ items, render, getKey, empty = "Nothing here" }: ListProps<T>): string {
  if (items.length === 0) return "<p>" + empty + "</p>";
  return "<ul>" + items.map((it, i) => '<li key="' + getKey(it) + '">' + render(it, i) + "</li>").join("") + "</ul>";
}

const users = [{ id: 7, name: "Ada" }, { id: 9, name: "Linus" }];
console.log(List({ items: users, getKey: (u) => u.id, render: (u) => u.name.toUpperCase() }));
console.log(List({ items: [] as string[], getKey: (s) => s, render: (s) => s }));`,
          expect: '<ul><li key="7">ADA</li><li key="9">LINUS</li></ul>\n<p>Nothing here</p>'
        }
      ]
    },
    {
      heading: 'Reusing and extending props',
      html: `
        <p>Components are built from other components, so their props are too. <code>Parameters&lt;typeof Badge&gt;[0]</code> extracts a component's props (React's <code>ComponentProps&lt;typeof X&gt;</code> does the same). <code>Omit</code> removes the props your wrapper sets itself, and an intersection adds new ones.</p>`,
      examples: [
        {
          code: ts`function Badge(props: { text: string; tone?: "neutral" | "good" | "bad"; title?: string }): string {
  return '<span class="' + (props.tone ?? "neutral") + '" title="' + (props.title ?? "") + '">' + props.text + "</span>";
}

type BadgeProps = Parameters<typeof Badge>[0];

// A StatusBadge chooses text and tone itself, from a status
type StatusBadgeProps = Omit<BadgeProps, "text" | "tone"> & { status: "paid" | "overdue" };

function StatusBadge({ status, ...rest }: StatusBadgeProps): string {
  return Badge({ ...rest, text: status, tone: status === "paid" ? "good" : "bad" });
}
console.log(StatusBadge({ status: "overdue", title: "3 days late" }));`,
          expect: '<span class="bad" title="3 days late">overdue</span>'
        }
      ]
    },
    {
      heading: 'Polymorphic "as" props',
      html: `
        <p>Design systems often let you choose the HTML element a component renders: <code>&lt;Text as="h1"&gt;</code> or <code>&lt;Text as="label" htmlFor="x"&gt;</code>. The allowed extra attributes depend on the element. A generic over the tag name, with a map from tag to its attributes, types it. (In React the map is <code>JSX.IntrinsicElements</code>; here a small hand-written one.)</p>`,
      examples: [
        {
          code: ts`interface Attrs {
  p: {};
  h1: { id?: string };
  label: { htmlFor: string };
  a: { href: string; target?: "_blank" };
}

type TextProps<Tag extends keyof Attrs> = { as: Tag; text: string } & Attrs[Tag];

function Text<Tag extends keyof Attrs>(props: TextProps<Tag>): string {
  const { as, text, ...attrs } = props;
  const list = Object.entries(attrs).map(([k, v]) => " " + (k === "htmlFor" ? "for" : k) + '="' + v + '"').join("");
  return "<" + as + list + ">" + text + "</" + as + ">";
}

console.log(Text({ as: "label", text: "Email", htmlFor: "email" }));
console.log(Text({ as: "a", text: "Docs", href: "/docs" }));`,
          expect: '<label for="email">Email</label>\n<a href="/docs">Docs</a>'
        },
        {
          caption: 'A label without htmlFor, or an href on a paragraph, is caught:',
          code: ts`interface Attrs { p: {}; label: { htmlFor: string } }
type TextProps<Tag extends keyof Attrs> = { as: Tag; text: string } & Attrs[Tag];
declare function Text<Tag extends keyof Attrs>(props: TextProps<Tag>): string;
Text({ as: "label", text: "Email" });`,
          expectError: true
        }
      ]
    }
  ],
  mistakes: [
    'Typing variants as <code>string</code> instead of a union of allowed values.',
    'Two optional props where exactly one is required. Use a union with <code>?: never</code>.',
    'Typing list items as <code>any</code> instead of making the component generic.',
    'Copying another component\'s props by hand instead of extracting them with Parameters or ComponentProps.'
  ],
  recap: [
    'A component is a function of a props object; the same typing works in every framework.',
    'Unions with <code>?: never</code> describe props that exclude each other.',
    'Generic components infer T from their data, so callbacks are typed.',
    'Parameters / ComponentProps, Omit and intersections reuse props.',
    'A generic tag parameter types polymorphic "as" props.'
  ],
  exercises: [
    {
      id: 'cp-avatar',
      title: 'Image or initials',
      instructions: `<p>Type <code>AvatarProps</code> so an avatar has <code>size: "sm" | "md" | "lg"</code> and <b>either</b> <code>src</code> plus <code>alt</code> (both strings) <b>or</b> <code>initials</code> (a string), never both. <code>Avatar</code> returns <code>'&lt;img class="SIZE" src="SRC" alt="ALT"&gt;'</code> or <code>'&lt;span class="SIZE"&gt;INITIALS&lt;/span&gt;'</code>.</p>`,
      starter: ts`interface AvatarProps {
  size: string;
  src?: string;
  alt?: string;
  initials?: string;
}

function Avatar(props: AvatarProps): string {
  return "";
}`,
      hint: 'type AvatarProps = { size: "sm" | "md" | "lg" } & ({ src: string; alt: string; initials?: never } | { initials: string; src?: never; alt?: never });',
      solution: ts`type AvatarProps = { size: "sm" | "md" | "lg" } & (
  | { src: string; alt: string; initials?: never }
  | { initials: string; src?: never; alt?: never }
);

function Avatar(props: AvatarProps): string {
  if (props.src !== undefined) return '<img class="' + props.size + '" src="' + props.src + '" alt="' + props.alt + '">';
  return '<span class="' + props.size + '">' + props.initials + "</span>";
}`,
      tests: ts`
test('image', () => assertEqual(Avatar({ size: "md", src: "/a.png", alt: "Ada" }), '<img class="md" src="/a.png" alt="Ada">'));
test('initials', () => assertEqual(Avatar({ size: "sm", initials: "AL" }), '<span class="sm">AL</span>'));
// @check: invalid combinations
// @ts-expect-error
() => { Avatar({ size: "sm", src: "/a.png" }); };
// @ts-expect-error
() => { Avatar({ size: "sm", src: "/a.png", alt: "x", initials: "AL" }); };
// @ts-expect-error
() => { Avatar({ size: "xl", initials: "AL" }); };
// @end
`
    },
    {
      id: 'cp-select',
      title: 'A generic Select',
      instructions: `<p>Write a generic <code>Select&lt;T&gt;</code> component with props <code>options: readonly T[]</code>, <code>value: T</code>, <code>label: (option: T) =&gt; string</code> and <code>id: (option: T) =&gt; string</code>. It returns <code>'&lt;select&gt;'</code> + one <code>'&lt;option value="ID"&gt;LABEL&lt;/option&gt;'</code> per option (add <code>' selected'</code> after the value attribute for the option whose id equals the id of <code>value</code>) + <code>'&lt;/select&gt;'</code>.</p>`,
      starter: ts`function Select(props: any): string {
  return "";
}`,
      hint: 'interface SelectProps<T> { options: readonly T[]; value: T; label: (o: T) => string; id: (o: T) => string } and function Select<T>(props: SelectProps<T>).',
      solution: ts`interface SelectProps<T> {
  options: readonly T[];
  value: T;
  label: (option: T) => string;
  id: (option: T) => string;
}

function Select<T>({ options, value, label, id }: SelectProps<T>): string {
  const chosen = id(value);
  return "<select>" + options.map((o) => '<option value="' + id(o) + '"' + (id(o) === chosen ? " selected" : "") + ">" + label(o) + "</option>").join("") + "</select>";
}`,
      tests: ts`
const plans = [{ code: "free", price: 0 }, { code: "pro", price: 9 }] as const;
test('renders', () => assertEqual(
  Select({ options: plans, value: plans[1], id: (p) => p.code, label: (p) => p.code + " $" + p.price }),
  '<select><option value="free">free $0</option><option value="pro" selected>pro $9</option></select>'
));
// @check: callbacks know the option type
// @ts-expect-error
() => { Select({ options: [1, 2], value: 1, id: (n) => n, label: String }); };
// @ts-expect-error
() => { Select({ options: ["a", "b"], value: 3, id: (s) => s, label: (s) => s }); };
// @end
`
    }
  ],
  quiz: [
    { q: 'How do you say "either href or onClick, not both"?', options: ['Two optional props', 'A union where each side forbids the other with ?: never', 'Overloads', 'A boolean prop'], answer: 1, explain: 'Each union member allows only its own props.' },
    { q: 'Why make a List component generic?', options: ['Speed', 'So render and getKey know the item type', 'To allow any props', 'It is required in React'], answer: 1, explain: 'T is inferred from items and flows into the callbacks.' },
    { q: 'How do you get the props type of an existing component function?', options: ['typeof Comp', 'Parameters&lt;typeof Comp&gt;[0]', 'ReturnType&lt;typeof Comp&gt;', 'keyof Comp'], answer: 1, explain: 'React offers ComponentProps&lt;typeof Comp&gt; for the same thing.' },
    { q: 'In <code>Text&lt;Tag extends keyof Attrs&gt;</code>, what decides which extra props are allowed?', options: ['The text', 'Attrs[Tag], the attributes of the chosen tag', 'Nothing', 'The return type'], answer: 1, explain: 'The tag is inferred from as, then its attributes are required.' }
  ],
  project: {
    id: 'cp-project',
    title: 'Project: A typed data table',
    instructions: `<p>Build a generic <code>Table&lt;Row&gt;</code> component:</p>
      <ul>
        <li>Props: <code>rows: readonly Row[]</code>, <code>columns</code> and optional <code>sortBy</code>.</li>
        <li>A column is <code>{ key: K; header: string; format?: (value: Row[K], row: Row) =&gt; string }</code> where <code>K</code> is a key of Row. The <code>format</code> callback must receive the type of <b>that</b> column's value (use a mapped type over the keys to build the union of column types).</li>
        <li><code>sortBy</code> is <code>{ key: keyof Row; dir: "asc" | "desc" }</code>; sort numbers and strings.</li>
        <li>Output: <code>"&lt;table&gt;&lt;tr&gt;&lt;th&gt;H1&lt;/th&gt;...&lt;/tr&gt;&lt;tr&gt;&lt;td&gt;V&lt;/td&gt;...&lt;/tr&gt;...&lt;/table&gt;"</code>. Without <code>format</code>, use <code>String(value)</code>.</li>
      </ul>`,
    starter: ts`type Column<Row> = { key: keyof Row; header: string; format?: (value: any, row: Row) => string };
`,
    hint: 'type Column<Row> = { [K in keyof Row]: { key: K; header: string; format?: (value: Row[K], row: Row) => string } }[keyof Row]. In the body, call format as (c.format as (v: unknown, r: Row) => string).',
    solution: ts`type Column<Row> = {
  [K in keyof Row]: { key: K; header: string; format?: (value: Row[K], row: Row) => string };
}[keyof Row];

interface TableProps<Row> {
  rows: readonly Row[];
  columns: Column<Row>[];
  sortBy?: { key: keyof Row; dir: "asc" | "desc" };
}

function Table<Row>({ rows, columns, sortBy }: TableProps<Row>): string {
  let list = [...rows];
  if (sortBy) {
    const sign = sortBy.dir === "asc" ? 1 : -1;
    list.sort((a, b) => (a[sortBy.key] < b[sortBy.key] ? -sign : a[sortBy.key] > b[sortBy.key] ? sign : 0));
  }
  const head = "<tr>" + columns.map((c) => "<th>" + c.header + "</th>").join("") + "</tr>";
  const body = list.map((row) => "<tr>" + columns.map((c) => {
    const value = row[c.key];
    const text = c.format ? (c.format as (v: unknown, r: Row) => string)(value, row) : String(value);
    return "<td>" + text + "</td>";
  }).join("") + "</tr>").join("");
  return "<table>" + head + body + "</table>";
}`,
    tests: ts`
const people = [
  { name: "Ada", age: 36, joined: new Date(Date.UTC(2020, 0, 5)) },
  { name: "Bo", age: 19, joined: new Date(Date.UTC(2023, 5, 1)) }
];
const html = Table({
  rows: people,
  sortBy: { key: "age", dir: "asc" },
  columns: [
    { key: "name", header: "Name" },
    { key: "age", header: "Age", format: (a) => a.toFixed(0) + "y" },
    { key: "joined", header: "Joined", format: (d) => d.toISOString().slice(0, 10) }
  ]
});
test('renders sorted', () => assertEqual(html, "<table><tr><th>Name</th><th>Age</th><th>Joined</th></tr><tr><td>Bo</td><td>19y</td><td>2023-06-01</td></tr><tr><td>Ada</td><td>36y</td><td>2020-01-05</td></tr></table>"));
test('desc', () => assert(Table({ rows: people, columns: [{ key: "name", header: "N" }], sortBy: { key: "name", dir: "desc" } }).indexOf("Bo") < Table({ rows: people, columns: [{ key: "name", header: "N" }], sortBy: { key: "name", dir: "desc" } }).indexOf("Ada")));
// @check: each format gets its own column type
// @ts-expect-error
() => { Table({ rows: people, columns: [{ key: "age", header: "Age", format: (a) => a.toUpperCase() }] }); };
// @ts-expect-error
() => { Table({ rows: people, columns: [{ key: "email", header: "Email" }] }); };
// @end
`
  }
});
