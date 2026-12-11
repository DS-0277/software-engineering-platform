window.LESSONS.push({
  id: 'capstone-workflow',
  title: 'Capstone 5: A Typed Workflow Engine',
  summary: 'Build two engines that run business processes: a state machine whose states and events are read from its own configuration, and a step-by-step workflow (a saga) whose context grows with each step and that undoes finished steps when a later one fails.',
  sections: [
    {
      heading: 'What we are building',
      html: `
        <p>Orders, sign-ups, deployments and approvals are <b>processes</b>: a series of states and steps with rules about what may happen next. Libraries such as XState, Temporal and AWS Step Functions run them. We will build the two core ideas, fully typed:</p>
        <ol>
          <li>A <b>state machine</b> configured with a plain object. TypeScript reads the state names and event names out of the configuration, and rejects a transition to a state that does not exist.</li>
          <li>A <b>workflow</b> of async steps. Each step adds data to a shared context, and the next step's context type includes everything added so far. When a step fails, the steps that already ran are <b>compensated</b> (undone) in reverse order: the saga pattern.</li>
        </ol>`
    },
    {
      heading: 'A machine typed by its configuration',
      html: `
        <p>Two type parameters, <code>S</code> for state names and <code>E</code> for event names, are inferred from the keys of <code>states</code> and of each <code>on</code> map. <code>NoInfer</code> (Chapter 4) makes the targets and the initial state be <b>checked</b> against S instead of adding new names to it, so a typo in a target is an error.</p>`,
      examples: [
        {
          code: ts`type Config<S extends string, E extends string> = {
  initial: NoInfer<S>;
  states: Record<S, { on?: Partial<Record<E, NoInfer<S>>>; final?: boolean }>;
};

function createMachine<S extends string, E extends string>(config: Config<S, E>) {
  let current: S = config.initial;
  return {
    get state() { return current; },
    send(event: E): boolean {
      const target = config.states[current].on?.[event];
      if (target === undefined) return false;     // not allowed in this state
      current = target;
      return true;
    }
  };
}

const order = createMachine({
  initial: "cart",
  states: {
    cart: { on: { CHECKOUT: "paying" } },
    paying: { on: { PAID: "shipped", FAIL: "cart" } },
    shipped: { final: true }
  }
});
console.log(order.send("PAID"), order.state, order.send("CHECKOUT"), order.send("PAID"), order.state);`,
          expect: 'false cart true true shipped'
        },
        {
          caption: 'A typo in a target state, or an unknown event, is caught:',
          code: ts`type Config<S extends string, E extends string> = { initial: NoInfer<S>; states: Record<S, { on?: Partial<Record<E, NoInfer<S>>> }> };
declare function createMachine<S extends string, E extends string>(config: Config<S, E>): { send(e: E): boolean };
const m = createMachine({ initial: "cart", states: { cart: { on: { CHECKOUT: "payng" } }, paying: {} } });`,
          expectError: true
        }
      ]
    },
    {
      heading: 'A context that grows with each step',
      html: `
        <p>A workflow builder uses the trick from Chapter 4: each <code>.step()</code> returns a builder with a <b>bigger</b> context type. The function for step 3 receives the original input plus what steps 1 and 2 returned, and the names of the steps accumulate into a union too.</p>`,
      examples: [
        {
          code: ts`type Step = { name: string; run: (ctx: any) => Promise<object> };

class Flow<In extends object, Ctx extends object = In, Names extends string = never> {
  constructor(private steps: Step[] = []) {}
  step<N extends string, Out extends object>(name: N, run: (ctx: Ctx) => Promise<Out>): Flow<In, Ctx & Out, Names | N> {
    return new Flow<In, Ctx & Out, Names | N>([...this.steps, { name, run }]);
  }
  async run(input: In): Promise<Ctx> {
    let ctx: object = input;
    for (const s of this.steps) ctx = { ...ctx, ...(await s.run(ctx)) };
    return ctx as Ctx;
  }
}

const signup = new Flow<{ email: string }>()
  .step("createUser", async (c) => ({ userId: "u-" + c.email.length }))
  .step("sendWelcome", async (c) => ({ mailId: "m-" + c.userId }));   // c.userId is known here

console.log(await signup.run({ email: "ada@x.com" }));`,
          expect: "{ email: 'ada@x.com', userId: 'u-9', mailId: 'm-u-9' }"
        }
      ]
    },
    {
      heading: 'Compensation: undoing on failure',
      html: `
        <p>Distributed steps (reserve stock, charge a card, book a courier) cannot be wrapped in one database transaction. A <b>saga</b> gives every step an optional <b>compensate</b> function. If step 3 fails, compensations for steps 2 and 1 run, newest first, so the system goes back to a consistent state. The result type says exactly which step failed and what was undone.</p>`,
      examples: [
        {
          code: ts`const log: string[] = [];
const steps = [
  { name: "reserve", run: async () => log.push("reserved"), undo: async () => log.push("released") },
  { name: "charge", run: async () => log.push("charged"), undo: async () => log.push("refunded") },
  { name: "ship", run: async () => { throw new Error("no courier"); }, undo: async () => log.push("unshipped") }
];

const done: typeof steps = [];
try {
  for (const s of steps) { await s.run(); done.push(s); }
} catch (e) {
  log.push("failed: " + (e as Error).message);
  for (const s of done.reverse()) await s.undo();
}
console.log(log.join(" > "));`,
          expect: 'reserved > charged > failed: no courier > refunded > released'
        }
      ]
    }
  ],
  mistakes: [
    'Typing state and event names as <code>string</code>, so typos only fail at run time.',
    'Letting the initial state or a target add a new state name instead of being checked (use NoInfer).',
    'Typing the workflow context as one big interface with optional fields that later steps hope are set.',
    'Compensating in the original order instead of in reverse.'
  ],
  recap: [
    'State and event names can be inferred from the machine configuration.',
    '<code>NoInfer</code> turns targets into checks against the known states.',
    'A builder that grows its type parameter types each step\'s context.',
    'Sagas undo finished steps in reverse when a step fails.'
  ],
  exercises: [
    {
      id: 'cw-machine',
      title: 'A machine with history and can()',
      instructions: `<p>Write <code>createMachine(config)</code> typed as in the lesson, returning <code>state</code> (a getter), <code>send(event): boolean</code>, <code>can(event): boolean</code> (whether the event is allowed now) and <code>history(): S[]</code> (every state entered so far, starting with the initial one). A state marked <code>final: true</code> accepts no events.</p>`,
      starter: ts`type Config<S extends string, E extends string> = {
  initial: NoInfer<S>;
  states: Record<S, { on?: Partial<Record<E, NoInfer<S>>>; final?: boolean }>;
};

function createMachine<S extends string, E extends string>(config: Config<S, E>) {
}`,
      hint: 'const seen: S[] = [config.initial]; can = (e) => !config.states[current].final && config.states[current].on?.[e] !== undefined.',
      solution: ts`type Config<S extends string, E extends string> = {
  initial: NoInfer<S>;
  states: Record<S, { on?: Partial<Record<E, NoInfer<S>>>; final?: boolean }>;
};

function createMachine<S extends string, E extends string>(config: Config<S, E>) {
  let current: S = config.initial;
  const seen: S[] = [current];
  const target = (event: E): S | undefined => (config.states[current].final ? undefined : config.states[current].on?.[event]);
  return {
    get state(): S { return current; },
    can(event: E): boolean { return target(event) !== undefined; },
    send(event: E): boolean {
      const t = target(event);
      if (t === undefined) return false;
      current = t;
      seen.push(t);
      return true;
    },
    history(): S[] { return [...seen]; }
  };
}`,
      tests: ts`
const door = createMachine({
  initial: "closed",
  states: {
    closed: { on: { OPEN: "open", LOCK: "locked" } },
    open: { on: { CLOSE: "closed" } },
    locked: { on: { UNLOCK: "closed", BREAK: "broken" } },
    broken: { final: true, on: { UNLOCK: "closed" } }
  }
});
test('transitions', () => {
  assertEqual([door.can("CLOSE"), door.send("OPEN"), door.send("LOCK"), door.send("CLOSE"), door.send("LOCK")], [false, true, false, true, true]);
  assertEqual(door.state, "locked");
});
test('final', () => {
  door.send("BREAK");
  assertEqual([door.can("UNLOCK"), door.send("UNLOCK"), door.state], [false, false, "broken"]);
});
test('history', () => assertEqual(door.history(), ["closed", "open", "closed", "locked", "broken"]));
// @check: names come from the config
typeIs<Equal<typeof door.state, "closed" | "open" | "locked" | "broken">>();
// @ts-expect-error
() => { door.send("KICK"); };
// @ts-expect-error
() => { createMachine({ initial: "a", states: { a: { on: { GO: "c" } }, b: {} } }); };
// @end
`
    },
    {
      id: 'cw-flow',
      title: 'A flow that reports where it failed',
      instructions: `<p>Extend the <code>Flow</code> builder from the lesson. <code>run(input)</code> must now return a Result instead of throwing: <code>{ ok: true; context: Ctx }</code> or <code>{ ok: false; failedStep: Names; error: string; completed: Names[] }</code>, where <code>Names</code> is the union of the step names, <code>error</code> is the thrown error's message and <code>completed</code> lists the steps that finished before the failure.</p>`,
      starter: ts`type Step = { name: string; run: (ctx: any) => Promise<object> };

class Flow<In extends object, Ctx extends object = In, Names extends string = never> {
  constructor(private steps: Step[] = []) {}
  step<N extends string, Out extends object>(name: N, run: (ctx: Ctx) => Promise<Out>): Flow<In, Ctx & Out, Names | N> {
    return new Flow<In, Ctx & Out, Names | N>([...this.steps, { name, run }]);
  }
  async run(input: In): Promise<Ctx> {
    let ctx: object = input;
    for (const s of this.steps) ctx = { ...ctx, ...(await s.run(ctx)) };
    return ctx as Ctx;
  }
}`,
      hint: 'type FlowResult<Ctx, Names> = { ok: true; context: Ctx } | { ok: false; failedStep: Names; error: string; completed: Names[] }. Wrap each step in try/catch and cast names with as Names.',
      solution: ts`type Step = { name: string; run: (ctx: any) => Promise<object> };
type FlowResult<Ctx, Names> =
  | { ok: true; context: Ctx }
  | { ok: false; failedStep: Names; error: string; completed: Names[] };

class Flow<In extends object, Ctx extends object = In, Names extends string = never> {
  constructor(private steps: Step[] = []) {}
  step<N extends string, Out extends object>(name: N, run: (ctx: Ctx) => Promise<Out>): Flow<In, Ctx & Out, Names | N> {
    return new Flow<In, Ctx & Out, Names | N>([...this.steps, { name, run }]);
  }
  async run(input: In): Promise<FlowResult<Ctx, Names>> {
    let ctx: object = input;
    const completed: Names[] = [];
    for (const s of this.steps) {
      try {
        ctx = { ...ctx, ...(await s.run(ctx)) };
        completed.push(s.name as Names);
      } catch (e) {
        return { ok: false, failedStep: s.name as Names, error: e instanceof Error ? e.message : String(e), completed };
      }
    }
    return { ok: true, context: ctx as Ctx };
  }
}`,
      tests: ts`
const flow = new Flow<{ amount: number }>()
  .step("quote", async (c) => ({ fee: c.amount * 0.1 }))
  .step("pay", async (c) => { if (c.amount + c.fee > 100) throw new Error("limit"); return { paid: c.amount + c.fee }; });
test('ok', async () => assertEqual(await flow.run({ amount: 50 }), { ok: true, context: { amount: 50, fee: 5, paid: 55 } }));
test('fails', async () => assertEqual(await flow.run({ amount: 95 }), { ok: false, failedStep: "pay", error: "limit", completed: ["quote"] }));
// @check: step names are a union
const r = await flow.run({ amount: 1 });
if (!r.ok) typeIs<Equal<typeof r.failedStep, "quote" | "pay">>();
if (r.ok) typeIs<Equal<typeof r.context.paid, number>>();
// @end
`
    }
  ],
  quiz: [
    { q: 'Where do the event names of <code>createMachine</code> come from?', options: ['A separate enum', 'The keys of each state\'s on map, inferred as E', 'Strings at run time', 'The initial state'], answer: 1, explain: 'E is inferred from every on map in the configuration.' },
    { q: 'Why is the target state typed <code>NoInfer&lt;S&gt;</code>?', options: ['Speed', 'So a typo is an error instead of a new state name', 'To make it optional', 'It is required by Record'], answer: 1, explain: 'Without NoInfer, the target would add itself to S.' },
    { q: 'In the Flow builder, what is the context type of the third step?', options: ['The input only', 'The input plus the outputs of steps 1 and 2', 'any', 'The output of step 2 only'], answer: 1, explain: 'Each step widens Ctx with Ctx &amp; Out.' },
    { q: 'In a saga, in which order run the compensations?', options: ['Original order', 'Reverse order, newest first', 'Random', 'All at once'], answer: 1, explain: 'Undo the most recent change first.' }
  ],
  project: {
    id: 'cw-saga',
    title: 'Project: An order saga',
    instructions: `<p>Build a <code>Saga</code> builder with compensation, then use it for an order:</p>
      <ul>
        <li><code>new Saga&lt;Input&gt;()</code>, <code>.step(name, run, compensate?)</code> where <code>run(ctx)</code> returns a promise of new context fields (as in the Flow builder) and <code>compensate(ctx)</code> receives the context <b>including</b> what that step added.</li>
        <li><code>run(input)</code> returns <code>{ ok: true; context }</code>, or after a failure, runs the compensations of the finished steps in reverse and returns <code>{ ok: false; failedStep; error; compensated: Names[] }</code> (the names whose compensation ran; steps without one are skipped). If a compensation throws, record it as <code>"NAME (failed)"</code> in <code>compensated</code> and keep going.</li>
        <li>Then build <code>orderSaga</code> for input <code>{ orderId: string; amount: number }</code> with steps <code>reserve</code> (adds <code>reservationId: "R-" + orderId</code>; compensate pushes <code>"release R-…"</code> to an exported <code>actions</code> array), <code>charge</code> (throws <code>Error("card declined")</code> if amount &gt; 500, otherwise adds <code>paymentId: "P-" + orderId</code>; compensate pushes <code>"refund P-…"</code>) and <code>ship</code> (throws <code>Error("no courier")</code> if the order id starts with <code>"X"</code>, otherwise adds <code>trackingId</code>).</li>
      </ul>`,
    starter: ts`const actions: string[] = [];
`,
    hint: 'Store steps as { name, run, compensate? } with any-typed context internally. Keep a list of finished steps with the context after each one, so each compensation gets the context its step produced.',
    solution: ts`const actions: string[] = [];

type SagaStep = { name: string; run: (ctx: any) => Promise<object>; compensate?: (ctx: any) => Promise<void> };
type SagaResult<Ctx, Names> =
  | { ok: true; context: Ctx }
  | { ok: false; failedStep: Names; error: string; compensated: string[] };

class Saga<In extends object, Ctx extends object = In, Names extends string = never> {
  constructor(private steps: SagaStep[] = []) {}

  step<N extends string, Out extends object>(
    name: N,
    run: (ctx: Ctx) => Promise<Out>,
    compensate?: (ctx: Ctx & Out) => Promise<void>
  ): Saga<In, Ctx & Out, Names | N> {
    return new Saga<In, Ctx & Out, Names | N>([...this.steps, { name, run, compensate }]);
  }

  async run(input: In): Promise<SagaResult<Ctx, Names>> {
    let ctx: object = input;
    const done: { step: SagaStep; ctx: object }[] = [];
    for (const step of this.steps) {
      try {
        ctx = { ...ctx, ...(await step.run(ctx)) };
        done.push({ step, ctx });
      } catch (e) {
        const compensated: string[] = [];
        for (const d of done.reverse()) {
          if (!d.step.compensate) continue;
          try { await d.step.compensate(d.ctx); compensated.push(d.step.name); }
          catch { compensated.push(d.step.name + " (failed)"); }
        }
        return { ok: false, failedStep: step.name as Names, error: e instanceof Error ? e.message : String(e), compensated };
      }
    }
    return { ok: true, context: ctx as Ctx };
  }
}

const orderSaga = new Saga<{ orderId: string; amount: number }>()
  .step("reserve",
    async (c) => ({ reservationId: "R-" + c.orderId }),
    async (c) => { actions.push("release " + c.reservationId); })
  .step("charge",
    async (c) => {
      if (c.amount > 500) throw new Error("card declined");
      return { paymentId: "P-" + c.orderId };
    },
    async (c) => { actions.push("refund " + c.paymentId); })
  .step("ship", async (c) => {
    if (c.orderId.startsWith("X")) throw new Error("no courier");
    return { trackingId: "T-" + c.orderId };
  });`,
    tests: ts`
test('happy path', async () => {
  const r = await orderSaga.run({ orderId: "7", amount: 20 });
  assertEqual(r, { ok: true, context: { orderId: "7", amount: 20, reservationId: "R-7", paymentId: "P-7", trackingId: "T-7" } });
});
test('ship fails: refund then release', async () => {
  actions.length = 0;
  const r = await orderSaga.run({ orderId: "X9", amount: 20 });
  assertEqual(r, { ok: false, failedStep: "ship", error: "no courier", compensated: ["charge", "reserve"] });
  assertEqual(actions, ["refund P-X9", "release R-X9"]);
});
test('charge fails: only release', async () => {
  actions.length = 0;
  const r = await orderSaga.run({ orderId: "8", amount: 900 });
  assertEqual([r.ok ? "" : r.failedStep, actions], ["charge", ["release R-8"]]);
});
test('failing compensation', async () => {
  const s = new Saga<{}>()
    .step("a", async () => ({}), async () => { throw new Error("oops"); })
    .step("b", async () => { throw new Error("stop"); });
  assertEqual(await s.run({}), { ok: false, failedStep: "b", error: "stop", compensated: ["a (failed)"] });
});
// @check: compensation sees what its step added
() => { new Saga<{ id: string }>().step("x", async () => ({ n: 1 }), async (c) => { typeIs<Equal<typeof c.n, number>>(); }); };
const r = await orderSaga.run({ orderId: "1", amount: 1 });
if (!r.ok) typeIs<Equal<typeof r.failedStep, "reserve" | "charge" | "ship">>();
// @ts-expect-error
() => { orderSaga.run({ orderId: 1, amount: 1 }); };
// @end
`
  }
});
