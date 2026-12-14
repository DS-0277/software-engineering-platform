(function () {
  window.LESSONS.push({
    id: 'caching-templates',
    title: 'Prompt Caching and Versioned Templates',
    summary: 'How prompt caching works (a reusable prefix, cache writes and reads, time to live), what it saves in cost and latency, how to structure prompts so they cache well, and managing prompts as versioned templates with variables, tests and safe rollout.',
    sections: [
      {
        heading: 'Reusing the work on a repeated prefix',
        html: `
          <p>Many calls start with the same long text: the system prompt, tool definitions, examples, a product manual, the earlier part of a conversation. Before the model writes anything, it must process all of that input, which costs compute and time.</p>
          <p><b>Prompt caching</b> lets the provider keep the processed state of a prefix for a while. When the next request starts with <b>exactly the same tokens</b>, it reuses that state instead of recomputing it. You get:</p>
          <ul>
            <li><b>Lower cost</b>: cached input tokens are billed at a fraction of the normal price, often about 10%.</li>
            <li><b>Lower latency</b>: time to first token can drop substantially for long prompts.</li>
          </ul>
          <p>Prices and rules differ by provider and change over time. As of late 2026, typical patterns are:</p>
          <ul>
            <li>Some providers cache <b>automatically</b> for prompts above a minimum length (around 1,000 tokens), with no extra charge for writing.</li>
            <li>Others ask you to mark <b>cache breakpoints</b> explicitly, charge a little <b>more</b> for the first write (for example 1.25 times the input price for a 5-minute cache, more for a longer one) and much less for each read (around 0.1 times).</li>
            <li>Caches expire after a <b>time to live</b> (TTL), from a few minutes to an hour, often refreshed each time they are used.</li>
          </ul>
          <p>Always check your provider\'s current documentation for minimum lengths, prices and TTLs.</p>`
      },
      {
        heading: 'Prefix rules',
        html: `
          <p>A cache matches a <b>prefix</b>, token by token from the very start. If one token differs, everything after it is a miss. That gives a simple rule: <b>stable things first, changing things last</b>.</p>
          <table class="tbl">
            <tr><th>Cache-friendly</th><th>Cache-hostile</th></tr>
            <tr><td>Instructions, tools, examples, then documents, then history, then the new message</td><td>The current time or the user\'s name at the top of the system prompt</td></tr>
            <tr><td>Tools always listed in the same order</td><td>Tools in a different order each call</td></tr>
            <tr><td>Documents for one customer kept together and re-sent identically</td><td>Re-shuffled or re-formatted documents each call</td></tr>
            <tr><td>Appending new chat turns at the end</td><td>Editing or summarising early turns every call</td></tr>
          </table>
          <p>The 3D cache scene below sends a series of requests. Watch the green cached prefix grow, the blue new part, and what happens when a timestamp sneaks into the first line.</p>`,
        tip: 'Put "Today is …" and other per-request facts at the end of the context, or in the user message, not at the top of the system prompt.'
      },
      {
        heading: 'Is it worth it?',
        html: `
          <p>With a write premium, caching pays off when a prefix is <b>reused</b> before it expires. With a write cost of 1.25× and a read cost of 0.1×, writing once and reading once already costs 1.35× for two uses instead of 2×. Every further read saves 90% of that prefix\'s price.</p>
          <p>It pays off most for:</p>
          <ul>
            <li>long system prompts or manuals used by many requests,</li>
            <li>multi-turn chats (each turn reuses the previous turns),</li>
            <li>agents that call the model many times with the same tools and growing history,</li>
            <li>many questions about the same long document.</li>
          </ul>
          <p>It helps little for short prompts, one-off requests, and prompts that differ from the first line. Measure it: the response usage reports cached and written tokens separately; track your <b>cache hit rate</b>.</p>`,
        examples: [
          {
            code: `// 1,000 calls within the cache lifetime, each with a 10,000-token fixed prefix and 300 new tokens.
const m = AI.model('balanced-m');            // $1 per million input tokens
const prefix = 10000, fresh = 300, calls = 1000;
const noCache = calls * (prefix + fresh) * m.inPrice / 1e6;
const write = prefix * m.inPrice * 1.25 / 1e6;                       // first call writes the cache
const reads = (calls - 1) * prefix * m.inPrice * 0.1 / 1e6;         // later calls read it
const withCache = write + reads + calls * fresh * m.inPrice / 1e6;
console.log('without caching: $' + noCache.toFixed(2));
console.log('with caching:    $' + withCache.toFixed(2));`
          }
        ]
      },
      {
        heading: 'Prompts as versioned templates',
        html: `
          <p>In production, prompts are <b>configuration</b> that changes behaviour as much as code does. Treat them like code:</p>
          <ul>
            <li><b>Templates with variables.</b> The prompt text has placeholders such as <code>{{customer_name}}</code> and <code>{{documents}}</code>, filled in by code. The template never contains real user data.</li>
            <li><b>An id and a version.</b> For example <code>support-answer@v7</code>, stored in the repository or a prompt registry, together with its model and parameters.</li>
            <li><b>Logged with each call.</b> Every response records which prompt version produced it, so you can trace a bad answer back.</li>
            <li><b>Tested before release.</b> A change runs against the evaluation set (Chapter 9); it ships only if it is at least as good.</li>
            <li><b>Rolled out gradually.</b> Send 5% of traffic to v8, compare, then increase, and keep v7 ready for an instant rollback.</li>
          </ul>`
      },
      {
        heading: 'Template pitfalls',
        html: `
          <ul>
            <li><b>Missing variables.</b> A template rendered with a blank <code>{{order}}</code> gives a confident wrong answer. Fail loudly when a variable is missing.</li>
            <li><b>Injection through variables.</b> User text placed in a template can contain instructions. Put it in tagged blocks, and never inside the instruction part.</li>
            <li><b>Escaping.</b> If a user\'s text contains your closing tag (<code>&lt;/document&gt;</code>), it can break out of its block. Escape or strip it.</li>
            <li><b>Hidden cache breakers.</b> A variable near the top of a template (a name, a date) makes every call a cache miss. Move it down.</li>
          </ul>`
      }
    ],
    mistakes: [
      'Putting a timestamp or user name in the first line, so nothing is ever cached.',
      'Reordering tools or documents between calls.',
      'Assuming caching works on short prompts below the provider\'s minimum.',
      'Editing prompts directly in production without a version, test or rollback.',
      'Rendering templates with missing variables instead of failing.'
    ],
    recap: [
      'Prompt caching reuses the processed state of an identical prefix: cheaper and faster input.',
      'Caches match token by token from the start and expire after a TTL: stable content first, changing content last.',
      'With a write premium, caching pays off once a prefix is reused; track the cache hit rate.',
      'Manage prompts as versioned templates with variables, logged per call, tested and rolled out gradually.',
      'Fail on missing variables, keep user text in tagged blocks, and escape closing tags.'
    ],
    exercises: [
      {
        id: 'ct-friendly',
        kind: 'scenario',
        type: 'choice',
        title: 'Why is the cache hit rate 0%?',
        instructions: '<p>A team turned on caching for a 6,000-token system prompt, but the usage shows no cached tokens at all. The system prompt starts with <code>"Current time: 14:32:07. You are the Oak &amp; Linen assistant…"</code>. What is the fix?</p>',
        options: [
          { text: 'Use a bigger model', why: 'Caching does not depend on model size here.' },
          { text: 'Move the current time to the end (or into the user message), so the long prefix is identical on every call', why: 'Yes. The time changes every second, so the very first tokens never match.' },
          { text: 'Shorten the system prompt below 1,000 tokens', why: 'That would make it too short to cache at all.' },
          { text: 'Set temperature to 0', why: 'Sampling does not affect input caching.' }
        ],
        answer: 1,
        hint: 'Caches match from the first token.'
      },
      {
        id: 'ct-save',
        kind: 'estimate',
        title: 'What caching saves',
        instructions: '<p>A chat feature makes <b>50,000</b> calls a day. Each sends a <b>8,000-token</b> fixed prefix. Input costs <b>$3 per million</b> tokens. Assume <b>90%</b> of calls read the prefix from cache at <b>0.1×</b> the price, and the other 10% write it at <b>1.25×</b>. How many dollars a day does the prefix cost with caching (to the nearest dollar)?</p>',
        answer: 258,
        range: [250, 265],
        unit: 'dollars a day',
        steps: 'Prefix tokens: 50,000 × 8,000 = 400M = $1,200 without caching. With caching: 90% × $1,200 × 0.1 = $108, plus 10% × $1,200 × 1.25 = $150. Total <b>$258</b> a day, a saving of about 78%.',
        hint: 'Work out the uncached price first, then split it 90/10.'
      },
      {
        id: 'ct-render',
        title: 'A safe template renderer',
        instructions: `<p>Write <code>render(template, vars)</code> that replaces every <code>{{name}}</code> (letters, digits and underscores, optional spaces inside the braces like <code>{{ name }}</code>) with <code>String(vars[name])</code>. If a variable used in the template is missing from <code>vars</code> (or is <code>undefined</code>), throw an <code>Error</code> whose message is <code>'missing variable: NAME'</code>. Variables in <code>vars</code> that the template does not use are fine.</p>`,
        starter: `function render(template, vars) {
}

const t = 'You help {{company}} customers.\\n<order>{{ order }}</order>\\nThe customer is {{name}}.';
console.log(render(t, { company: 'Oak & Linen', order: 'A-1234: lamp', name: 'Ana' }));`,
        solution: `function render(template, vars) {
  return template.replace(/\\{\\{\\s*(\\w+)\\s*\\}\\}/g, (_, name) => {
    if (vars[name] === undefined) throw new Error('missing variable: ' + name);
    return String(vars[name]);
  });
}

const t = 'You help {{company}} customers.\\n<order>{{ order }}</order>\\nThe customer is {{name}}.';
console.log(render(t, { company: 'Oak & Linen', order: 'A-1234: lamp', name: 'Ana' }));`,
        tests: `
          test('fills variables', () => assertEqual(render('Hi {{name}}, order {{ id }}.', { name: 'Ana', id: 7 }), 'Hi Ana, order 7.'));
          test('fills repeated variables', () => assertEqual(render('{{a}}-{{a}}', { a: 'x' }), 'x-x'));
          test('throws for a missing variable', () => assertThrows(() => render('Hi {{name}}', {}), 'missing variable: name'));
          test('extra variables are fine', () => assertEqual(render('Hi', { unused: 1 }), 'Hi'));
          test('a falsy value is not missing', () => assertEqual(render('{{n}} items, {{s}}', { n: 0, s: '' }), '0 items, '));
        `,
        hint: 'One regular expression with a replace callback; check for undefined, not for falsy.'
      }
    ],
    quiz: [
      { q: 'What does prompt caching reuse?', options: ['The processed state of an identical prompt prefix', 'Previous answers', 'The user\'s browser cache', 'The model weights'], answer: 0, explain: 'Input processing for the matching prefix is skipped.' },
      { q: 'One token changes in the first line. What is cached?', options: ['Nothing after that point', 'Everything except that token', 'Everything', 'Only the last line'], answer: 0, explain: 'Prefix matching is token by token from the start.' },
      { q: 'Best place for "Today is 3 March"?', options: ['Near the end, or in the user message', 'The first line of the system prompt', 'In every tool description', 'Nowhere, ever'], answer: 0, explain: 'Keep the stable prefix stable.' },
      { q: 'Cached input tokens typically cost…', options: ['A fraction of the normal input price', 'Double', 'The same', 'Nothing at all, always'], answer: 0, explain: 'Often about 10%, depending on the provider.' },
      { q: 'Why log the prompt version with every call?', options: ['To trace a bad answer back to the prompt that produced it', 'Providers require it', 'It improves caching', 'It lowers cost'], answer: 0, explain: 'Versions make behaviour traceable.' },
      { q: 'A template variable is missing at render time. Best behaviour?', options: ['Fail loudly', 'Leave it blank', 'Insert "unknown"', 'Use the previous user\'s value'], answer: 0, explain: 'A silent blank gives confident wrong answers.' }
    ],
    project: {
      id: 'ct-project',
      title: 'A prompt registry with rollout',
      instructions: `<p>Build a small prompt registry. Write <code>createRegistry()</code> returning:</p>
        <ul>
          <li><code>add(id, version, { template, model, temperature })</code>: stores a version. Throw if that id and version already exist (versions are immutable).</li>
          <li><code>setRollout(id, { stable, canary, percent })</code>: <code>canary</code> may be <code>null</code>.</li>
          <li><code>pick(id, userId)</code>: returns the version for this user. Compute a bucket from the user id: the sum of its character codes modulo 100. If there is a canary and <code>bucket &lt; percent</code>, return the canary version, otherwise the stable one.</li>
          <li><code>build(id, userId, vars)</code>: picks the version, renders its template (replace <code>{{name}}</code>, throwing <code>'missing variable: NAME'</code> for missing ones) and returns <code>{ prompt: id + '@' + version, model, temperature, system }</code>.</li>
        </ul>`,
      starter: `function createRegistry() {
}

const reg = createRegistry();
reg.add('support', 'v7', { template: 'You help {{company}} customers. Be brief.', model: 'balanced-m', temperature: 0.2 });
reg.add('support', 'v8', { template: 'You help {{company}} customers. Answer in at most 3 sentences.', model: 'balanced-m', temperature: 0.2 });
reg.setRollout('support', { stable: 'v7', canary: 'v8', percent: 10 });
for (const u of ['ana', 'ben', 'chen', 'dara', 'eve']) console.log(u, reg.build('support', u, { company: 'Oak & Linen' }).prompt);`,
      solution: `function createRegistry() {
  const versions = {};
  const rollouts = {};
  const bucketOf = (userId) => [...userId].reduce((s, ch) => s + ch.charCodeAt(0), 0) % 100;
  const render = (t, vars) => t.replace(/\\{\\{\\s*(\\w+)\\s*\\}\\}/g, (_, n) => {
    if (vars[n] === undefined) throw new Error('missing variable: ' + n);
    return String(vars[n]);
  });
  return {
    add(id, version, spec) {
      const key = id + '@' + version;
      if (versions[key]) throw new Error(key + ' already exists');
      versions[key] = spec;
    },
    setRollout(id, plan) { rollouts[id] = plan; },
    pick(id, userId) {
      const r = rollouts[id];
      if (!r) throw new Error('no rollout for ' + id);
      return r.canary && bucketOf(userId) < r.percent ? r.canary : r.stable;
    },
    build(id, userId, vars) {
      const version = this.pick(id, userId);
      const spec = versions[id + '@' + version];
      return { prompt: id + '@' + version, model: spec.model, temperature: spec.temperature, system: render(spec.template, vars) };
    }
  };
}

const reg = createRegistry();
reg.add('support', 'v7', { template: 'You help {{company}} customers. Be brief.', model: 'balanced-m', temperature: 0.2 });
reg.add('support', 'v8', { template: 'You help {{company}} customers. Answer in at most 3 sentences.', model: 'balanced-m', temperature: 0.2 });
reg.setRollout('support', { stable: 'v7', canary: 'v8', percent: 10 });
for (const u of ['ana', 'ben', 'chen', 'dara', 'eve']) console.log(u, reg.build('support', u, { company: 'Oak & Linen' }).prompt);`,
      tests: `
        const make = () => { const r = createRegistry(); r.add('s', 'v1', { template: 'Hi {{who}}', model: 'fast-s', temperature: 0 }); r.add('s', 'v2', { template: 'Hello {{who}}', model: 'balanced-m', temperature: 0.3 }); return r; };
        const bucket = (u) => [...u].reduce((s, c) => s + c.charCodeAt(0), 0) % 100;
        test('versions are immutable', () => assertThrows(() => make().add('s', 'v1', { template: 'x', model: 'fast-s', temperature: 0 })));
        test('no canary means stable for everyone', () => { const r = make(); r.setRollout('s', { stable: 'v1', canary: null, percent: 50 }); assertEqual(['a', 'b', 'zz', 'dara'].map((u) => r.pick('s', u)), ['v1', 'v1', 'v1', 'v1']); });
        test('users below the percent get the canary', () => { const r = make(); r.setRollout('s', { stable: 'v1', canary: 'v2', percent: 10 }); for (const u of ['ana', 'ben', 'chen', 'dara', 'eve', 'x']) assertEqual(r.pick('s', u), bucket(u) < 10 ? 'v2' : 'v1'); });
        test('100% canary sends everyone to it', () => { const r = make(); r.setRollout('s', { stable: 'v1', canary: 'v2', percent: 100 }); assertEqual(r.pick('s', 'anyone'), 'v2'); });
        test('build renders and labels the prompt', () => { const r = make(); r.setRollout('s', { stable: 'v1', canary: null, percent: 0 }); assertEqual(r.build('s', 'ana', { who: 'Ana' }), { prompt: 's@v1', model: 'fast-s', temperature: 0, system: 'Hi Ana' }); });
        test('build throws for a missing variable', () => { const r = make(); r.setRollout('s', { stable: 'v2', canary: null, percent: 0 }); assertThrows(() => r.build('s', 'ana', {}), 'missing variable: who'); });
      `,
      hint: 'Store versions under "id@version"; the bucket is a stable hash of the user id, so each user always sees the same version.'
    }
  });
})();
