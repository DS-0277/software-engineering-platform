window.LESSONS.push({
  id: 'build-buy-open',
  title: 'Build, buy or open source',
  summary: 'Control, cost, licences and support.',
  sections: [
    {
      heading: 'Three ways to get a part',
      html: `
<p>Nobody builds everything. For each part you have three ways:</p>
<ul><li><b>Build:</b> you have full control, and full work, also in five years.</li><li><b>Buy (or rent):</b> somebody else does the work. You pay, and you do it their way.</li><li><b>Open source:</b> you may use, read and change the code. It costs nothing to begin with. Looking after it is on you.</li></ul>
<p>The rule from the <a href="../project-management/index.html">Project Management course</a> helps here too: build what makes you different, take what everybody needs.</p>
`
    },
    {
      heading: 'Licences in five minutes',
      html: `
<p>Open source doesn't mean "without rules". Every package has a <b>licence</b>. Roughly:</p>
<div class="tbl"><table><tr><th>Kind</th><th>Examples</th><th>What it asks of you</th></tr><tr><td>Permissive</td><td>MIT, BSD, Apache 2.0</td><td>Keep the notice. Otherwise you're free</td></tr><tr><td>Copyleft</td><td>GPL</td><td>Who passes the program on must pass on its source too, under the same licence</td></tr><tr><td>Network copyleft</td><td>AGPL</td><td>The same, also if people only use it over the network</td></tr><tr><td>Source available</td><td>BSL and others</td><td>You can read it, but some uses are forbidden. Not open source</td></tr></table></div>
<p>No licence at all means: <b>you may not use it</b>, also when the code is public.</p>
<p>Licences can change. Terraform moved to a source-available licence in 2023, and the open copy OpenTofu was born. Redis changed its licence in 2024, and the copy Valkey appeared. If you need certainty, ask a lawyer. This lesson isn't legal advice.</p>
`
    },
    {
      heading: 'What free costs',
      html: `
<p>You pay for open source with time: updates, reading, finding out why something doesn't work. For important parts, find out whether a company offers support. And if a project carries your product: give something back, with money, with a good fault report, or with a repair.</p>
`,
      tip: 'Let a tool list the licences of all packages you use, once a month. It takes a minute and saves a conversation with a lawyer.'
    }
  ],
  exercises: [
    {
      id: 'build-buy-open-1',
      title: 'What does the licence allow?',
      instructions: `<p>Little Oak sells a desktop program to a customer, without its source code.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Fine', 'Ask first', 'Not allowed'],
      items: [
      { text: 'A package under the MIT licence', bucket: 'Fine', why: 'Keep the notice.' },
      { text: 'A package under Apache 2.0', bucket: 'Fine', why: 'Also permissive, with a rule about patents.' },
      { text: 'A package under the GPL', bucket: 'Ask first', why: 'Whoever passes the program on would have to pass on the source too.' },
      { text: 'Code from a public page without any licence', bucket: 'Not allowed', why: 'All rights stay with the author.' },
      { text: 'A database under a source-available licence that forbids competing offers', bucket: 'Ask first', why: 'It depends on what you offer.' },
      { text: 'A tool under the GPL that only the developers use to build the program, and that doesn\'t end up in it', bucket: 'Fine', why: 'You aren\'t passing it on. That\'s usually fine.' }
    ]
    },
    {
      id: 'build-buy-open-2',
      title: 'Sign-in: build or take?',
      instructions: `<p>Plant Clinic needs sign-in with email and forgotten passwords. Jonas: "I can do that in three days." What is the best answer?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Every customer gets the same password."', why: 'Please don\'t.' },
      { text: '"Three days is cheap, go ahead."', why: 'And the attacks, the lost phones, the second factor, the next five years?' },
      { text: '"We take a ready part, open source or bought. Sign-in is the same everywhere, and mistakes in it are dangerous."', why: 'Not special, but risky: the classic case for taking something ready.' },
      { text: '"We leave sign-in out."', why: 'Then everybody sees every photo.' }
    ],
      answer: 2,
      explain: 'Things that are the same everywhere and dangerous when wrong are the best candidates for ready parts.'
    }
  ],
  quiz: [
    { q: 'A package on the internet has no licence. May you use it?', options: ['Yes, it\'s public', 'No. Without a licence, all rights stay with the author', 'Yes, if you name the author'], answer: 1, explain: 'Public doesn\'t mean free to use. Ask the author.' },
    { q: 'What does the GPL ask if you pass on a program that contains such code?', options: ['Nothing', 'A fee', 'That you pass on the source code too, under the same licence'], answer: 2, explain: 'That\'s why companies look closely before they ship it.' },
    { q: 'Which part should Plant Clinic rather build itself?', options: ['The list in which the plant doctor answers photos', 'The card payments', 'The database'], answer: 0, explain: 'That\'s what makes the product special.' }
  ],
  project:
  {
    id: 'build-buy-open-p',
    title: 'Your twelve parts',
    instructions: `<p>Go through your stack sheet, or Plant Clinic. For six parts, decide: build, buy, or open source.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Two parts that you build, and why they make you different', placeholder: '...', rows: 4 }, { label: '2. Two that you buy, and what happens if the company raises its price', placeholder: '...', rows: 4 }, { label: '3. Two that you take as open source, with their licence', placeholder: '...', rows: 4 }, { label: '4. Who looks after them?', placeholder: '...', rows: 4 }],
    checklist: ['Whatever I build makes the product special', 'I looked up the licences', 'Somebody has the job of doing the updates'],
    model: `<p><b>Build:</b> the list in which Lena answers photos, and the calendar with the clinic's rules. That's exactly how they work.</p>
<p><b>Buy:</b> card payments and emails. If the price goes up, we can change: our code only talks to our own small layer around it.</p>
<p><b>Open source:</b> PostgreSQL (its own permissive licence), React (MIT).</p>
<p><b>Looks after them:</b> Kofi, on the first Tuesday of every month.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
