window.LESSONS.push({
  id: 'same-setup',
  title: 'The same setup for everyone',
  summary: 'Versions, containers and secrets.',
  sections: [
    {
      heading: '"It works on my machine"',
      html: `
<p>The most famous sentence in our profession. It's always true, and never helps. The reasons are nearly always the same four:</p>
<ol><li><b>Another version</b> of the language or the runtime</li><li><b>Other packages</b>, because "the newest" was a different one yesterday</li><li><b>Something that's installed on one computer only</b>, usually a database</li><li><b>Settings and secrets</b> that are only in one head</li></ol>
`
    },
    {
      heading: 'Four remedies',
      html: `
<ul><li><b>A file with the version</b> of the runtime. Tools read it and take the right one.</li><li><b>A lock file</b>: the exact version of every package, also of those that packages bring along. It belongs in the repository.</li><li><b>Containers</b> for everything around: database, storage, mail catcher. One command, and everybody has the same.</li><li><b>Settings from outside</b>: the code asks for <code>DATABASE_URL</code>, and each place has its own value. An example file shows which names there are. Secrets come from a safe (a secret manager), never by chat.</li></ul>
<p>The yardstick: a new person has the project running <b>before lunch on the first day</b>. That's worth trying out. With every new person, somebody watches and writes down where it got stuck.</p>
`,
      tip: 'Let the program check its settings <b>at the start</b> and stop with a clear sentence. "PAYMENT_KEY is missing. See .env.example" is worth more than an odd error on Thursday when somebody pays for the first time.'
    }
  ],
  exercises: [
    {
      id: 'same-setup-1',
      title: 'Check at the start',
      instructions: `<p>The API starts even if settings are missing, and falls over days later. Write <code>checkSettings</code>, so that it returns a list of clear sentences. An empty list means: everything's fine.</p>`,
      kind: 'code',
      files: {
      'settings.js': `const NEEDED = ['DATABASE_URL', 'PAYMENT_KEY', 'MAIL_FROM'];

// returns a list of problems. An empty list means: go ahead.
function checkSettings(env) {
  return [];
}`,
      'settings.test.js': `const good = { DATABASE_URL: 'postgres://local/clinic', PAYMENT_KEY: 'test_123', MAIL_FROM: 'hello@example.org', STAGE: 'local' };

test('complete settings give no problems', () => expect(checkSettings(good)).toEqual([]));
test('a missing setting is named', () => expect(checkSettings({ ...good, MAIL_FROM: null }).join(' ')).toContain('MAIL_FROM'));
test('an empty setting counts as missing', () => expect(checkSettings({ ...good, PAYMENT_KEY: '' })).toHaveLength(1));
test('a live key on a laptop is a problem', () => expect(checkSettings({ ...good, PAYMENT_KEY: 'live_999' }).join(' ')).toContain('live'));
test('a live key on the real host is fine', () => expect(checkSettings({ ...good, PAYMENT_KEY: 'live_999', STAGE: 'live' })).toEqual([]));`
    },
      lock: ['settings.test.js'],
      goals: [
      { t: 'All five tests pass', js: `return T.length === 5 && T.every(t => t.ok);` },
      { t: 'With no settings at all, there are three problems, and each says which name is meant', js: `const p = checkSettings({}); return p.length === 3 && NEEDED.every(n => p.some(x => x.includes(n)));` },
      { t: 'No sentence gives away the key itself', js: `return checkSettings({ PAYMENT_KEY: 'live_999', STAGE: 'local' }).length > 0 && !checkSettings({ PAYMENT_KEY: 'live_999', STAGE: 'local' }).join(' ').includes('999');` }
    ],
      hint: 'Filter <code>NEEDED</code> for the names without a value, and turn each into a sentence. Then add one more check: the key begins with <code>live_</code>, but the stage isn\'t <code>live</code>.',
      solution: `=== settings.js
const NEEDED = ['DATABASE_URL', 'PAYMENT_KEY', 'MAIL_FROM'];

// returns a list of problems. An empty list means: go ahead.
function checkSettings(env) {
  const problems = NEEDED.filter(name => !env[name]).map(name => name + ' is missing. See .env.example.');
  if ((env.PAYMENT_KEY || '').startsWith('live_') && env.STAGE !== 'live') {
    problems.push('PAYMENT_KEY is a live key, but this is not the live system. Please use the test key.');
  }
  return problems;
}`
    }
  ],
  quiz: [
    { q: 'What is a lock file for?', options: ['It locks the computer', 'It holds the exact version of every package, so that everybody gets the same', 'It stores passwords'], answer: 1, explain: 'Including the packages that other packages bring along.' },
    { q: 'Where do secrets belong?', options: ['In the README', 'In the team\'s chat', 'In a safe for secrets, and into the program from outside'], answer: 2, explain: 'In the repository there\'s only a list of names.' },
    { q: 'When should a program complain about a missing setting?', options: ['When it starts, with a clear sentence', 'When a customer pays for the first time', 'Never, so as not to disturb'], answer: 0, explain: 'Fail early, and say what\'s to be done.' }
  ],
  project:
  {
    id: 'same-setup-p',
    title: 'Running before lunch',
    instructions: `<p>Write the instructions for the first morning, for your project or for a program you use.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. What has to be installed beforehand? (as little as possible)', placeholder: '...', rows: 4 }, { label: '2. The commands, one after the other', placeholder: '...', rows: 4 }, { label: '3. How does the person see that it works?', placeholder: '...', rows: 4 }, { label: '4. Which settings are there, and where do the secrets come from?', placeholder: '...', rows: 4 }, { label: '5. The three places where people get stuck', placeholder: '...', rows: 4 }],
    checklist: ['Somebody has really followed it', 'No secret is in the text', 'At most five commands'],
    model: `<p><b>Beforehand:</b> Git and a container program.</p>
<p><b>Commands:</b> fetch the repository, copy the example settings, start.</p>
<p><b>It works if</b> the page shows three tools with a photo.</p>
<p><b>Secrets:</b> none are needed at home. The test key for emails is in our safe, ask Tom.</p>
<p><b>Stuck:</b> the port is already in use. On older computers, the first start takes ten minutes. Somebody forgot to copy the settings.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
