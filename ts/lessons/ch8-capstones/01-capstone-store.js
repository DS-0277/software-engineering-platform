window.LESSONS.push({
  id: 'capstone-store',
  title: 'Capstone 1: A Type-Safe State Store',
  summary: 'Build a small Redux-style store from scratch: typed actions as a discriminated union, a reducer with exhaustive checks, typed selectors, subscriptions and undo, using everything from the course.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Most front-end apps keep their data in a <b>store</b>: one object holding the state, changed only by <b>actions</b> that a <b>reducer</b> applies. Redux, Zustand, NgRx and Vuex all follow this idea. It is a perfect TypeScript project because the types can guarantee:</p>
        <ul>
          <li>every action has exactly the data it needs (discriminated unions, Chapter 2)</li>
          <li>the reducer handles every action (exhaustive checks with <code>never</code>)</li>
          <li>selectors return precisely typed slices (generics, Chapter 4)</li>
          <li>state can never be changed by accident (<code>readonly</code>, Chapter 5)</li>
        </ul>
        <p>You will build it in pieces in the practice exercises, then put it all together in the project: a todo app store with filters and undo.</p>`
    },
    {
      heading: 'Actions and the reducer',
      html: `
        <p>Actions are a discriminated union on <code>type</code>. A small helper type builds action creators' types automatically. The reducer is a pure function <code>(state, action) =&gt; newState</code>.</p>`,
      examples: [
        {
          code: ts`type State = Readonly<{ count: number; history: readonly number[] }>;

type Action =
  | { type: "increment"; by: number }
  | { type: "reset" }
  | { type: "set"; value: number };

function assertNever(x: never): never { throw new Error("Unknown action " + JSON.stringify(x)); }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "increment": return { count: state.count + action.by, history: [...state.history, state.count] };
    case "reset": return { count: 0, history: [...state.history, state.count] };
    case "set": return { count: action.value, history: [...state.history, state.count] };
    default: return assertNever(action);
  }
}

let s: State = { count: 0, history: [] };
for (const a of [{ type: "increment", by: 5 }, { type: "set", value: 42 }, { type: "reset" }] as const) s = reducer(s, a);
console.log(s);`,
          expect: '{ count: 0, history: [ 0, 5, 42 ] }'
        }
      ]
    },
    {
      heading: 'The store',
      html: `
        <p>The store keeps the current state, lets code <b>dispatch</b> actions and <b>subscribe</b> to changes. It is generic over the state and action types, so one implementation works for any app:</p>`,
      examples: [
        {
          code: ts`type Listener<S> = (state: S) => void;

function createStore<S, A extends { type: string }>(reducer: (s: S, a: A) => S, initial: S) {
  let state = initial;
  const listeners = new Set<Listener<S>>();
  return {
    getState: (): S => state,
    dispatch(action: A): void {
      const next = reducer(state, action);
      if (next === state) return;          // nothing changed: do not notify
      state = next;
      listeners.forEach((l) => l(state));
    },
    subscribe(l: Listener<S>): () => void {
      listeners.add(l);
      return () => { listeners.delete(l); };
    }
  };
}

type A = { type: "add"; n: number } | { type: "noop" };
const store = createStore((s: number, a: A) => (a.type === "add" ? s + a.n : s), 0);
const stop = store.subscribe((s) => console.log("state is now", s));
store.dispatch({ type: "add", n: 2 });
store.dispatch({ type: "noop" });
stop();
store.dispatch({ type: "add", n: 3 });
console.log("final", store.getState());`,
          expect: 'state is now 2\nfinal 5'
        }
      ]
    },
    {
      heading: 'Typed selectors',
      html: `
        <p>A <b>selector</b> reads a value from the state. Generic selectors keep their result types, and <b>memoized</b> selectors only recompute when their input changes, which matters for derived data like filtered lists.</p>`,
      examples: [
        {
          code: ts`function createSelector<S, I, R>(input: (s: S) => I, compute: (i: I) => R): (s: S) => R {
  let lastInput: I | undefined;
  let lastResult: R | undefined;
  let has = false;
  return (s) => {
    const i = input(s);
    if (has && i === lastInput) return lastResult as R;
    has = true; lastInput = i; lastResult = compute(i);
    console.log("computed");
    return lastResult;
  };
}

type S = { todos: readonly { title: string; done: boolean }[]; theme: string };
const selectOpen = createSelector((s: S) => s.todos, (todos) => todos.filter((t) => !t.done).length);

const s1: S = { todos: [{ title: "a", done: false }, { title: "b", done: true }], theme: "light" };
console.log(selectOpen(s1));
console.log(selectOpen({ ...s1, theme: "dark" }));     // same todos array: not recomputed`,
          expect: 'computed\n1\n1'
        }
      ]
    }
  ],
  mistakes: [
    'Mutating state inside the reducer (<code>state.items.push(...)</code>) instead of returning a new object.',
    'A <code>default</code> branch that silently returns state, so new actions are forgotten. Use assertNever.',
    'Typing actions with <code>type: string</code>, which loses the link between type and payload.',
    'Recomputing derived data on every render instead of memoizing it.'
  ],
  recap: [
    'Actions: a discriminated union; reducer: a pure function with an exhaustive switch.',
    'A generic store (getState, dispatch, subscribe) works for any state and action types.',
    'Readonly state makes accidental mutation a compile error.',
    'Generic, memoized selectors give typed derived data cheaply.'
  ],
  exercises: [
    {
      id: 'cs-actions',
      title: 'Action creators',
      instructions: `<p>Write a generic helper <code>action&lt;T extends string, P = undefined&gt;(type: T)</code> that returns a function. If P is undefined, the function takes no argument and returns <code>{ type: T }</code>; otherwise it takes a payload and returns <code>{ type: T; payload: P }</code>. Use a conditional type for the parameters.</p>`,
      starter: ts`function action(type: string) {
  return (payload?: unknown) => ({ type, payload });
}`,
      hint: 'Use a rest parameter: (...args: P extends undefined ? [] : [payload: P]). Return args.length ? { type, payload: args[0] } : { type }, with a cast for the return type.',
      solution: ts`type ActionOf<T extends string, P> = P extends undefined ? { type: T } : { type: T; payload: P };

function action<T extends string, P = undefined>(type: T) {
  return (...args: P extends undefined ? [] : [payload: P]): ActionOf<T, P> =>
    (args.length ? { type, payload: args[0] } : { type }) as ActionOf<T, P>;
}`,
      tests: ts`
const addTodo = action<"todos/add", { title: string }>("todos/add");
const clear = action("todos/clear");
// @check: creators are typed
const a = addTodo({ title: "Milk" });
typeIs<Equal<typeof a, { type: "todos/add"; payload: { title: string } }>>();
const c = clear();
typeIs<Equal<typeof c, { type: "todos/clear" }>>();
() => {
  // @ts-expect-error
  addTodo();
  // @ts-expect-error
  clear("x");
};
// @end
test('runtime', () => { assertEqual(a, { type: "todos/add", payload: { title: "Milk" } }); assertEqual(c, { type: "todos/clear" }); });
`
    },
    {
      id: 'cs-combine',
      title: 'Combine reducers',
      instructions: `<p>Write <code>combineReducers</code>: given an object of reducers, it returns one reducer whose state has a key per reducer. Its state type is derived with a mapped type: <code>{ [K in keyof R]: ReturnType&lt;R[K]&gt; }</code>. Return the old state object when no slice changed.</p>`,
      starter: ts`type Reducer<S, A> = (state: S, action: A) => S;

function combineReducers(reducers: any): any {
  return (state: any) => state;
}`,
      hint: 'Loop over Object.keys(reducers); next[key] = reducers[key](state[key], action); track changed = changed || next[key] !== state[key].',
      solution: ts`type Reducer<S, A> = (state: S, action: A) => S;

function combineReducers<A, R extends Record<string, Reducer<any, A>>>(reducers: R) {
  type S = { [K in keyof R]: ReturnType<R[K]> };
  return (state: S, action: A): S => {
    let changed = false;
    const next = {} as S;
    for (const key of Object.keys(reducers) as (keyof R)[]) {
      next[key] = reducers[key](state[key], action);
      if (next[key] !== state[key]) changed = true;
    }
    return changed ? next : state;
  };
}`,
      tests: ts`
type Act = { type: "inc" } | { type: "rename"; name: string };
const counter = (s: number, a: Act) => (a.type === "inc" ? s + 1 : s);
const user = (s: { name: string }, a: Act) => (a.type === "rename" ? { name: a.name } : s);
const root = combineReducers<Act, { counter: typeof counter; user: typeof user }>({ counter, user });
// @check: the combined state type
typeIs<Equal<Parameters<typeof root>[0], { counter: number; user: { name: string } }>>();
// @end
test('combines', () => {
  const s0 = { counter: 0, user: { name: "a" } };
  const s1 = root(s0, { type: "inc" });
  assertEqual(s1, { counter: 1, user: { name: "a" } });
  assert(s1.user === s0.user, 'Unchanged slices keep their object.');
  assertEqual(root(s1, { type: "rename", name: "b" }).user.name, "b");
});
`
    }
  ],
  quiz: [
    {
      q: 'Why are actions a discriminated union?',
      options: ['For speed', 'So each action type comes with exactly its own payload, and switches narrow it', 'Redux requires classes', 'To allow any string'],
      answer: 1,
      explain: 'The type tag links the name to its data.'
    },
    {
      q: 'What should a reducer never do?',
      options: ['Return a new object', 'Mutate the existing state', 'Use a switch', 'Handle unknown actions'],
      answer: 1,
      explain: 'Reducers must be pure; Readonly types help enforce it.'
    },
    {
      q: 'What does a memoized selector avoid?',
      options: ['Type errors', 'Recomputing derived data when its inputs have not changed', 'Dispatching', 'Subscriptions'],
      answer: 1,
      explain: 'It caches the result for the same input.'
    }
  ],
  project: {
    id: 'cs-todo-store',
    title: 'Project: A todo store with filters and undo',
    instructions: `<p>Build a complete typed store for a todo app.</p>
      <ol>
        <li><code>type Todo = Readonly&lt;{ id: number; title: string; done: boolean }&gt;</code>; <code>type Filter = "all" | "open" | "done"</code>; <code>type TodoState = Readonly&lt;{ todos: readonly Todo[]; filter: Filter; nextId: number }&gt;</code>.</li>
        <li><code>type TodoAction</code>: <code>add</code> (title), <code>toggle</code> (id), <code>remove</code> (id), <code>setFilter</code> (filter), <code>clearDone</code>.</li>
        <li><code>todoReducer(state, action): TodoState</code> with an exhaustive switch. <code>add</code> ignores blank titles (returns the same state) and trims.</li>
        <li><code>withUndo&lt;S, A extends { type: string }&gt;(reducer)</code>: returns a reducer over <code>{ past: S[]; present: S }</code> that also understands <code>{ type: "undo" }</code>. Every change pushes the old present to past; undo pops it (no-op when past is empty). If the inner reducer returns the same state, nothing is recorded.</li>
        <li><code>createStore</code> as in the lesson, and <code>selectVisible(state: TodoState): readonly Todo[]</code> applying the filter.</li>
      </ol>`,
    starter: ts`type Todo = Readonly<{ id: number; title: string; done: boolean }>;
type Filter = "all" | "open" | "done";
`,
    hint: 'withUndo: return (h: History<S>, a: A | { type: "undo" }) => { if (a.type === "undo") { ... } const next = reducer(h.present, a as A); return next === h.present ? h : { past: [...h.past, h.present], present: next }; }',
    solution: ts`type Todo = Readonly<{ id: number; title: string; done: boolean }>;
type Filter = "all" | "open" | "done";
type TodoState = Readonly<{ todos: readonly Todo[]; filter: Filter; nextId: number }>;

type TodoAction =
  | { type: "add"; title: string }
  | { type: "toggle"; id: number }
  | { type: "remove"; id: number }
  | { type: "setFilter"; filter: Filter }
  | { type: "clearDone" };

function assertNever(x: never): never {
  throw new Error("Unknown action: " + JSON.stringify(x));
}

function todoReducer(state: TodoState, action: TodoAction): TodoState {
  switch (action.type) {
    case "add": {
      const title = action.title.trim();
      if (!title) return state;
      return { ...state, todos: [...state.todos, { id: state.nextId, title, done: false }], nextId: state.nextId + 1 };
    }
    case "toggle":
      return { ...state, todos: state.todos.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t)) };
    case "remove":
      return { ...state, todos: state.todos.filter((t) => t.id !== action.id) };
    case "setFilter":
      return state.filter === action.filter ? state : { ...state, filter: action.filter };
    case "clearDone":
      return { ...state, todos: state.todos.filter((t) => !t.done) };
    default:
      return assertNever(action);
  }
}

type History<S> = { past: S[]; present: S };

function withUndo<S, A extends { type: string }>(reducer: (s: S, a: A) => S) {
  return (h: History<S>, action: A | { type: "undo" }): History<S> => {
    if (action.type === "undo") {
      const prev = h.past[h.past.length - 1];
      if (prev === undefined) return h;
      return { past: h.past.slice(0, -1), present: prev };
    }
    const next = reducer(h.present, action as A);
    return next === h.present ? h : { past: [...h.past, h.present], present: next };
  };
}

function createStore<S, A>(reducer: (s: S, a: A) => S, initial: S) {
  let state = initial;
  const listeners = new Set<(s: S) => void>();
  return {
    getState: (): S => state,
    dispatch(action: A): void {
      const next = reducer(state, action);
      if (next === state) return;
      state = next;
      listeners.forEach((l) => l(state));
    },
    subscribe(l: (s: S) => void): () => void {
      listeners.add(l);
      return () => { listeners.delete(l); };
    }
  };
}

function selectVisible(state: TodoState): readonly Todo[] {
  if (state.filter === "all") return state.todos;
  return state.todos.filter((t) => (state.filter === "done" ? t.done : !t.done));
}`,
    tests: ts`
const initial: TodoState = { todos: [], filter: "all", nextId: 1 };
const make = () => createStore(withUndo(todoReducer), { past: [], present: initial });
// @check: actions are checked
() => {
  const s = make();
  // @ts-expect-error
  s.dispatch({ type: "add" });
  // @ts-expect-error
  s.dispatch({ type: "setFilter", filter: "later" });
  // @ts-expect-error
  initial.todos.push({ id: 1, title: "x", done: false });
};
// @end
test('add, toggle, filter', () => {
  const s = make();
  s.dispatch({ type: "add", title: " Milk " });
  s.dispatch({ type: "add", title: "Bread" });
  s.dispatch({ type: "add", title: "   " });
  s.dispatch({ type: "toggle", id: 1 });
  s.dispatch({ type: "setFilter", filter: "open" });
  assertEqual(selectVisible(s.getState().present).map((t) => t.title), ["Bread"]);
  assertEqual(s.getState().present.todos[0], { id: 1, title: "Milk", done: true });
});
test('undo', () => {
  const s = make();
  s.dispatch({ type: "add", title: "A" });
  s.dispatch({ type: "add", title: "B" });
  s.dispatch({ type: "undo" });
  assertEqual(s.getState().present.todos.map((t) => t.title), ["A"]);
  s.dispatch({ type: "undo" }); s.dispatch({ type: "undo" });
  assertEqual(s.getState().present.todos.length, 0);
  assertEqual(s.getState().past.length, 0);
});
test('no-op actions are not recorded', () => {
  const s = make();
  let calls = 0;
  s.subscribe(() => calls++);
  s.dispatch({ type: "setFilter", filter: "all" });
  s.dispatch({ type: "add", title: "" });
  assertEqual(calls, 0);
  assertEqual(s.getState().past.length, 0);
});
test('remove and clearDone', () => {
  const s = make();
  ["a", "b", "c"].forEach((title) => s.dispatch({ type: "add", title }));
  s.dispatch({ type: "toggle", id: 2 });
  s.dispatch({ type: "remove", id: 1 });
  s.dispatch({ type: "clearDone" });
  assertEqual(s.getState().present.todos.map((t) => t.title), ["c"]);
});
`,
    stretch: [
      'Add <code>redo</code> with a <code>future</code> stack.',
      'Add a middleware type <code>(store) =&gt; (next) =&gt; (action) =&gt; void</code> and a logging middleware.'
    ]
  }
});
