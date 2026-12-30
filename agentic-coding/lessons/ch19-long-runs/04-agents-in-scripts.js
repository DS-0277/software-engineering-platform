window.LESSONS.push({
  id: 'agents-in-scripts',
  title: 'Agents in scripts',
  summary: 'Without a chat: input in, JSON out.',
  sections: [
    {
      heading: 'The agent as a command',
      html: `
<p>An agent can be called like any other program:</p>
<p>In Codex, it's <code>codex exec "..."</code>, in Grok Build <code>grok -p "..."</code>. With that, it can go into any script: a loop over 34 files, a Git alias, a nightly job.</p>
`,
      examples: [
        { caption: 'One question, one answer', noRun: true, lang: 'console', code: `$ claude -p "Which functions in src/format have no test? Only the names." \\
    --allowedTools "Read,Grep" --output-format json
{ "result": "pieces, weightText", "is_error": false, "total_cost_usd": 0.031, ... }` }
      ]
    },
    {
      heading: 'Three rules for scripts',
      html: `
<ol><li><b>Look at the exit code and at the errors.</b> An error text isn't an answer. In Claude Code, <code>is_error</code> says so</li><li><b>Demand a form.</b> "Answer with JSON: file, line, reason", best with a schema. And then <b>check</b> whether it fits</li><li><b>Per call, one small job.</b> Loop over 34 files with 34 fresh sessions: each has an empty shelf, and if number 17 goes wrong, there are still 33</li></ol>
<p>And the most important question first: <b>does it need an agent at all?</b> Whatever can be calculated is done by a normal line in the script. Only what has to be understood goes to the agent.</p>
`
    }
  ],
  exercises: [
    {
      id: 'agents-in-scripts-1',
      title: 'A loop with a budget',
      instructions: `<p>The script has photo descriptions written for all the pages. <code>agent()</code> is a stand-in: it costs money, sometimes fails, and sometimes chats instead of answering. Make the script robust.</p>`,
      kind: 'code',
      files: {
      'agent.js': `// stand-in for: claude -p "..." --output-format json
const replies = {
  'bread.html': { result: '{"alt":"Rye loaves on a wooden board"}', cost: 0.04 },
  'cheese.html': { result: 'Of course! Here is a nice description: ...', cost: 0.05 },
  'fish.html': { result: 'API Error: overloaded', is_error: true, cost: 0 },
  'honey.html': { result: '{"alt":"Three jars of honey in the sun"}', cost: 0.04 },
  'jam.html': { result: '{"alt":""}', cost: 0.03 },
  'plums.html': { result: '{"alt":"A crate of blue plums"}', cost: 0.9 }
};
const calls = [];
function agent(file) { calls.push(file); return { is_error: false, ...replies[file] }; }`,
      'describe.js': `// returns { done: { file: alt }, failed: [file], cost }
function describeAll(files, budget) {
  const done = {};
  for (const f of files) {
    done[f] = JSON.parse(agent(f).result).alt;
  }
  return { done, failed: [], cost: 0 };
}

console.log(describeAll(['bread.html', 'honey.html'], 1));`
    },
      goals: [
      { t: 'Good answers are taken over, and <code>cost</code> says what they cost', js: `const r = describeAll(['bread.html', 'honey.html'], 1); return same(r.done, { 'bread.html': 'Rye loaves on a wooden board', 'honey.html': 'Three jars of honey in the sun' }) && r.failed.length === 0 && r.cost > 0;` },
      { t: 'Errors, chatter and empty answers land in <code>failed</code>, and the loop goes on', js: `const r = describeAll(['cheese.html', 'fish.html', 'jam.html', 'bread.html'], 1); return same(r.failed, ['cheese.html', 'fish.html', 'jam.html']) && 'bread.html' in r.done;` },
      { t: 'The costs are added up correctly, also after an error', js: `return Math.abs(describeAll(['bread.html', 'honey.html', 'fish.html'], 1).cost - 0.08) < 0.0001;` },
      { t: 'When the budget has been used up, no further call is made, and the rest is in <code>failed</code>', js: `calls.length = 0; const r = describeAll(['plums.html', 'bread.html', 'honey.html'], 0.5); return calls.length === 1 && same(r.failed, ['bread.html', 'honey.html']);` }
    ],
      done: 'Three out of six are finished, three are on a list, and it cost as much as you\'d allowed. That\'s what a good script for the night looks like.',
      hint: 'Before each call: <code>if (cost &gt;= budget)</code>. Around the reading: <code>try { ... } catch { failed.push(f); }</code>.',
      solution: `=== describe.js
// returns { done: { file: alt }, failed: [file], cost }
function describeAll(files, budget) {
  const done = {};
  const failed = [];
  let cost = 0;
  for (const f of files) {
    if (cost >= budget) {
      failed.push(f);
      continue;
    }
    const answer = agent(f);
    cost += answer.cost;
    try {
      const alt = answer.is_error ? '' : JSON.parse(answer.result).alt;
      if (!alt) throw new Error('no text');
      done[f] = alt;
    } catch (e) {
      failed.push(f);
    }
  }
  return { done, failed, cost };
}

console.log(describeAll(['bread.html', 'honey.html'], 1));`
    }
  ],
  quiz: [
    { q: 'What do you check first in the answer of an agent in a script?', options: ['Whether it was an error, and whether it has the agreed form', 'Whether it sounds friendly and confident enough to be passed on', 'Nothing'], answer: 0, explain: 'An error text isn\'t an answer.' },
    { q: 'Why 34 short calls instead of one long one?', options: ['It\'s always cheaper, because short calls get a discount from the maker', 'Each has an empty shelf, and an error only affects one piece', 'Because of the exit code'], answer: 1, explain: 'And you can repeat only the failed ones.' },
    { q: '"Add up the file sizes." Agent or a line of code?', options: ['Agent', 'Both, to compare', 'A line of code'], answer: 2, explain: 'What can be calculated gets calculated.' }
  ],
  project:
  {
    id: 'agents-in-scripts-p',
    title: 'A small script',
    instructions: `<p>Write (or design) a script that calls an agent.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. The job, and why it needs an agent', placeholder: '...', rows: 4 }, { label: '2. The question for one single piece', placeholder: '...', rows: 4 }, { label: '3. The form of the answer, and how you check it', placeholder: '...', rows: 4 }, { label: '4. What happens with an error?', placeholder: '...', rows: 4 }, { label: '5. Budget and rights', placeholder: '...', rows: 4 }],
    checklist: ['I ran it with three pieces first, then with all of them', 'What went wrong is on a list'],
    model: `<p><b>Job:</b> a description for each of the 90 photos. Only somebody who understands pictures can do that.</p>
<p><b>Question:</b> "Describe the photo in at most 12 words. No names of people."</p>
<p><b>Form:</b> JSON with alt. At most 100 characters, otherwise again.</p>
<p><b>Error:</b> onto the list, carry on.</p>
<p><b>Budget:</b> $4. Only Read.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
