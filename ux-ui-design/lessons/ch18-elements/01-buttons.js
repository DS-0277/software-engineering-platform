window.LESSONS.push({
  id: 'buttons',
  title: 'Buttons and links',
  summary: 'Main, second and dangerous actions.',
  sections: [
    {
      heading: 'Five green buttons',
      html: `
<p>On the old ticket page there are five buttons: "Show", "Change", "Cancel", "Print", "Buy again". All green, all the same size. Leila wants to show the ticket at the gate and taps "Cancel". It's only luck that a question follows.</p>
<p>If everything has the same rank, people have to <b>read</b> instead of <b>see</b>.</p>
`
    },
    {
      heading: 'Three ranks, and one with a warning',
      html: `
<div class="tbl"><table><tr><th>Rank</th><th>Looks</th><th>How many per screen</th><th>Example</th></tr><tr><td><b>Main</b></td><td>solid colour</td><td><b>one</b></td><td>Show ticket</td></tr><tr><td><b>Second</b></td><td>border or pale area</td><td>a few</td><td>Change</td></tr><tr><td><b>Quiet</b></td><td>only text</td><td>several</td><td>Print</td></tr><tr><td><b>Dangerous</b></td><td>red, never as the main button by itself</td><td>only where something is really lost</td><td>Delete account</td></tr></table></div>
`
    },
    {
      heading: 'Button or link?',
      html: `
<p>A simple rule that also matters for screen readers and developers:</p>
<ul><li><b>A link takes you somewhere.</b> Another page, another place. Opens in a new tab if you want it to.</li><li><b>A button does something.</b> Buys, saves, opens, deletes.</li></ul>
<p>"Read our conditions" is a link. "Accept conditions" is a button. A link that deletes something, or a button that only leads to another page, confuses everybody who has learned the difference.</p>
`
    },
    {
      heading: 'Where do they go?',
      html: `
<ul><li>The main button <b>comes after what you've read</b>: below the summary, at the end of the form.</li><li>On phones: <b>full width, at the bottom</b>, within reach of the thumb.</li><li>Always in the <b>same place</b> through all the steps.</li><li>Dangerous things <b>far away</b> from the main button. Never side by side.</li></ul>
`
    },
    {
      heading: 'And the order? "OK, Cancel" or "Cancel, OK"?',
      html: `
<p>Windows has the main button on the left, macOS and iOS on the right. Both work. What matters: <b>do it the same everywhere</b> in your product, and make the main button clearly recognisable.</p>
`,
      tip: 'Cover the texts of all the buttons with your thumb. If you can still tell which is the main action, the ranks are right.'
    }
  ],
  exercises: [
    {
      id: 'buttons-1',
      title: 'Rank the ticket page',
      instructions: `<p>Give the five buttons their ranks. "Show ticket" goes to the top, "Cancel ticket" to the very bottom, and there's space before it.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Ticket"
  t text "09:40 to Alder" size=26 weight=700
  x text "Pier 2, today" color=soft
  a button "Cancel ticket" kind=main w=fill
  b button "Change" kind=main w=fill
  c button "Show ticket" kind=main w=fill
  d button "Print" kind=main w=fill`,
      can: { a: ['kind'], b: ['kind'], c: ['kind'], d: ['kind'] }, order: true, add: [['A line', 'line', 's']], check: true,
      goals: [
      { t: 'Exactly one main button: "Show ticket"', f: function (s, h) { return (['a', 'b', 'c', 'd'].filter(function (k) { return h.p(k, 'kind') === 'main'; }).join() === 'c'); } },
      { t: 'It\'s the first of the buttons', f: function (s, h) { return (h.above('c', 'a') && h.above('c', 'b') && h.above('c', 'd')); } },
      { t: '"Cancel ticket" is at the very bottom', f: function (s, h) { return (h.above('b', 'a') && h.above('c', 'a') && h.above('d', 'a')); } },
      { t: '"Change" has more weight than "Print" and "Cancel ticket"', f: function (s, h) { return (h.p('b', 'kind') === 'second' && h.p('d', 'kind') === 'quiet' && ['quiet', 'danger'].indexOf(h.p('a', 'kind')) >= 0); } },
      { t: 'A line separates "Cancel ticket" from the rest', f: function (s, h) { return (h.all('line').some(function (l) { return l.y + 1 >= h.n('d').y + h.n('d').h && l.y <= h.n('a').y; })); } }
    ],
      hint: 'Choose a button, then use up and down. The line is added at the end and has to move up one place.',
      solution: `c kind=main
b kind=second
d kind=quiet
a kind=quiet
up c
up c
down a
down a
down a
add ln line in s
up ln`
    },
    {
      id: 'buttons-2',
      title: 'Button or link?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Link', 'Button'],
      items: [
      { text: '"All sailings to Tern"', bucket: 'Link', why: 'Leads to another page.' },
      { text: '"Add a bicycle"', bucket: 'Button', why: 'Changes something here.' },
      { text: '"Read the conditions"', bucket: 'Link', why: 'Leads somewhere.' },
      { text: '"Pay $12"', bucket: 'Button', why: 'Does something, and how.' },
      { text: 'The logo that leads to the start page', bucket: 'Link', why: 'Leads somewhere.' },
      { text: '"Show more" that opens the rest of the list', bucket: 'Button', why: 'Changes the page.' }
    ]
    },
    {
      id: 'buttons-3',
      title: 'Two main buttons',
      instructions: `<p>Priya wants "Buy" and "Sign up for the newsletter" equally large and solid.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Buy" solid, the newsletter as a quiet link after the purchase', why: 'One page, one main thing.' },
      { text: 'The newsletter first, then "Buy" appears', why: 'You\'d be taking the ferry hostage.' },
      { text: 'Fine, one teal, one persimmon', why: 'Two shouts are no signal.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'How many main buttons does a screen have?', options: ['One', 'One per column', 'As many as there are important functions'], answer: 0, explain: 'Otherwise nobody\'s in charge.' },
    { q: 'What\'s the difference between a link and a button?', options: ['A link is blue', 'A link takes you somewhere, a button does something', 'A button is always larger than a link and it can be reached more easily by hand'], answer: 1, explain: 'It matters for screen readers, too.' },
    { q: 'Where does "Delete account" belong?', options: ['Beside "Save", so that people find it', 'At the very top, in red, as a warning', 'Far away from the main button, quiet but easy to find'], answer: 2, explain: 'Hard to hit by accident.' }
  ],
  project:
  {
    id: 'buttons-p',
    title: 'Ranks in an app',
    instructions: `<p>Take a screen with at least four buttons.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which screen? All buttons, with the rank they look like', placeholder: '...', rows: 4 }, { label: 'Which rank should they have, in your opinion?', placeholder: '...', rows: 4 }, { label: 'Is there exactly one main button?', placeholder: '...', rows: 4 }, { label: 'Is a link disguised as a button, or the other way round?', placeholder: '...', rows: 4 }, { label: 'How far is the dangerous one from the main one?', placeholder: '...', rows: 4 }],
    checklist: ['I did the thumb test with the texts covered'],
    model: `<p><b>Calendar, one appointment.</b> Edit (solid), delete (solid, red), invite (solid), share (icon).</p>
<p><b>Better:</b> edit main. Invite second. Share quiet. Delete quiet red, at the bottom.</p>
<p><b>One main?</b> No, three.</p>
<p><b>Disguised:</b> "Show on the map" looks like a button and leads to another app.</p>
<p><b>Distance:</b> delete is 8 pixels beside edit. Dangerous.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
