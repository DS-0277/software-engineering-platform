window.LESSONS.push({
  id: 'capstone-router',
  title: 'Capstone 3: A Type-Safe Router',
  summary: 'Build a client-side router where route parameters are read from the route strings by the type system: typed links, typed handlers, query parsing, 404s and guards, then wire it to a real page.',
  sections: [
    {
      heading: 'The goal',
      html: `
        <p>A <b>router</b> maps URLs like <code>/users/42/posts/7</code> to code. Typical bugs: a link to a route that does not exist, a handler reading <code>params.userId</code> when the route says <code>:id</code>, or a number parameter used as a string. In this capstone the route <b>strings themselves</b> become the types (TanStack Router and Hono work this way):</p>
        <pre>const router = createRouter({
  "/": () =&gt; "Home",
  "/users/:id": ({ id }) =&gt; "User " + id,          // id: string, known from the path
});
router.link("/users/:id", { id: "42" });          // "/users/42"
router.link("/user/:id", { id: "42" });           // error: no such route</pre>`
    },
    {
      heading: 'Params from a path, at the type level',
      html: `
        <p>The heart of it is a recursive template literal type (Chapter 5) that collects every <code>:name</code> segment:</p>`,
      examples: [
        {
          code: ts`type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<\`/\${Rest}\`> :
  P extends \`\${string}:\${infer Name}\` ? Name :
  never;
type Params<P extends string> = { [K in ParamNames<P>]: string };

type A = Params<"/users/:id/posts/:postId">;   // { id: string; postId: string }
type B = Params<"/about">;                      // {}

const a: A = { id: "1", postId: "7" };
const b: B = {};
console.log(Object.keys(a), Object.keys(b));`,
          expect: "[ 'id', 'postId' ] []"
        }
      ]
    },
    {
      heading: 'Matching at run time',
      html: `
        <p>The run-time side splits the pattern and the URL into segments and compares them one by one. A <code>:name</code> segment matches anything and records the value (decoded). It returns <code>null</code> when the route does not match.</p>`,
      examples: [
        {
          code: ts`function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split("/").filter(Boolean);
  const u = path.split("/").filter(Boolean);
  if (p.length !== u.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    const seg = p[i]!, val = u[i]!;
    if (seg.startsWith(":")) params[seg.slice(1)] = decodeURIComponent(val);
    else if (seg !== val) return null;
  }
  return params;
}

console.log(match("/users/:id", "/users/42"));
console.log(match("/users/:id", "/users/42/edit"));
console.log(match("/tags/:tag", "/tags/type%20script"));`,
          expect: "{ id: '42' }\nnull\n{ tag: 'type script' }"
        }
      ]
    },
    {
      heading: 'Putting it in a page',
      html: `
        <p>In the browser, a router listens to the URL (here the part after <code>#</code>) and renders the matching view. This preview wires a tiny router to real links. Press Run, then click the links.</p>`,
      examples: [
        {
          preview: true,
          html: `<nav><a href="#/">Home</a> · <a href="#/users/1">Ada</a> · <a href="#/users/2">Alan</a> · <a href="#/nope">Broken</a></nav>
<main id="view" style="margin-top:12px;font-size:20px"></main>`,
          code: ts`const USERS: Record<string, string> = { "1": "Ada Lovelace", "2": "Alan Turing" };
const routes: [string, (p: Record<string, string>) => string][] = [
  ["/", () => "Welcome home"],
  ["/users/:id", (p) => "User: " + (USERS[p.id ?? ""] ?? "unknown")]
];

function match(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split("/").filter(Boolean), b = path.split("/").filter(Boolean);
  if (a.length !== b.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    const seg = a[i]!;
    if (seg.startsWith(":")) out[seg.slice(1)] = b[i]!;
    else if (seg !== b[i]) return null;
  }
  return out;
}

const view = document.getElementById("view")!;
function render(): void {
  const path = location.hash.slice(1) || "/";
  for (const [pattern, handler] of routes) {
    const params = match(pattern, path);
    if (params) { view.textContent = handler(params); return; }
  }
  view.textContent = "404: no page at " + path;
}
window.addEventListener("hashchange", render);
render();`
        }
      ]
    }
  ],
  mistakes: [
    'Building links by string concatenation all over the app; one typed link() function prevents broken links.',
    'Forgetting to decode (and encode) URL segments.',
    'Matching routes in the wrong order, so a general pattern hides a specific one.',
    'Treating params as numbers without converting and validating them.'
  ],
  recap: [
    'Recursive template literal types read :params out of route strings.',
    'A typed route table makes handlers and links check against the real paths.',
    'Run-time matching compares segments and decodes values.',
    'Routers render views when the URL (or hash) changes.'
  ],
  exercises: [
    {
      id: 'cr-link',
      title: 'Typed links',
      instructions: `<p>Write <code>link&lt;P extends string&gt;(pattern: P, params: Params&lt;P&gt;): string</code> that fills in each <code>:name</code> (URL-encoded). Use the given <code>Params</code> type, so missing or extra parameters are type errors.</p>`,
      starter: ts`type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<\`/\${Rest}\`> :
  P extends \`\${string}:\${infer Name}\` ? Name :
  never;
type Params<P extends string> = { [K in ParamNames<P>]: string };

function link(pattern: string, params: object): string {
  return pattern;
}`,
      hint: 'const values = params as Record<string, string>; return pattern.replace(/:(\\w+)/g, (_, name: string) => encodeURIComponent(values[name] ?? ""));',
      solution: ts`type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<\`/\${Rest}\`> :
  P extends \`\${string}:\${infer Name}\` ? Name :
  never;
type Params<P extends string> = { [K in ParamNames<P>]: string };

function link<P extends string>(pattern: P, params: Params<P>): string {
  const values = params as Record<string, string>;
  return pattern.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(values[name] ?? ""));
}`,
      tests: ts`
// @check: params must match the pattern
() => {
  // @ts-expect-error
  link("/users/:id", {});
  // @ts-expect-error
  link("/users/:id", { userId: "1" });
};
// @end
test('link', () => { assertEqual(link("/users/:id/posts/:postId", { id: "4", postId: "a b" }), "/users/4/posts/a%20b"); assertEqual(link("/about", {}), "/about"); });
`
    },
    {
      id: 'cr-query',
      title: 'Parse a query string',
      instructions: `<p>Write <code>parseQuery&lt;K extends string&gt;(search: string, keys: readonly K[]): Partial&lt;Record&lt;K, string&gt;&gt;</code> that reads only the listed keys from a query like <code>"?page=2&amp;sort=name&amp;x=1"</code> (leading "?" optional). Unknown keys are ignored, so the result type only has the keys you asked for.</p>`,
      starter: ts`function parseQuery(search: string, keys: string[]): Record<string, string> {
  return {};
}`,
      hint: 'const q = new URLSearchParams(search); const out: Partial<Record<K, string>> = {}; for (const k of keys) { const v = q.get(k); if (v !== null) out[k] = v; } return out;',
      solution: ts`function parseQuery<K extends string>(search: string, keys: readonly K[]): Partial<Record<K, string>> {
  const q = new URLSearchParams(search);
  const out: Partial<Record<K, string>> = {};
  for (const k of keys) {
    const v = q.get(k);
    if (v !== null) out[k] = v;
  }
  return out;
}`,
      tests: ts`
// @check: only the asked keys
const r = parseQuery("?page=2&sort=name&x=1", ["page", "sort", "dir"] as const);
typeIs<Equal<typeof r, Partial<Record<"page" | "sort" | "dir", string>>>>();
// @end
test('parseQuery', () => { assertEqual(r, { page: "2", sort: "name" }); assertEqual(parseQuery("q=type+script", ["q"]), { q: "type script" }); });
`
    }
  ],
  quiz: [
    {
      q: 'How does the router know that "/users/:id" has an id param at the type level?',
      options: ['From a config file', 'A recursive template literal type reads it from the string', 'It guesses', 'At run time only'],
      answer: 1,
      explain: 'infer captures the text after each colon.'
    },
    {
      q: 'Why decode URL segments?',
      options: ['To make them shorter', 'Because values like spaces arrive encoded (%20)', 'TypeScript requires it', 'It is not needed'],
      answer: 1,
      explain: 'decodeURIComponent turns "type%20script" into "type script".'
    },
    {
      q: 'What does a typed link() function prevent?',
      options: ['Slow pages', 'Links to routes that do not exist or with missing params', 'CSS bugs', 'Network errors'],
      answer: 1,
      explain: 'The pattern must be a known route and params must match.'
    }
  ],
  project: {
    id: 'cr-router',
    title: 'Project: The type-safe router',
    instructions: `<p>Build <code>createRouter</code>, generic over a route table whose keys are path patterns.</p>
      <ol>
        <li>Use the <code>Params</code> type from the lesson. <code>type Handler&lt;P extends string&gt; = (params: Params&lt;P&gt;, query: URLSearchParams) =&gt; string</code>.</li>
        <li><code>createRouter&lt;R extends Record&lt;string, unknown&gt;&gt;(routes: { [P in keyof R &amp; string]: Handler&lt;P&gt; }, options?: { notFound?: (path: string) =&gt; string; guard?: (path: string) =&gt; string | null })</code>.</li>
        <li>The router has <code>resolve(url: string): string</code>: split off the query (<code>?…</code>), run the guard first (if it returns a string, that is the result, e.g. a redirect message), then try routes <b>in order</b>; otherwise call <code>notFound</code> (default <code>"404 " + path</code>).</li>
        <li><code>link&lt;P extends keyof R &amp; string&gt;(pattern: P, params: Params&lt;P&gt;): string</code>.</li>
        <li>A handler's params must be typed from its own key, so <code>"/users/:id": (p) =&gt; p.id</code> works and <code>p.name</code> is an error.</li>
      </ol>
      <p>Tip: write <code>createRouter</code> so TypeScript can infer R from the object: the routes parameter type <code>{ [P in keyof R &amp; string]: Handler&lt;P&gt; }</code> lets TypeScript infer the keys and then check each handler against its own key.</p>`,
    starter: ts`type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<\`/\${Rest}\`> :
  P extends \`\${string}:\${infer Name}\` ? Name :
  never;
type Params<P extends string> = { [K in ParamNames<P>]: string };
`,
    hint: 'Store Object.keys(routes) to keep the order. In resolve: const [path = "/", search = ""] = url.split("?"); then for each pattern use a match() like in the lesson; call routes[pattern](params as never, new URLSearchParams(search)).',
    solution: ts`type ParamNames<P extends string> =
  P extends \`\${string}:\${infer Name}/\${infer Rest}\` ? Name | ParamNames<\`/\${Rest}\`> :
  P extends \`\${string}:\${infer Name}\` ? Name :
  never;
type Params<P extends string> = { [K in ParamNames<P>]: string };
type Handler<P extends string> = (params: Params<P>, query: URLSearchParams) => string;

function matchPath(pattern: string, path: string): Record<string, string> | null {
  const a = pattern.split("/").filter(Boolean);
  const b = path.split("/").filter(Boolean);
  if (a.length !== b.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < a.length; i++) {
    const seg = a[i] ?? "";
    const val = b[i] ?? "";
    if (seg.startsWith(":")) out[seg.slice(1)] = decodeURIComponent(val);
    else if (seg !== val) return null;
  }
  return out;
}

function createRouter<R extends Record<string, unknown>>(
  routes: { [P in keyof R & string]: Handler<P> },
  options: { notFound?: (path: string) => string; guard?: (path: string) => string | null } = {}
) {
  const patterns = Object.keys(routes) as (keyof R & string)[];
  return {
    resolve(url: string): string {
      const [path = "/", search = ""] = url.split("?");
      const blocked = options.guard?.(path);
      if (typeof blocked === "string") return blocked;
      for (const pattern of patterns) {
        const params = matchPath(pattern, path);
        if (params) return (routes[pattern] as Handler<string>)(params, new URLSearchParams(search));
      }
      return options.notFound ? options.notFound(path) : "404 " + path;
    },
    link<P extends keyof R & string>(pattern: P, params: Params<P>): string {
      const values = params as Record<string, string>;
      return pattern.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(values[name] ?? ""));
    }
  };
}`,
    tests: ts`
const router = createRouter({
  "/": () => "Home",
  "/users/:id": (p) => "User " + p.id,
  "/users/:id/posts/:postId": (p, q) => "Post " + p.postId + " by " + p.id + (q.get("draft") ? " (draft)" : ""),
  "/admin": () => "Admin panel"
}, {
  guard: (path) => (path.startsWith("/admin") ? "Redirect to /login" : null)
});
// @check: handlers and links are typed
() => {
  createRouter({
    // @ts-expect-error
    "/users/:id": (p) => p.name
  });
  // @ts-expect-error
  router.link("/user/:id", { id: "1" });
  // @ts-expect-error
  router.link("/users/:id", {});
};
// @end
test('resolve', () => {
  assertEqual(router.resolve("/"), "Home");
  assertEqual(router.resolve("/users/42"), "User 42");
  assertEqual(router.resolve("/users/a%20b/posts/7?draft=1"), "Post 7 by a b (draft)");
});
test('guard and 404', () => {
  assertEqual(router.resolve("/admin"), "Redirect to /login");
  assertEqual(router.resolve("/nope"), "404 /nope");
  assertEqual(createRouter({ "/": () => "x" }, { notFound: (p) => "Missing " + p }).resolve("/y"), "Missing /y");
});
test('link', () => assertEqual(router.link("/users/:id/posts/:postId", { id: "a b", postId: "7" }), "/users/a%20b/posts/7"));
`,
    stretch: [
      'Support optional segments like <code>/posts/:id?</code> in both the type and the matcher.',
      'Connect the router to the hash in a page, like the preview example, and add a <code>navigate(pattern, params)</code> method.'
    ]
  }
});
