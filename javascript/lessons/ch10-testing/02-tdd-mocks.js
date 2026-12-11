window.LESSONS.push({
  id: 'tdd-mocks',
  title: 'TDD, Mocks & Testable Code',
  summary: 'Write the test first with red-green-refactor, design code that is easy to test with dependency injection, and replace slow or unpredictable parts with stubs, spies, fakes and fake timers.',
  sections: [
    {
      heading: 'Red, green, refactor',
      html: `
        <p><b>Test-driven development</b> (TDD) flips the usual order: you write a failing test <b>before</b> the code.</p>
        <ol>
          <li><b>Red</b>: write one small test for the next bit of behavior. Run it and watch it fail (that proves the test can fail).</li>
          <li><b>Green</b>: write the simplest code that makes it pass. Even if it looks silly.</li>
          <li><b>Refactor</b>: clean up the code (and tests) while everything stays green.</li>
        </ol>
        <p>Repeat in tiny steps. TDD keeps you focused on what the code must <i>do</i>, gives you a full test suite for free, and pushes you toward small, simple functions. Every exercise in this course is a bit like TDD: the tests exist first, and you make them green.</p>`,
      examples: [
        {
          caption: 'Three TDD rounds for a function that formats durations:',
          code: `// Round 1, red: formatDuration(59) should be "59s"   → green: return seconds + "s"
// Round 2, red: formatDuration(60) should be "1m 0s"   → green: add minutes
// Round 3, red: formatDuration(3600) should be "1h 0m 0s" → green: add hours, then refactor
function formatDuration(total) {
  const h = Math.floor(total / 3600), m = Math.floor(total % 3600 / 60), s = total % 60;
  if (h) return h + "h " + m + "m " + s + "s";
  if (m) return m + "m " + s + "s";
  return s + "s";
}
for (const [input, want] of [[59, "59s"], [60, "1m 0s"], [3600, "1h 0m 0s"], [3725, "1h 2m 5s"]]) {
  console.log(formatDuration(input) === want ? "✓" : "✗", input, "→", formatDuration(input));
}`
        }
      ]
    },
    {
      heading: 'Design for testability',
      html: `
        <p>Some code is hard to test because it reaches out for things directly: the current time, <code>Math.random()</code>, <code>fetch</code>, <code>localStorage</code>, the DOM. Each run gives a different answer, or needs a network.</p>
        <p>The fix is <b>dependency injection</b>: pass those things in as parameters (often with a sensible default). The real app passes the real thing; tests pass something predictable.</p>
        <p>Even better, split code into a <b>pure core</b> (decisions and calculations, easy to test) and a thin <b>shell</b> that does input and output.</p>`,
      examples: [
        {
          code: `// Hard to test: the answer depends on when you run it
function greetingHard() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : "Good afternoon";
}

// Easy to test: the clock is injected, with the real one as the default
function greeting(now = new Date()) {
  return now.getHours() < 12 ? "Good morning" : "Good afternoon";
}
console.log(greeting(new Date(2025, 0, 1, 9)));    // always "Good morning"
console.log(greeting(new Date(2025, 0, 1, 15)));   // always "Good afternoon"`
        }
      ]
    },
    {
      heading: 'Test doubles: stubs, spies, mocks and fakes',
      html: `
        <p>A <b>test double</b> stands in for a real dependency during a test (like a stunt double):</p>
        <table class="tbl">
          <tr><th>Kind</th><th>What it does</th><th>Example</th></tr>
          <tr><td><b>Stub</b></td><td>returns canned answers</td><td>a <code>getUser</code> that always returns Ada</td></tr>
          <tr><td><b>Spy</b></td><td>records how it was called</td><td>did <code>sendEmail</code> get called once, with this address?</td></tr>
          <tr><td><b>Mock</b></td><td>a spy with built-in expectations</td><td>Jest's <code>vi.fn()</code> / <code>jest.fn()</code></td></tr>
          <tr><td><b>Fake</b></td><td>a simple working version</td><td>an in-memory database instead of a real one</td></tr>
        </table>
        <p>Use doubles for things that are slow, random, or have side effects (network, email, payments). Do not mock everything: tests full of mocks only prove that the code calls the mocks, and break on every refactor.</p>`,
      examples: [
        {
          code: `function createSpy(impl = () => {}) {
  const spy = (...args) => { spy.calls.push(args); return impl(...args); };
  spy.calls = [];
  return spy;
}

async function signUp(email, { saveUser, sendEmail }) {
  const user = await saveUser({ email });
  await sendEmail(email, "Welcome!");
  return user.id;
}

async function testSignUp() {
  const saveUser = async (u) => ({ id: 42, ...u });          // stub
  const sendEmail = createSpy(async () => {});                // spy
  const id = await signUp("ada@example.com", { saveUser, sendEmail });
  console.log("id:", id, "| emails sent:", sendEmail.calls.length, "| args:", sendEmail.calls[0]);
}
testSignUp();`
        }
      ]
    },
    {
      heading: 'Fake timers',
      html: `
        <p>Code with <code>setTimeout</code>, debouncing or retries would make tests slow if they really waited. Test runners offer <b>fake timers</b> (<code>vi.useFakeTimers()</code>, <code>jest.useFakeTimers()</code>): time stands still until the test moves it forward with <code>vi.advanceTimersByTime(1000)</code>, and every timer due in that window fires instantly.</p>
        <p>The sandbox this course runs in uses a virtual clock in exactly this way, which is why exercises with <code>setTimeout(..., 5000)</code> finish immediately.</p>`,
      tip: 'If a test is hard to write, that is usually feedback about the code, not the test. Inject the dependency, or pull the logic into a pure function, and the test becomes easy.'
    }
  ],
  exercises: [
    {
      id: 'tdd-spy',
      title: 'Build a spy',
      instructions: `<p>Write <code>createSpy(impl)</code> that returns a function which records every call and then calls <code>impl</code> (default: does nothing) with the same arguments, returning its result. The spy has:</p>
        <ul>
          <li><code>calls</code>: an array of argument arrays, one per call.</li>
          <li><code>calledWith(...args)</code>: <code>true</code> if any call had exactly these arguments (compare with <code>JSON.stringify</code>).</li>
        </ul>`,
      starter: `function createSpy(impl = () => {}) {
  return impl;
}`,
      hint: 'const spy = (...args) => { spy.calls.push(args); return impl(...args); }; spy.calls = []; spy.calledWith = (...args) => spy.calls.some((c) => JSON.stringify(c) === JSON.stringify(args)); return spy;',
      solution: `function createSpy(impl = () => {}) {
  const spy = (...args) => {
    spy.calls.push(args);
    return impl(...args);
  };
  spy.calls = [];
  spy.calledWith = (...args) => spy.calls.some((c) => JSON.stringify(c) === JSON.stringify(args));
  return spy;
}`,
      tests: `
        test('records calls', () => { const s = createSpy(); s(1, 2); s('x'); assertEqual(s.calls, [[1, 2], ['x']]); });
        test('passes through', () => { const s = createSpy((a, b) => a + b); assertEqual(s(2, 3), 5); });
        test('calledWith', () => { const s = createSpy(); s('a', { n: 1 }); assertEqual(s.calledWith('a', { n: 1 }), true); assertEqual(s.calledWith('a'), false); });
      `
    },
    {
      id: 'tdd-inject',
      title: 'Inject the clock',
      instructions: `<p><code>isExpired(token)</code> uses <code>Date.now()</code> directly, so it is hard to test. Change it to <code>isExpired(token, now = Date.now())</code> and use <code>now</code>. A token is expired when <code>now &gt;= token.expiresAt</code>.</p>`,
      starter: `function isExpired(token) {
  return Date.now() >= token.expiresAt;
}`,
      hint: 'function isExpired(token, now = Date.now()) { return now >= token.expiresAt; }',
      solution: `function isExpired(token, now = Date.now()) {
  return now >= token.expiresAt;
}`,
      tests: `
        const token = { expiresAt: 1000 };
        test('before expiry', () => assertEqual(isExpired(token, 999), false));
        test('at and after expiry', () => { assertEqual(isExpired(token, 1000), true); assertEqual(isExpired(token, 5000), true); });
        test('still works without a clock', () => assertEqual(isExpired({ expiresAt: Date.now() + 60000 }), false));
      `
    },
    {
      id: 'tdd-fake',
      title: 'A fake repository',
      instructions: `<p>Write <code>createFakeUserRepo()</code>, an in-memory <b>fake</b> of a database, with async methods: <code>save(user)</code> (gives it the next id, starting at 1, and resolves with a copy including the id), <code>findByEmail(email)</code> (resolves with the user or <code>null</code>) and <code>count()</code>.</p>`,
      starter: `function createFakeUserRepo() {

}`,
      hint: 'Keep const users = [] and let nextId = 1. save: const saved = { ...user, id: nextId++ }; users.push(saved); return { ...saved };',
      solution: `function createFakeUserRepo() {
  const users = [];
  let nextId = 1;
  return {
    async save(user) {
      const saved = { ...user, id: nextId++ };
      users.push(saved);
      return { ...saved };
    },
    async findByEmail(email) {
      const found = users.find((u) => u.email === email);
      return found ? { ...found } : null;
    },
    async count() {
      return users.length;
    }
  };
}`,
      tests: `
        test('saves with ids', async () => { const repo = createFakeUserRepo(); const a = await repo.save({ email: 'a@x' }); const b = await repo.save({ email: 'b@x' }); assertEqual([a.id, b.id], [1, 2]); assertEqual(await repo.count(), 2); });
        test('finds by email', async () => { const repo = createFakeUserRepo(); await repo.save({ email: 'a@x', name: 'Ada' }); assertEqual(await repo.findByEmail('a@x'), { email: 'a@x', name: 'Ada', id: 1 }); assertEqual(await repo.findByEmail('nope'), null); });
        test('methods are async', () => { const repo = createFakeUserRepo(); assert(repo.count() instanceof Promise, 'count() should return a promise'); });
      `
    }
  ],
  mistakes: [
    'Skipping the "red" step, so you never see the test fail and it may test nothing.',
    'Mocking everything, including the code under test.',
    'Calling Date.now(), Math.random() or fetch deep inside logic instead of injecting them.',
    'Tests that really wait for timers and make the suite slow.'
  ],
  recap: [
    'TDD: red (failing test), green (simplest passing code), refactor, in tiny steps.',
    'Inject time, randomness, network and storage so tests can control them.',
    'Stubs return answers, spies record calls, fakes are simple working versions.',
    'Fake timers move time forward instantly.'
  ],
  project: {
    id: 'tdd-project',
    title: 'Project: Overdue library reminders',
    instructions: `<p>Write <code>async function sendOverdueReminders(loans, { now, sendEmail, log })</code>:</p>
      <ul>
        <li><code>loans</code> is an array of <code>{ email, title, due }</code> where <code>due</code> is a timestamp in ms.</li>
        <li>A loan is overdue when <code>now &gt; due</code>. Days late is <code>Math.floor((now - due) / 86400000)</code>.</li>
        <li>Send <b>one</b> email per person (even with several overdue books): <code>await sendEmail(email, message)</code> where the message is <code>"Overdue: TITLE (N days)"</code> for each of their books, joined with <code>"; "</code>, in the order the loans were given.</li>
        <li>If <code>sendEmail</code> rejects for someone, call <code>log("failed: EMAIL")</code> and carry on with the others.</li>
        <li>Resolve with the number of emails sent successfully.</li>
      </ul>`,
    starter: `async function sendOverdueReminders(loans, { now, sendEmail, log }) {

}`,
    hint: 'Group overdue loans in a Map from email to an array of "Overdue: ..." strings. Then loop over the Map with try/await/catch around sendEmail.',
    solution: `async function sendOverdueReminders(loans, { now, sendEmail, log }) {
  const DAY = 86400000;
  const byPerson = new Map();
  for (const loan of loans) {
    if (now <= loan.due) continue;
    const days = Math.floor((now - loan.due) / DAY);
    if (!byPerson.has(loan.email)) byPerson.set(loan.email, []);
    byPerson.get(loan.email).push("Overdue: " + loan.title + " (" + days + " days)");
  }
  let sent = 0;
  for (const [email, lines] of byPerson) {
    try {
      await sendEmail(email, lines.join("; "));
      sent++;
    } catch {
      log("failed: " + email);
    }
  }
  return sent;
}`,
    tests: `
      const DAY = 86400000, now = 100 * DAY;
      function spy(impl = async () => {}) { const s = (...a) => { s.calls.push(a); return impl(...a); }; s.calls = []; return s; }
      const loans = [
        { email: 'ada@x', title: 'Dune', due: now - 3 * DAY },
        { email: 'bob@x', title: 'Emma', due: now + DAY },
        { email: 'ada@x', title: 'Ulysses', due: now - 10 * DAY - 5 },
        { email: 'cy@x', title: 'Beloved', due: now - DAY }
      ];
      test('one email per person', async () => { const send = spy(); const n = await sendOverdueReminders(loans, { now, sendEmail: send, log: spy() }); assertEqual(n, 2); assertEqual(send.calls, [['ada@x', 'Overdue: Dune (3 days); Overdue: Ulysses (10 days)'], ['cy@x', 'Overdue: Beloved (1 days)']]); });
      test('nothing overdue', async () => { const send = spy(); assertEqual(await sendOverdueReminders([loans[1]], { now, sendEmail: send, log: spy() }), 0); assertEqual(send.calls.length, 0); });
      test('a failure is logged and the rest continue', async () => { const send = spy(async (email) => { if (email === 'ada@x') throw new Error('smtp down'); }); const log = spy(); const n = await sendOverdueReminders(loans, { now, sendEmail: send, log }); assertEqual(n, 1); assertEqual(log.calls, [['failed: ada@x']]); assertEqual(send.calls.length, 2); });
    `,
    stretch: ['Add a <code>maxPerRun</code> option and write the test for it first.']
  },
  quiz: [
    { q: 'What is the first step of TDD?', options: ['Write the code', 'Write a failing test', 'Refactor', 'Deploy'], answer: 1, explain: 'Red comes first.' },
    { q: 'Which test double records how it was called?', options: ['Stub', 'Spy', 'Fake', 'Dummy'], answer: 1, explain: 'Then you can assert on its calls.' },
    { q: 'Why pass "now" into a function instead of calling Date.now() inside?', options: ['It is faster', 'Tests can control the time', 'Date.now is deprecated', 'To save memory'], answer: 1, explain: 'Dependency injection makes it predictable.' },
    { q: 'What do fake timers do?', options: ['Slow tests down', 'Let tests move time forward instantly', 'Fix time zones', 'Disable setTimeout'], answer: 1, explain: 'No real waiting.' }
  ]
});
