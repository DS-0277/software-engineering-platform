window.LESSONS.push({
  id: 'code-prototypes',
  title: 'Prototypes in code',
  summary: 'Fast tests, and what\'s not ready to ship.',
  sections: [
    {
      heading: 'Finished by lunchtime',
      html: `
<p>Noor has built something with a coding agent in one morning: a booking that really calculates. Choose the island, add a child, the price jumps. Henrik can type in anything at all. No drawn prototype can do that. In the afternoon, Theo looks at the code and turns pale.</p>
<p>Both are right. <b>It's an excellent prototype and a bad product.</b></p>
`
    },
    {
      heading: 'What a prototype in code is good for',
      html: `
<ul><li><b>Real behaviour:</b> typing, searching, calculating, sorting, maps.</li><li><b>Real data:</b> what happens with 200 sailings, or none?</li><li><b>Real devices:</b> open it on Henrik's old phone.</li><li><b>Accessibility tests</b> with a real screen reader. A Figma prototype is hardly suitable for that.</li></ul>
`
    },
    {
      heading: 'Say loudly that it\'s a prototype',
      html: `
<p>Management sees something clickable and thinks: "Finished! Why does Theo want another six weeks?" So:</p>
<ol><li>A visible strip: <b>"Prototype, data isn't real"</b>.</li><li>Never real payments, never real passenger data.</li><li>An address that isn't open to everybody, and a date on which it disappears.</li><li>Agree beforehand: <b>it'll be thrown away.</b> What stays is what you've learned.</li></ol>
`
    },
    {
      heading: 'What you can check yourself as a designer',
      html: `
<p>You don't have to be able to read all the code. But you can find most of what people would notice:</p>
<ul><li>Only with the keyboard: does everything work?</li><li>Is there a name for every field? (Inspector, "Accessibility")</li><li>320 wide, and text at 200%?</li><li>What happens without a connection?</li><li>Very long names, a zero, a minus?</li><li>Does it use our tokens, or are there 14 kinds of grey?</li></ul>
<p>Security, data and load are checked by Theo. Always.</p>
`,
      tip: 'Ask the agent itself: "Which shortcuts have you taken here that wouldn\'t be all right in a real product?" The list is surprisingly honest, though never complete.'
    }
  ],
  exercises: [
    {
      id: 'code-prototypes-1',
      title: 'Check a generated page',
      instructions: `<p>This page came from a tool. It looks finished. Repair what Theo and Amara would find: change the HTML and the CSS.</p>`,
      kind: 'live',
      files: {
      'index.html': `<div class="title">Your trip</div>
<input placeholder="Name">
<div class="btn">Buy ticket</div>
<img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 40'%3E%3Cpath fill='%23cfe0ea' d='M0 0h280v40H0z'/%3E%3Cpath fill='%2317695f' d='M90 22h100l-14 12h-72z'/%3E%3C/svg%3E" width="300" height="60">`,
      'style.css': `.title { font-size: 26px; font-weight: 700; }
input { font: inherit; padding: 10px; outline: none; border: 1px solid #d8c59d; }
.btn { background: #e9d3a4; color: #c9a96a; padding: 8px 16px; display: inline-block; margin: 12px 0; }`
    },
      tree: true, w: 340, h: 260,
      goals: [
      { t: 'The title is an <code>h1</code>', js: `return !!q('h1') && /trip/i.test(q('h1').textContent);` },
      { t: 'The field has a real label', js: `return name('input').toLowerCase().indexOf('name') >= 0 && !!q('label');` },
      { t: '"Buy ticket" is a real button, at least 44 high, and can be read (4.5)', js: `return !!q('button') && box('button').h >= 44 && con('button') >= 4.5;` },
      { t: 'The picture has an alternative text (or an empty one, if it\'s only decoration)', js: `return q('img').hasAttribute('alt');` },
      { t: 'The focus can be seen again', js: `return !has(/outline\\s*:\\s*(none|0)/) && !!q('button');` }
    ],
      hint: 'HTML: <code>&lt;h1&gt;</code>, <code>&lt;label for="n"&gt;Name&lt;/label&gt;&lt;input id="n"&gt;</code>, <code>&lt;button class="btn"&gt;</code>, <code>alt=""</code>. CSS: delete <code>outline: none</code>, darker colours, more padding, <code>font: inherit</code>.',
      solution: `=== index.html
<h1 class="title">Your trip</h1>
<label for="n">Name</label>
<input id="n" autocomplete="name">
<button class="btn">Buy ticket</button>
<img alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 280 40'%3E%3Cpath fill='%23cfe0ea' d='M0 0h280v40H0z'/%3E%3Cpath fill='%2317695f' d='M90 22h100l-14 12h-72z'/%3E%3C/svg%3E" width="300" height="60">
=== style.css
.title { font-size: 26px; font-weight: 700; }
label { display: block; margin-bottom: 4px; }
input { font: inherit; padding: 10px; border: 1px solid #7a5637; }
.btn { font: inherit; font-weight: 700; background: #17695f; color: white; border: 0; border-radius: 8px; padding: 12px 20px; display: block; margin: 12px 0; }`
    },
    {
      id: 'code-prototypes-2',
      title: 'Who checks it?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Designer', 'Developer'],
      items: [
      { text: 'Does it work with the keyboard alone?', bucket: 'Designer', why: 'Everybody can do that.' },
      { text: 'Are secret keys hidden in the code?', bucket: 'Developer', why: 'Theo\'s area.' },
      { text: 'What does an empty list look like?', bucket: 'Designer', why: 'A state.' },
      { text: 'What happens with 2,000 people at once?', bucket: 'Developer', why: 'Load.' },
      { text: 'Is the error message understandable?', bucket: 'Designer', why: 'Words.' },
      { text: 'Are the inputs also checked on the server?', bucket: 'Developer', why: 'Security.' }
    ]
    },
    {
      id: 'code-prototypes-3',
      title: 'Grace: "It works! Let\'s put it online tomorrow!"',
      instructions: `<p>Noor's prototype has gone down very well. What does Noor say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No, it\'s rubbish."', why: 'It isn\'t. It\'s a prototype.' },
      { text: '"Gladly!"', why: 'With the key visible and no error handling.' },
      { text: '"It has answered our questions. Now Theo will build it properly. This is what we learned: ..."', why: 'The prototype has done its work.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What\'s a prototype in code especially good for?', options: ['Real behaviour: typing, calculating, real devices', 'Putting it online immediately', 'Saving the developers, since the code can be sold to the customers just as it is'], answer: 0, explain: 'Then throw it away.' },
    { q: 'Which of these can a designer check alone?', options: ['Whether payment data is stored securely', 'Whether everything works with the keyboard, at 320 wide and with long names', 'Whether the server can stand it when two thousand people buy a ticket in the same minute'], answer: 1, explain: 'Security and load belong to the developers.' },
    { q: 'The management takes the prototype for the finished product. What prevents that?', options: ['Building it so badly that nobody could possibly like it', 'Not showing it', 'A visible notice, and an agreement beforehand that it\'ll be thrown away'], answer: 2, explain: 'And say what\'s been learned.' }
  ],
  project:
  {
    id: 'code-prototypes-p',
    title: 'A prototype in code: plan',
    instructions: `<p>Plan one for a question that no drawn prototype can answer. Build it if you have a tool.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The question', placeholder: '...', rows: 4 }, { label: 'What has to be real, what may be faked?', placeholder: '...', rows: 4 }, { label: 'How will everybody recognise that it\'s a prototype?', placeholder: '...', rows: 4 }, { label: 'What do you check yourself before the test?', placeholder: '...', rows: 4 }, { label: 'When will it be thrown away?', placeholder: '...', rows: 4 }],
    checklist: ['There\'s no real personal data in it'],
    model: `<p><b>Question:</b> does swapping by typing ("Can you do Thursday?") work better than choosing from a list?</p>
<p><b>Real:</b> typing and the answer. <b>Faked:</b> the other person (I type it).</p>
<p><b>Recognisable:</b> striped bar at the top, "Try-out, nothing's saved".</p>
<p><b>Check:</b> keyboard, 320, long names, empty message.</p>
<p><b>Thrown away:</b> on Sunday after the fifth test.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
