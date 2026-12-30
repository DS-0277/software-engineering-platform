window.LESSONS.push({
  id: 'handover',
  title: 'Handover notes',
  summary: 'Writing down the state of things, for the next session or the next person.',
  sections: [
    {
      heading: 'Shift change',
      html: `
<p>In a hospital, nobody hands over with "it's all in the file". There are five minutes in which one tells the other what counts: what's happening, what's been done, what's next, what to look out for.</p>
<p>That's exactly what a session needs before it ends unfinished. Not the whole conversation, but one page. Then an empty shelf with this page on it is better than a full one.</p>
`
    },
    {
      heading: 'What goes in',
      html: `
<div class="tbl"><table><tr><th>Part</th><th>Example</th></tr><tr><td>Goal</td><td>Bea's phone number keeps its zero</td></tr><tr><td>Where we stand</td><td>Stored as text now. Test green. Branch <code>phone-zero</code></td></tr><tr><td>Next step</td><td>Convert the 38 existing numbers: <code>src/migrate-phone.js</code></td></tr><tr><td>Decided, and why</td><td>Text, not number: numbers have no zeros in front</td></tr><tr><td>Tried, didn't work</td><td>Filling up with zeros: foreign numbers have other lengths</td></tr><tr><td>How to check</td><td><code>npm test</code>, then Bea's page</td></tr></table></div>
<p>Let the agent write the note: "Write a handover into <code>notes/phone-zero.md</code> so that somebody who has never seen this conversation can go on." Then <b>read it</b>. It tends to describe what it did instead of what comes next.</p>
`
    }
  ],
  exercises: [
    {
      id: 'handover-1',
      title: 'Hand over the cheese',
      instructions: `<p>It's 15:10. Session "cheese-by-weight" has got into a muddle. You want to begin anew. Write the page that the new session will get.</p>`,
      kind: 'doc',
      title: 'notes/cheese-by-weight.md',
facts: '<b>What you know</b><ul><li>Goal: customers order cheese in grams, from 100 g</li><li>Done: <code>weightPrice</code> in <code>src/price.js</code>, with a test</li><li>Not done: the order page still sends whole pieces (<code>src/pages/order.js</code>)</li><li>Decided with Tomas: only steps of 50 g, because of his scales</li><li>Tried: kilos with a decimal point. Led to prices with fractions of a cent</li><li>Check: 350 g cost $8.40</li></ul>',
parts: [
  { id: 'goal', label: 'Goal', rows: 2, need: [[['gram', 'weight'], 'What customers can do afterwards']] },
  { id: 'state', label: 'Where we stand', rows: 2, need: [[['weightprice', 'price.js'], 'What\'s finished, with its place']] },
  { id: 'next', label: 'Next step', rows: 2, need: [[['order.js'], 'The file'], [['gram', 'weight', 'instead of', 'pieces'], 'What has to change in it']] },
  { id: 'why', label: 'Decided, and why', rows: 2, need: [[['50'], 'The step size'], [['scale'], 'The reason for it']] },
  { id: 'not', label: 'Tried, didn\'t work', rows: 2, need: [[['kilo', 'decimal'], 'The attempt'], [['fraction', 'cent'], 'Why it failed']] },
  { id: 'check', label: 'How to check', rows: 2, need: [[['8.40', '840'], 'An example with a number']] }],
check: ['Somebody who has never seen the conversation could start at once'],
      solution: `goal: Customers can order cheese by weight in grams, from 100 g.
state: weightPrice in src/price.js is finished and tested.
next: In src/pages/order.js, send grams instead of whole pieces.
why: Only steps of 50 g, because Tomas's scales show no less.
not: Kilos with a decimal point. That led to prices with fractions of a cent.
check: 350 g must cost $8.40. npm test is green.`
    }
  ],
  quiz: [
    { q: 'What\'s the most important part of a handover?', options: ['A thank-you', 'The list of all messages, so that nothing gets left out', 'The next step, so clear that you can start at once'], answer: 2, explain: 'Everything else is there to support it.' },
    { q: 'Why write down failed attempts?', options: ['So that nobody tries them again', 'So that it looks like a lot of work', 'For the final report'], answer: 0, explain: 'With the reason, or it\'ll be tried "properly" this time.' },
    { q: 'An agent writes the note. What\'s a typical weakness?', options: ['It\'s too honest and lists every little mistake from the whole day', 'It describes what it has done instead of what comes next', 'It can\'t write files'], answer: 1, explain: 'So read it before you clear the session.' }
  ],
  project:
  {
    id: 'handover-p',
    title: 'Hand something over',
    instructions: `<p>Hand over something that you haven't finished, to yourself next week.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Goal', placeholder: '...', rows: 4 }, { label: '2. Where it stands, with places', placeholder: '...', rows: 4 }, { label: '3. The very next step', placeholder: '...', rows: 4 }, { label: '4. Decided, and why', placeholder: '...', rows: 4 }, { label: '5. Tried, didn\'t work', placeholder: '...', rows: 4 }, { label: '6. How do I notice that it\'s done?', placeholder: '...', rows: 4 }],
    checklist: ['It fits on one page', 'Somebody else has read it and understood the next step'],
    model: `<p><b>Goal:</b> the choir's website shows the next three concerts.</p>
<p><b>Stands:</b> dates are in concerts.json. The page shows all of them, past ones too.</p>
<p><b>Next:</b> in home.js, leave out what's before today, take three.</p>
<p><b>Decided:</b> no calendar program. Three dates a year.</p>
<p><b>Didn't work:</b> reading them from the newsletter. It's written differently every time.</p>
<p><b>Done when:</b> on 2 January, the New Year's concert is gone.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
