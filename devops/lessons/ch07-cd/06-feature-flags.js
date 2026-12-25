window.LESSONS.push({
  id: 'feature-flags',
  title: 'Feature flags',
  summary: 'Releasing without deploying, a kill switch for emergencies, and cleaning up old flags.',
  sections: [
    {
      heading: 'Two different moments',
      html: `
<p><b>Deploying</b> means: the new code is running. <b>Releasing</b> means: the guests can see it. Without flags, both happen at the same moment. A <b>feature flag</b> separates them:</p>
`,
      examples: [
        { caption: 'A flag in the code', noRun: true, lang: 'js', code: `if (flags.isOn('gift-cards', { guest: guest.id })) {
  showGiftCards();
}` }
      ]
    },
    {
      heading: 'What this gives you',
      html: `
<p>The answer comes from outside, from a file or a service, and can change while the program is running. So you can go live without a deployment, and switch off in a second.</p>
`
    },
    {
      heading: 'Four kinds of flags',
      html: `
<div class="tbl"><table><tr><th>Kind</th><th>Lives</th><th>Example</th></tr><tr><td><b>Release</b></td><td>Days to weeks</td><td>Hide the gift cards until they are ready</td></tr><tr><td><b>Kill switch</b></td><td>Forever</td><td>Switch off recommendations when the server is overloaded</td></tr><tr><td><b>Experiment</b></td><td>Weeks</td><td>Half of the guests see a green button</td></tr><tr><td><b>Permission</b></td><td>Forever</td><td>Only members see the archive</td></tr></table></div>
`
    },
    {
      heading: 'The bill for flags',
      html: `
<p>Every flag doubles the number of possible states. Ten flags make 1,024 combinations, and nobody tests them all. So each release flag gets an <b>owner</b> and an <b>end date</b>, and removing it belongs to the task. Old flags have ruined whole companies: in 2012 a trading firm switched on a flag whose old meaning was still in the code of one server, and lost about 440 million dollars in 45 minutes.</p>
<p>Also decide what happens when the flag service itself does not answer. A program must then go on with a sensible default.</p>
`,
      tip: 'A kill switch that was never tried is a hope. Turn it off once a quarter, at a quiet moment.'
    }
  ],
  exercises: [
    {
      id: 'feature-flags-1',
      title: 'Clean up',
      instructions: `<p>The gift cards have been visible to everybody for a month. Remove the flag <code>gift-cards</code> from the code <b>and</b> from <code>flags.json</code>, and delete the old branch of the code. The tests must stay green.</p>`,
      kind: 'ops',
      files: {
      'src/checkout.js': `const flags = require('../flags.json');

function ways() {
  if (flags['gift-cards'].percent === 100) {
    return ['card', 'cash', 'gift card'];
  } else {
    return ['card', 'cash'];
  }
}

module.exports = { ways };
`,
      'flags.json': `{
  "gift-cards": { "percent": 100 },
  "loyalty-points": { "percent": 0 }
}
`,
      'test/checkout.test.js': `const test = require('node:test');
const assert = require('node:assert');
const { ways } = require('../src/checkout');

test('guests can pay in three ways', () => {
  assert.deepEqual(ways(), ['card', 'cash', 'gift card']);
});
`
    },
      open: ["src/checkout.js","flags.json"],
      boards: [],
      world: function () { return {cwd: 'cafe', lite: true}; },
      goals: [
      { t: 'The flag is gone from both files', f: function (w, h) { return (!/gift-cards/.test(h.file('src/checkout.js') + h.file('flags.json')) && /loyalty-points/.test(h.file('flags.json'))); } },
      { t: 'The old branch is gone, and the tests are green', f: function (w, h) { return (!/\belse\b|\bif\b/.test(h.file('src/checkout.js')) && w.log.some(function (l) { return /node --test/.test(l.line) && !l.code; })); } }
    ],
      hint: 'What remains is a function of one line.',
      solution: { files: {
      'src/checkout.js': `function ways() {
  return ['card', 'cash', 'gift card'];
}

module.exports = { ways };
`,
      'flags.json': `{
  "loyalty-points": { "percent": 0 }
}
`
    }, run: `node --test` }
    }
  ],
  quiz: [
    { q: 'What is the difference between deploying and releasing?', options: ['There is none', 'Deployed code is running, released code is visible to the users', 'Releasing comes first', 'Deploying is done by hand'], answer: 1, explain: 'A flag lies exactly between the two.' },
    { q: 'Why should the same guest always get the same answer from a flag?', options: ['It saves electricity', 'Otherwise the button appears and disappears with each click, and nobody can compare results', 'The law demands it', 'It makes the flag faster'], answer: 1, explain: 'That is why the bucket is calculated from the guest and the name of the flag.' },
    { q: 'What belongs to every release flag?', options: ['A colour', 'An owner and an end date', 'A second flag', 'A table in the database'], answer: 1, explain: 'Old flags are dead code with a switch.' }
  ],
  project:
  {
    id: 'feature-flags-p',
    title: 'Flags for the café',
    instructions: `<p>The café wants to introduce table reservations in three weeks. Plan the use of flags.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which flag do you create, and what is its kind?', placeholder: 'Name, owner, end date', rows: 4 }, { label: 'In which steps do guests get the feature?', placeholder: 'Groups, percentages, waiting times', rows: 4 }, { label: 'What makes you switch it off?', placeholder: 'A number, not a feeling', rows: 4 }, { label: 'Which kill switch would help the café in general?', placeholder: 'A part that may fail without stopping orders', rows: 4 }],
    checklist: ['The flag has an owner and an end date', 'Each step has a number that decides whether to go on', 'The app has a sensible default when the flags cannot be read'],
    model: `<p><b>Flag:</b> <code>reservations</code>, a release flag. Owner Lee, to be removed by the end of March.</p>
<p><b>Steps:</b> first the staff for three days, then 5 percent of the guests for two days, then 25, then 100 percent.</p>
<p><b>Switch off when</b> more than 1 percent of the reservations fail, or when orders per minute fall by more than 10 percent compared with guests without the feature.</p>
<p><b>Kill switch:</b> <code>recommendations</code>. The box "Guests also liked" asks a slow service. When the server is under pressure, we switch it off and orders go on.</p>
<p><b>Default:</b> if the flags cannot be read, reservations are off, and the last known state of everything else stays.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
