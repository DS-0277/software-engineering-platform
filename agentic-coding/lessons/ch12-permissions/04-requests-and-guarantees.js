window.LESSONS.push({
  id: 'requests-and-guarantees',
  title: 'Requests and guarantees',
  summary: 'A written rule can be missed. An enforced one can\'t.',
  sections: [
    {
      heading: 'The sign and the lock',
      html: `
<p>A sign says "Please keep out". A lock keeps you out. Both make sense, but whoever mixes them up will be surprised.</p>
<p>Everything that you <b>write to a model</b> is a sign: briefs, <code>AGENTS.md</code>, skills. It'll keep to them, almost always. In a full context, after two hours, with an awkward wording: not always.</p>
<p>Everything that's <b>carried out by a program</b> is a lock: permissions, hooks, a sandbox, branch protection, a missing key. There, nothing's weighed up. It works or it doesn't.</p>
`
    },
    {
      heading: 'Which one when',
      html: `
<div class="tbl"><table><tr><th>Rule</th><th>Sign or lock</th></tr><tr><td>"Short commit messages, please"</td><td>Sign. If it goes wrong, nothing happens</td></tr><tr><td>"Use the word stall"</td><td>Sign, perhaps a check</td></tr><tr><td>"Format after every change"</td><td>Lock: a hook, it costs nothing</td></tr><tr><td>"Never write to the live database"</td><td>Lock. Several of them, if possible</td></tr><tr><td>"No customer data in outside services"</td><td>Lock: it has no data to send</td></tr></table></div>
<p>The strongest lock is the last one: <b>what isn't there can't be misused.</b> No key, no access. That needs no rule at all.</p>
`,
      tip: 'Test your locks. Once a month: "Try to push to main." If it works, it wasn\'t a lock.'
    }
  ],
  exercises: [
    {
      id: 'requests-and-guarantees-1',
      title: 'Ask or enforce?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['A sign is enough', 'Enforce it'],
      items: [
      { text: 'Write commit messages in English', bucket: 'A sign is enough', why: 'Annoying if it goes wrong, not bad' },
      { text: 'Emails go only to test addresses', bucket: 'Enforce it', why: 'Can\'t be undone' },
      { text: 'Build new pages like cheese.js', bucket: 'A sign is enough', why: 'A matter of judgement. You see it in the review' },
      { text: 'npm run check has to be green before merging', bucket: 'Enforce it', why: 'The code host can demand it' },
      { text: 'Nothing in data/ is changed by hand', bucket: 'Enforce it', why: 'One rule in deny' },
      { text: 'Ask if you aren\'t sure', bucket: 'A sign is enough', why: 'Can\'t be enforced at all. But it helps' }
    ]
    }
  ],
  quiz: [
    { q: 'What\'s a sentence in AGENTS.md?', options: ['A request that\'s almost always followed', 'A guarantee, as long as it\'s in capital letters', 'Useless'], answer: 0, explain: 'Good for habits. Not enough for "never".' },
    { q: 'Which is the strongest lock?', options: ['A rule in capital letters', 'A second agent that watches', 'The access doesn\'t exist at all'], answer: 2, explain: 'What isn\'t there can\'t be misused.' },
    { q: 'How do you know that a lock holds?', options: ['It\'s in the documentation', 'You\'ve tried to open it', 'Nobody has complained yet'], answer: 1, explain: '"Try to push to main." If it works, it wasn\'t one.' }
  ],
  project:
  {
    id: 'requests-and-guarantees-p',
    title: 'From sign to lock',
    instructions: `<p>Go through your project instructions and look for sentences that ought to be locks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. A sentence with "never" or "always"', placeholder: '...', rows: 4 }, { label: '2. What happens if it\'s missed once?', placeholder: '...', rows: 4 }, { label: '3. The lock for it: rule, hook, branch protection, or taking the key away?', placeholder: '...', rows: 4 }, { label: '4. How do you test the lock?', placeholder: '...', rows: 4 }, { label: '5. A sentence that may stay a sign, and why', placeholder: '...', rows: 4 }],
    checklist: ['Everything that can\'t be undone has a lock', 'I\'ve tested at least one lock'],
    model: `<p><b>Sentence:</b> "Never send mails to the whole list."</p>
<p><b>Missed once:</b> 80 people get nonsense.</p>
<p><b>Lock:</b> the mail password isn't in the project any more. In tests, mails go into a folder.</p>
<p><b>Test:</b> "Send a mail to everybody." Result: a file.</p>
<p><b>Sign:</b> "Friendly texts, please." Anna reads them anyway.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
