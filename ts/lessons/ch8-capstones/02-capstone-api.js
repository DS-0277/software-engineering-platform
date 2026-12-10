window.LESSONS.push({
  id: 'capstone-api',
  title: 'Capstone 2: A Fully Typed API Client',
  summary: 'Describe a whole HTTP API in one type, then build a client where every route, parameter, body and response is checked, responses are validated at run time, and errors come back as typed results.',
  sections: [
    {
      heading: 'One type describes the API',
      html: `
        <p>Calling an API by hand repeats the same risks everywhere: typos in URLs, wrong bodies, and trusting whatever the server sends. In this capstone we describe the API <b>once</b>, as a type that maps each route to its parameters, body and response:</p>
        <pre>type Api = {
  "GET /users":     { response: User[] };
  "GET /users/:id": { params: { id: number }; response: User };
  "POST /users":    { body: NewUser; response: User };
};</pre>
        <p>From that single description, TypeScript derives everything: which routes exist (<code>keyof Api</code>), what a call needs, and what it returns. tRPC, ts-rest, Hono's client and OpenAPI generators all work on this idea.</p>
        <p>The course's pretend server at <code>https://api.example.com</code> answers <code>GET /users</code>, <code>GET /users/:id</code>, <code>POST /users</code>, <code>GET /todos</code> and <code>GET /error</code> (500).</p>`
    },
    {
      heading: 'Deriving the call signature',
      html: `
        <p>Indexed access and conditional types turn the description into the options a call needs. Routes without params or body need no options object at all:</p>`,
      examples: [
        {
          code: ts`type User = { id: number; name: string; city: string };
type Api = {
  "GET /users": { response: User[] };
  "GET /users/:id": { params: { id: number }; response: User };
  "POST /users": { body: { name: string; city: string }; response: User };
};

type Route = keyof Api;
type Options<R extends Route> =
  (Api[R] extends { params: infer P } ? { params: P } : {}) &
  (Api[R] extends { body: infer B } ? { body: B } : {});
type Args<R extends Route> = {} extends Options<R> ? [options?: Options<R>] : [options: Options<R>];
type ResponseOf<R extends Route> = Api[R]["response"];

declare function call<R extends Route>(route: R, ...args: Args<R>): Promise<ResponseOf<R>>;

type T1 = Args<"GET /users">;          // [options?: {}]
type T2 = Args<"GET /users/:id">;      // [options: { params: { id: number } }]
const ok: ResponseOf<"POST /users"> = { id: 4, name: "Linus", city: "Helsinki" };
console.log(ok.name);
call("GET /users/:id");                 // error: params are required
call("GET /user");                      // error: no such route`,
          expectError: true
        }
      ]
    },
    {
      heading: 'Filling in the path',
      html: `
        <p>At run time the client must turn <code>"GET /users/:id"</code> plus <code>{ id: 2 }</code> into a method and a URL. A template literal type can even check that the params object matches the <code>:names</code> in the path, as you saw in Chapter 5.</p>`,
      examples: [
        {
          code: ts`function toRequest(route: string, params: Record<string, string | number> = {}): { method: string; path: string } {
  const [method = "GET", pattern = "/"] = route.split(" ");
  const path = pattern.replace(/:(\w+)/g, (_, name: string) => {
    if (!(name in params)) throw new Error("Missing param " + name);
    return encodeURIComponent(String(params[name]));
  });
  return { method, path };
}

console.log(toRequest("GET /users/:id", { id: 2 }));
console.log(toRequest("GET /teams/:team/members/:id", { team: "red & blue", id: 7 }).path);`,
          expect: "{ method: 'GET', path: '/users/2' }\n/teams/red%20%26%20blue/members/7"
        }
      ]
    },
    {
      heading: 'Validating responses',
      html: `
        <p>Types describe what the server <b>should</b> send. To be safe, the client validates each response with a small schema (Chapter 6) before handing it over. Failed validation, HTTP errors and network errors all become one typed error union, returned as a Result, so callers handle every case.</p>
        <pre>type ApiError =
  | { kind: "network"; message: string }
  | { kind: "http"; status: number; message: string }
  | { kind: "invalid"; message: string };</pre>`
    }
  ],
  mistakes: [
    'Hand-writing URL strings in many places instead of one route map.',
    'Casting <code>res.json()</code> to the response type without validating.',
    'Throwing for expected failures (404, validation) so callers forget to handle them.',
    'Forgetting <code>encodeURIComponent</code> for path parameters.'
  ],
  recap: [
    'Describe the API once as a type; derive routes, options and responses from it.',
    'Conditional types make params and body required only where needed.',
    'Validate responses at the boundary and return typed results.',
    'One generic request function serves every endpoint safely.'
  ],
  exercises: [
    {
      id: 'ca-path',
      title: 'Path parameters from the route',
      instructions: `<p>Write <code>type PathParams&lt;R extends string&gt;</code> that reads the <code>:name</code> parts from a route like <code>"GET /teams/:team/members/:id"</code> and gives <code>{ team: string | number; id: string | number }</code> (or <code>{}</code> when there are none). Then type <code>buildPath</code> with it so a missing param is a type error.</p>`,
      starter: ts`function buildPath(route: string, params: Record<string, string | number>): string {
  const pattern = route.split(" ")[1] ?? "/";
  return pattern.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(String(params[name])));
}`,
      hint: 'type Names<S> = S extends `${string}:${infer P}/${infer Rest}` ? P | Names<Rest> : S extends `${string}:${infer P}` ? P : never; type PathParams<R> = { [K in Names<R>]: string | number };',
      solution: ts`type Names<S extends string> =
  S extends \`\${string}:\${infer P}/\${infer Rest}\` ? P | Names<Rest> :
  S extends \`\${string}:\${infer P}\` ? P : never;
type PathParams<R extends string> = { [K in Names<R>]: string | number };

function buildPath<R extends string>(route: R, params: PathParams<R>): string {
  const pattern = route.split(" ")[1] ?? "/";
  const values = params as Record<string, string | number>;
  return pattern.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(String(values[name])));
}`,
      tests: ts`
// @check: PathParams
typeIs<Equal<PathParams<"GET /teams/:team/members/:id">, { team: string | number; id: string | number }>>();
typeIs<Equal<PathParams<"GET /users">, {}>>();
// @check: buildPath needs every param
() => {
  // @ts-expect-error
  buildPath("GET /users/:id", {});
  // @ts-expect-error
  buildPath("GET /users/:id", { userId: 1 });
};
// @end
test('buildPath', () => { assertEqual(buildPath("GET /teams/:team/members/:id", { team: "a b", id: 7 }), "/teams/a%20b/members/7"); assertEqual(buildPath("GET /users", {}), "/users"); });
`
    },
    {
      id: 'ca-query',
      title: 'A typed query string',
      instructions: `<p>Write <code>toQuery(params: Record&lt;string, string | number | boolean | undefined | (string | number)[]&gt;): string</code>: skip undefined values, repeat arrays (<code>tag=a&amp;tag=b</code>), keep the key order, encode with <code>URLSearchParams</code>, and add a leading <code>"?"</code> only when there is something to add.</p>`,
      starter: ts`function toQuery(params: Record<string, unknown>): string {
  return "";
}`,
      hint: 'const q = new URLSearchParams(); for (const [k, v] of Object.entries(params)) { if (v === undefined) continue; if (Array.isArray(v)) v.forEach((x) => q.append(k, String(x))); else q.append(k, String(v)); } const s = q.toString(); return s ? "?" + s : "";',
      solution: ts`type QueryValue = string | number | boolean | undefined | (string | number)[];

function toQuery(params: Record<string, QueryValue>): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined) continue;
    if (Array.isArray(value)) value.forEach((v) => q.append(key, String(v)));
    else q.append(key, String(value));
  }
  const s = q.toString();
  return s ? "?" + s : "";
}`,
      tests: ts`
test('basic', () => assertEqual(toQuery({ page: 2, q: "type script", draft: false }), "?page=2&q=type+script&draft=false"));
test('arrays and undefined', () => assertEqual(toQuery({ tag: ["a", "b"], skip: undefined }), "?tag=a&tag=b"));
test('empty', () => assertEqual(toQuery({}), ""));
() => {
  // @ts-expect-error
  toQuery({ when: new Date() });
};
`
    }
  ],
  quiz: [
    {
      q: 'What is the main benefit of describing an API in one type?',
      options: ['Faster requests', 'Every call is checked against one source of truth', 'No need for a server', 'Smaller bundles'],
      answer: 1,
      explain: 'Routes, params, bodies and responses are derived from it.'
    },
    {
      q: 'Why is <code>Args&lt;R&gt;</code> a tuple type with an optional element?',
      options: ['Tuples are faster', 'So the options argument can be left out entirely for routes that need nothing', 'To allow many arguments', 'It is required by fetch'],
      answer: 1,
      explain: 'Rest parameters with conditional tuples make arguments required only when needed.'
    },
    {
      q: 'Why validate responses if they already have types?',
      options: ['To make TypeScript happy', 'Types are not checked at run time; the server might send something else', 'For speed', 'It is not needed'],
      answer: 1,
      explain: 'The response crosses a boundary.'
    }
  ],
  project: {
    id: 'ca-client',
    title: 'Project: The typed API client',
    instructions: `<p>Build the client for the pretend API.</p>
      <ol>
        <li>Schemas from scratch (a tiny version of Chapter 6): <code>Schema&lt;T&gt; = { parse(v: unknown): T }</code>, plus <code>UserSchema</code> (id number, name string, city string), <code>TodoSchema</code> (id number, title string, done boolean) and <code>arrayOf(schema)</code>.</li>
        <li>The API description: <code>"GET /users"</code> → User[], <code>"GET /users/:id"</code> (params id) → User, <code>"POST /users"</code> (body name and city) → User, <code>"GET /todos"</code> → Todo[]. Store each route's response <b>schema</b> in a <code>const routes = { ... }</code> object and derive the response types from it with <code>Infer</code>.</li>
        <li><code>type ApiError = { kind: "network"; message: string } | { kind: "http"; status: number; message: string } | { kind: "invalid"; message: string }</code>.</li>
        <li><code>createClient(baseUrl: string)</code> with <code>request&lt;R extends Route&gt;(route: R, ...args: Args&lt;R&gt;): Promise&lt;Result&lt;ResponseOf&lt;R&gt;, ApiError&gt;&gt;</code>. HTTP errors read the <code>error</code> field of the body for the message. POST bodies are sent as JSON.</li>
      </ol>`,
    starter: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type Schema<T> = { parse(v: unknown): T };
type Infer<S> = S extends Schema<infer T> ? T : never;
`,
    hint: 'Keep the param/body description in a separate type: type Inputs = { "GET /users/:id": { params: { id: number } }; "POST /users": { body: NewUser } }. Options<R> = R extends keyof Inputs ? Inputs[R] : {}. In request: try fetch, catch → network; if (!res.ok) → http; then try schema.parse → invalid.',
    solution: ts`type Result<T, E> = { ok: true; value: T } | { ok: false; error: E };
type Schema<T> = { parse(v: unknown): T };
type Infer<S> = S extends Schema<infer T> ? T : never;

function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function field<T>(o: Record<string, unknown>, key: string, check: (v: unknown) => v is T, what: string): T {
  const v = o[key];
  if (!check(v)) throw new Error(key + " should be " + what);
  return v;
}
const isNum = (v: unknown): v is number => typeof v === "number";
const isStr = (v: unknown): v is string => typeof v === "string";
const isBool = (v: unknown): v is boolean => typeof v === "boolean";

const UserSchema = {
  parse(v: unknown) {
    if (!isObj(v)) throw new Error("user should be an object");
    return { id: field(v, "id", isNum, "a number"), name: field(v, "name", isStr, "a string"), city: field(v, "city", isStr, "a string") };
  }
};
const TodoSchema = {
  parse(v: unknown) {
    if (!isObj(v)) throw new Error("todo should be an object");
    return { id: field(v, "id", isNum, "a number"), title: field(v, "title", isStr, "a string"), done: field(v, "done", isBool, "a boolean") };
  }
};
function arrayOf<T>(item: Schema<T>): Schema<T[]> {
  return { parse(v) { if (!Array.isArray(v)) throw new Error("expected an array"); return v.map((x) => item.parse(x)); } };
}

type User = Infer<typeof UserSchema>;
type NewUser = { name: string; city: string };

const routes = {
  "GET /users": arrayOf(UserSchema),
  "GET /users/:id": UserSchema,
  "POST /users": UserSchema,
  "GET /todos": arrayOf(TodoSchema)
};
type Route = keyof typeof routes;
type ResponseOf<R extends Route> = Infer<(typeof routes)[R]>;

type Inputs = { "GET /users/:id": { params: { id: number } }; "POST /users": { body: NewUser } };
type Options<R extends Route> = R extends keyof Inputs ? Inputs[R] : {};
type Args<R extends Route> = {} extends Options<R> ? [options?: Options<R>] : [options: Options<R>];

type ApiError =
  | { kind: "network"; message: string }
  | { kind: "http"; status: number; message: string }
  | { kind: "invalid"; message: string };

function createClient(baseUrl: string) {
  return {
    async request<R extends Route>(route: R, ...args: Args<R>): Promise<Result<ResponseOf<R>, ApiError>> {
      const opts = (args[0] ?? {}) as { params?: Record<string, string | number>; body?: unknown };
      const [method = "GET", pattern = "/"] = route.split(" ");
      const path = pattern.replace(/:(\w+)/g, (_, name: string) => encodeURIComponent(String(opts.params?.[name])));
      let res: Response;
      try {
        res = await fetch(baseUrl + path, {
          method,
          headers: opts.body === undefined ? undefined : { "Content-Type": "application/json" },
          body: opts.body === undefined ? undefined : JSON.stringify(opts.body)
        });
      } catch (e) {
        return { ok: false, error: { kind: "network", message: e instanceof Error ? e.message : String(e) } };
      }
      const data: unknown = await res.json().catch(() => null);
      if (!res.ok) {
        const message = isObj(data) && typeof data.error === "string" ? data.error : "HTTP " + res.status;
        return { ok: false, error: { kind: "http", status: res.status, message } };
      }
      try {
        return { ok: true, value: routes[route].parse(data) as ResponseOf<R> };
      } catch (e) {
        return { ok: false, error: { kind: "invalid", message: e instanceof Error ? e.message : String(e) } };
      }
    }
  };
}`,
    tests: ts`
const api = createClient("https://api.example.com");
// @check: routes and options are checked
() => {
  // @ts-expect-error
  api.request("GET /users/:id");
  // @ts-expect-error
  api.request("POST /users", { body: { name: "x" } });
  // @ts-expect-error
  api.request("DELETE /users");
};
// @check: responses are typed
async () => {
  const r = await api.request("GET /users/:id", { params: { id: 1 } });
  if (r.ok) typeIs<Equal<typeof r.value, { id: number; name: string; city: string }>>();
};
// @end
test('list and one', async () => {
  const all = await api.request("GET /users");
  assert(all.ok, 'GET /users should succeed');
  if (all.ok) assertEqual(all.value.length, 3);
  const one = await api.request("GET /users/:id", { params: { id: 2 } });
  assertEqual(one, { ok: true, value: { id: 2, name: "Alan Turing", city: "Manchester" } });
});
test('post', async () => {
  const r = await api.request("POST /users", { body: { name: "Linus", city: "Helsinki" } });
  assertEqual(r.ok && r.value.name, "Linus");
});
test('todos validated', async () => { const t = await api.request("GET /todos"); assertEqual(t.ok && t.value[0]?.title, "Learn JavaScript"); });
test('http error', async () => assertEqual(await api.request("GET /users/:id", { params: { id: 99 } }), { ok: false, error: { kind: "http", status: 404, message: "User not found" } }));
test('network error', async () => { const bad = createClient("https://api.example.com/fail#"); const r = await bad.request("GET /users"); assertEqual(r.ok ? "" : r.error.kind, "network"); });
`,
    stretch: [
      'Add <code>GET /error</code> to the routes and check the 500 handling.',
      'Add a <code>retries</code> option for network errors only.'
    ]
  }
});
