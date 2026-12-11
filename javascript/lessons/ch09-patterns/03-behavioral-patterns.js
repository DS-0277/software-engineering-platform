window.LESSONS.push({
  id: 'behavioral-patterns',
  title: 'Behavioral Patterns',
  summary: 'Patterns for how parts of a program talk to each other: commands with undo, state machines, middleware pipelines, and the mediator.',
  sections: [
    {
      heading: 'Command: actions as objects',
      html: `
        <p>The <b>command</b> pattern turns an action into an object with an <code>execute</code> method (and often an <code>undo</code>). Once actions are values, you can store them, queue them, log them, replay them, and undo them.</p>
        <p>Text editors, drawing apps and games all use it: every change is a command pushed on a history stack.</p>`,
      examples: [
        {
          code: `const doc = { text: "" };

const typeText = (s) => ({
  execute() { doc.text += s; },
  undo() { doc.text = doc.text.slice(0, -s.length); },
  label: "type " + JSON.stringify(s)
});

const history = [];
function run(cmd) { cmd.execute(); history.push(cmd); }
function undo() { const cmd = history.pop(); if (cmd) cmd.undo(); }

run(typeText("Hello"));
run(typeText(", world"));
console.log(doc.text, "| history:", history.map((c) => c.label));
undo();
console.log(doc.text);`
        }
      ]
    },
    {
      heading: 'State machines',
      html: `
        <p>Many bugs come from objects being in an impossible combination of flags: <code>isLoading</code> and <code>hasError</code> both true, or a button clicked twice while a payment is in flight.</p>
        <p>A <b>finite state machine</b> fixes that. The object is always in exactly <b>one named state</b>, and a table says which <b>events</b> move it to which next state. Any event not in the table for the current state is simply ignored (or rejected).</p>
        <p>Traffic lights, form submissions, media players, network requests and game characters are all state machines, whether or not the code admits it.</p>`,
      examples: [
        {
          code: `const machine = {
  idle:    { FETCH: "loading" },
  loading: { OK: "success", FAIL: "error" },
  success: { FETCH: "loading" },
  error:   { RETRY: "loading" }
};

let state = "idle";
function send(event) {
  const next = machine[state][event];
  console.log(state.padEnd(8), "--" + event + "-->", next ?? "(ignored)");
  if (next) state = next;
}
send("FETCH");
send("FETCH");   // ignored: already loading, no double request
send("FAIL");
send("RETRY");
send("OK");`
        }
      ]
    },
    {
      heading: 'Middleware: a chain of handlers',
      html: `
        <p>The <b>chain of responsibility</b> pattern passes a request along a line of handlers. Each one can do some work, stop the chain, or call <code>next()</code> to hand it on.</p>
        <p>Web servers like Express call these <b>middleware</b>: one handler logs, one checks the user is logged in, one parses the body, and the last one answers. Each piece is small and can be reused or reordered.</p>`,
      examples: [
        {
          code: `function createApp() {
  const stack = [];
  return {
    use(fn) { stack.push(fn); },
    handle(req) {
      const res = { status: 200, body: null, log: [] };
      let i = 0;
      const next = () => { const fn = stack[i++]; if (fn) fn(req, res, next); };
      next();
      return res;
    }
  };
}

const app = createApp();
app.use((req, res, next) => { res.log.push("log " + req.path); next(); });
app.use((req, res, next) => {
  if (!req.user) { res.status = 401; res.body = "please log in"; return; }  // stop here
  next();
});
app.use((req, res) => { res.body = "hello " + req.user; });

console.log(app.handle({ path: "/me", user: "ada" }));
console.log(app.handle({ path: "/me" }));`
        }
      ]
    },
    {
      heading: 'Mediator and Observer',
      html: `
        <p>When many parts need to react to each other, wiring them directly creates a tangle: every part knows every other part. A <b>mediator</b> sits in the middle: parts only talk to the mediator, and it decides who else needs to know.</p>
        <p>The <b>observer</b> (event emitter) you already know is a loose kind of mediator: publishers announce events and do not know who listens. A chat room, a form that enables "Submit" when every field is valid, or a game's event bus are typical mediators.</p>
        <table class="tbl">
          <tr><th>Pattern</th><th>Use it when...</th></tr>
          <tr><td>Strategy</td><td>you pick one of several algorithms</td></tr>
          <tr><td>Observer</td><td>many things react to one event</td></tr>
          <tr><td>Command</td><td>actions must be stored, queued or undone</td></tr>
          <tr><td>State machine</td><td>behavior depends on a mode, with rules for changing mode</td></tr>
          <tr><td>Middleware</td><td>a request passes through optional steps</td></tr>
          <tr><td>Mediator</td><td>many parts coordinate, and you want them not to know each other</td></tr>
        </table>`,
      tip: 'When you find several booleans that must change together (isOpen, isLoading, hasError), replace them with one state variable and a table of allowed transitions.'
    }
  ],
  exercises: [
    {
      id: 'beh-light',
      title: 'A traffic light machine',
      instructions: `<p>Write <code>createLight()</code> returning <code>{ state(), send(event) }</code>. It starts <code>"red"</code>. On <code>"TIMER"</code>: red → green → yellow → red. On <code>"POWER_OUT"</code> from any state it goes to <code>"flashing"</code>, and from <code>"flashing"</code> only <code>"POWER_ON"</code> works (back to <code>"red"</code>). Other events are ignored.</p>`,
      starter: `function createLight() {

}`,
      hint: 'A table: { red: { TIMER: "green", POWER_OUT: "flashing" }, green: {...}, yellow: {...}, flashing: { POWER_ON: "red" } }. send: const next = table[current][event]; if (next) current = next;',
      solution: `function createLight() {
  const table = {
    red: { TIMER: "green", POWER_OUT: "flashing" },
    green: { TIMER: "yellow", POWER_OUT: "flashing" },
    yellow: { TIMER: "red", POWER_OUT: "flashing" },
    flashing: { POWER_ON: "red" }
  };
  let current = "red";
  return {
    state: () => current,
    send(event) {
      const next = table[current][event];
      if (next) current = next;
    }
  };
}`,
      tests: `
        test('cycles', () => { const l = createLight(); const seen = [l.state()]; for (let i = 0; i < 3; i++) { l.send('TIMER'); seen.push(l.state()); } assertEqual(seen, ['red', 'green', 'yellow', 'red']); });
        test('power out and back', () => { const l = createLight(); l.send('TIMER'); l.send('POWER_OUT'); assertEqual(l.state(), 'flashing'); l.send('TIMER'); assertEqual(l.state(), 'flashing'); l.send('POWER_ON'); assertEqual(l.state(), 'red'); });
        test('unknown events ignored', () => { const l = createLight(); l.send('HONK'); assertEqual(l.state(), 'red'); });
      `
    },
    {
      id: 'beh-command',
      title: 'A counter with undo',
      instructions: `<p>Write <code>createCounter()</code> returning <code>{ value(), add(n), multiply(n), undo() }</code>. Every <code>add</code> and <code>multiply</code> is a command with <code>execute</code> and <code>undo</code>, kept on a history stack. <code>undo()</code> reverses the most recent one. Start at 0.</p>`,
      starter: `function createCounter() {

}`,
      hint: 'Simplest undo: each command remembers the value before it ran. run(cmd) { cmd.before = value; cmd.execute(); history.push(cmd); } and undo sets value back to cmd.before.',
      solution: `function createCounter() {
  let value = 0;
  const history = [];
  function run(apply) {
    const cmd = {
      before: value,
      execute() { value = apply(value); },
      undo() { value = cmd.before; }
    };
    cmd.execute();
    history.push(cmd);
  }
  return {
    value: () => value,
    add: (n) => run((v) => v + n),
    multiply: (n) => run((v) => v * n),
    undo() { const cmd = history.pop(); if (cmd) cmd.undo(); }
  };
}`,
      tests: `
        test('runs commands', () => { const c = createCounter(); c.add(5); c.multiply(3); assertEqual(c.value(), 15); });
        test('undo in reverse order', () => { const c = createCounter(); c.add(2); c.multiply(10); c.add(1); c.undo(); assertEqual(c.value(), 20); c.undo(); assertEqual(c.value(), 2); c.undo(); c.undo(); assertEqual(c.value(), 0); });
      `
    },
    {
      id: 'beh-middleware',
      title: 'Run a middleware chain',
      instructions: `<p>Write <code>runChain(handlers, ctx)</code>. Each handler is called as <code>handler(ctx, next)</code>; calling <code>next()</code> runs the next handler. If a handler does not call <code>next</code>, the chain stops. Return <code>ctx</code> at the end.</p>`,
      starter: `function runChain(handlers, ctx) {

}`,
      hint: 'let i = 0; const next = () => { const h = handlers[i++]; if (h) h(ctx, next); }; next(); return ctx;',
      solution: `function runChain(handlers, ctx) {
  let i = 0;
  const next = () => {
    const handler = handlers[i++];
    if (handler) handler(ctx, next);
  };
  next();
  return ctx;
}`,
      tests: `
        test('runs in order', () => { const ctx = runChain([(c, n) => { c.log.push('a'); n(); }, (c, n) => { c.log.push('b'); n(); }], { log: [] }); assertEqual(ctx.log, ['a', 'b']); });
        test('stops when next is not called', () => { const ctx = runChain([(c) => { c.log.push('guard'); }, (c) => { c.log.push('never'); }], { log: [] }); assertEqual(ctx.log, ['guard']); });
        test('code after next runs on the way back', () => { const ctx = runChain([(c, n) => { c.log.push('in'); n(); c.log.push('out'); }, (c) => c.log.push('handler')], { log: [] }); assertEqual(ctx.log, ['in', 'handler', 'out']); });
      `
    }
  ],
  mistakes: [
    'Using several booleans that can contradict each other instead of one state.',
    'Forgetting to call next() in middleware, so requests hang.',
    'Commands whose undo does not exactly reverse execute.',
    'Every component talking to every other component instead of through an event bus or mediator.'
  ],
  recap: [
    'Command: actions as objects, so they can be stored, queued and undone.',
    'State machine: one named state and a table of allowed transitions.',
    'Middleware (chain of responsibility): small handlers that pass a request along with next().',
    'Mediator and observer decouple parts that need to react to each other.'
  ],
  project: {
    id: 'beh-project',
    title: 'Project: A vending machine',
    instructions: `<p>Write <code>createVendingMachine(prices)</code> (e.g. <code>{ cola: 150, chips: 100 }</code>, in cents) as a state machine with states <code>"idle"</code>, <code>"paying"</code> and <code>"out_of_service"</code>. It returns:</p>
      <ul>
        <li><code>state()</code> and <code>credit()</code>.</li>
        <li><code>insert(cents)</code>: allowed in idle or paying; adds credit and moves to paying.</li>
        <li><code>choose(item)</code>: only in paying. If credit is enough, return <code>{ item, change }</code>, set credit to 0 and go to idle. If not enough or unknown item, return <code>null</code> and stay.</li>
        <li><code>cancel()</code>: in paying, return the credit as a number, set it to 0, go to idle. Otherwise return 0.</li>
        <li><code>breakDown()</code> moves to out_of_service from anywhere (credit is kept); <code>repair()</code> moves it back to idle, or paying if there is credit.</li>
      </ul>
      <p>In out_of_service, insert, choose and cancel do nothing (choose returns <code>null</code>, cancel returns 0).</p>`,
    starter: `function createVendingMachine(prices) {

}`,
    hint: 'Keep let state = "idle", credit = 0. Start each method by checking the state and returning early when the action is not allowed.',
    solution: `function createVendingMachine(prices) {
  let state = "idle";
  let credit = 0;
  return {
    state: () => state,
    credit: () => credit,
    insert(cents) {
      if (state === "out_of_service") return;
      credit += cents;
      state = "paying";
    },
    choose(item) {
      if (state !== "paying") return null;
      const price = prices[item];
      if (price === undefined || credit < price) return null;
      const change = credit - price;
      credit = 0;
      state = "idle";
      return { item, change };
    },
    cancel() {
      if (state !== "paying") return 0;
      const back = credit;
      credit = 0;
      state = "idle";
      return back;
    },
    breakDown() { state = "out_of_service"; },
    repair() {
      if (state === "out_of_service") state = credit > 0 ? "paying" : "idle";
    }
  };
}`,
    tests: `
      const prices = { cola: 150, chips: 100 };
      test('buy with change', () => { const m = createVendingMachine(prices); m.insert(100); m.insert(100); assertEqual(m.state(), 'paying'); assertEqual(m.choose('cola'), { item: 'cola', change: 50 }); assertEqual(m.state(), 'idle'); assertEqual(m.credit(), 0); });
      test('not enough credit', () => { const m = createVendingMachine(prices); m.insert(50); assertEqual(m.choose('chips'), null); assertEqual(m.state(), 'paying'); assertEqual(m.cancel(), 50); assertEqual(m.state(), 'idle'); });
      test('choose while idle', () => { const m = createVendingMachine(prices); assertEqual(m.choose('cola'), null); assertEqual(m.cancel(), 0); });
      test('out of service', () => { const m = createVendingMachine(prices); m.insert(100); m.breakDown(); m.insert(100); assertEqual(m.credit(), 100); assertEqual(m.choose('chips'), null); assertEqual(m.cancel(), 0); m.repair(); assertEqual(m.state(), 'paying'); assertEqual(m.choose('chips'), { item: 'chips', change: 0 }); });
    `,
    stretch: ['Track stock per item and refuse items that are sold out.']
  },
  quiz: [
    { q: 'Which pattern makes undo easy?', options: ['Singleton', 'Command', 'Adapter', 'Facade'], answer: 1, explain: 'Each action knows how to reverse itself.' },
    { q: 'In a state machine, an event that has no transition from the current state...', options: ['Crashes', 'Is ignored or rejected', 'Resets the machine', 'Goes to a random state'], answer: 1, explain: 'Only listed transitions are allowed.' },
    { q: 'In middleware, what stops the chain?', options: ['Returning true', 'Not calling next()', 'Throwing always', 'Calling next twice'], answer: 1, explain: 'Without next(), later handlers never run.' },
    { q: 'A mediator...', options: ['Lets parts coordinate without knowing each other', 'Creates objects', 'Caches results', 'Sorts arrays'], answer: 0, explain: 'Everyone talks to the middle.' }
  ]
});
