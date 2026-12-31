window.LESSONS.push({
  id: 'choices',
  title: 'One of these, or some?',
  summary: 'Radio, checkbox, switch, list.',
  sections: [
    {
      heading: 'Three round things',
      html: `
<p>On Marek's screen there are three little circles: "Adult", "Child", "Bicycle". Marek taps "Adult", then "Bicycle". "Adult" jumps out. Now there's a bicycle travelling, without a person.</p>
<p>The wrong control gives the wrong answer. There are only a handful, and each one makes a <b>promise</b> that people learned long ago.</p>
<div class="tbl"><table><tr><th>Control</th><th>Promise</th></tr><tr><td><b>Radio button</b> (round)</td><td>Exactly <b>one</b> of these</td></tr><tr><td><b>Checkbox</b> (square)</td><td><b>Any number,</b> including none</td></tr><tr><td><b>Switch</b></td><td>On or off, <b>works at once,</b> without "Save"</td></tr><tr><td><b>List to open</b> (select)</td><td>One of <b>many</b> that you know (country)</td></tr><tr><td><b>Search with suggestions</b></td><td>One of very many (3,000 places)</td></tr><tr><td><b>Stepper</b> (− 2 +)</td><td>A <b>small number</b></td></tr><tr><td><b>Slider</b></td><td>A rough value, where exactness doesn't matter</td></tr></table></div>
`
    },
    {
      heading: 'Four rules',
      html: `
<ol><li><b>Up to about five options: show them all.</b> Opening a list hides the choice.</li><li><b>The whole line is the target,</b> not only the little circle. The label must be clickable.</li><li><b>Say things positively:</b> "Tell me about cancellations", not "Don't disable notifications".</li><li><b>Preselect if there's a sensible case</b> (1 adult). Never preselect something that costs money or gives away rights.</li></ol>
`,
      tip: 'Say the question aloud and answer it. "Alder." So one: radio. "A bicycle and the dog." So several: checkbox. "Yes." So a switch, or a checkbox.'
    }
  ],
  exercises: [
    {
      id: 'choices-1',
      title: 'Repair the question',
      instructions: `<p>"What are you bringing?" has been built with radio buttons, so only one thing is possible. And you have to hit the small circle. Repair both.</p>`,
      kind: 'live',
      files: {
      'index.html': `<fieldset>
  <legend>What are you bringing?</legend>
  <input type="radio" name="bring" id="bike"> Bicycle, $3
  <br>
  <input type="radio" name="bring" id="dog"> Dog, free
  <br>
  <input type="radio" name="bring" id="pram"> Pushchair, free
</fieldset>`,
      'style.css': `body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
fieldset { border: 2px solid #7a5637; border-radius: 10px; }
label { display: flex; gap: 12px; align-items: center; }`
    },
      show: ['index.html', 'style.css'], w: 340, h: 230,
      goals: [
      { t: 'Several can be chosen at once', js: `return all('input').length === 3 && all('input').every(function (i) { return i.type === 'checkbox'; });` },
      { t: 'Each one has a real label that can be tapped', js: `return all('input').every(function (i) { return i.labels && i.labels.length === 1 && i.labels[0].textContent.trim().length > 2; });` },
      { t: 'Each line is at least 44 pixels high for the finger', js: `return all('label').length === 3 && all('label').every(function (l) { return l.getBoundingClientRect().height >= 43.5; });` },
      { t: 'The question is still there as a heading of the group', js: `return !!q('fieldset > legend') && /bring/i.test(q('legend').textContent);`, keep: true }
    ],
      hint: '<code>&lt;label&gt;&lt;input type="checkbox" id="bike"&gt; Bicycle, $3&lt;/label&gt;</code>, without <code>&lt;br&gt;</code>. And in the CSS <code>label { min-height: 44px; }</code>.',
      solution: `=== index.html
<fieldset>
  <legend>What are you bringing?</legend>
  <label><input type="checkbox" id="bike"> Bicycle, $3</label>
  <label><input type="checkbox" id="dog"> Dog, free</label>
  <label><input type="checkbox" id="pram"> Pushchair, free</label>
</fieldset>
=== style.css
body { background: #f6ecd8; color: #2e241b; font: 17px system-ui, sans-serif; padding: 16px; }
fieldset { border: 2px solid #7a5637; border-radius: 10px; }
label { display: flex; gap: 12px; align-items: center; min-height: 44px; }`
    },
    {
      id: 'choices-2',
      title: 'Which control fits?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Radio', 'Checkbox', 'Switch', 'Stepper'],
      items: [
      { text: 'One way or return?', bucket: 'Radio', why: 'Exactly one of two.' },
      { text: 'Which days should the season ticket cover?', bucket: 'Checkbox', why: 'Several.' },
      { text: 'Dark mode in the settings', bucket: 'Switch', why: 'Works at once.' },
      { text: 'Number of children', bucket: 'Stepper', why: 'Small number.' },
      { text: 'Pay by card, with the phone, or at the window', bucket: 'Radio', why: 'One of three, compare them.' },
      { text: '"Yes, I\'d like the newsletter", above the button "Send"', bucket: 'Checkbox', why: 'Only counts once it\'s been sent.' }
    ]
    },
    {
      id: 'choices-3',
      title: '"I\'d like travel insurance for $4" is ticked by default',
      instructions: `<p>Choose the best answer.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Never preselect something that costs money', why: 'It\'s a trick, and forbidden in the EU for extras with a price.' },
      { text: 'All right, if it\'s in small print', why: 'Even worse.' },
      { text: 'Convenient, most people want it', why: 'If that were true, they\'d tick it themselves.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'Which promise does a round button in a list make?', options: ['Any number', 'Exactly one of these', 'It works at once, without a button for saving'], answer: 1, explain: 'Squares are for several.' },
    { q: 'When is a switch the right thing?', options: ['For every question that can be answered with yes or no', 'When it looks more modern than the alternative', 'When it works at once, without "Save"'], answer: 2, explain: 'With "Send" below it, you need a checkbox.' },
    { q: 'Three islands to choose from. How?', options: ['Show all three, to be seen at once', 'In a list to open, it saves space', 'With a search field and suggestions that appear as you type the first letters'], answer: 0, explain: 'Up to about five, you show everything.' }
  ],
  project:
  {
    id: 'choices-p',
    title: 'Your controls',
    instructions: `<p>Write down all the choices in your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Each question with its possible answers', placeholder: '...', rows: 4 }, { label: 'Which control for each, and which promise does it make?', placeholder: '...', rows: 4 }, { label: 'What is preselected, and why?', placeholder: '...', rows: 4 }, { label: 'Which question could you leave out?', placeholder: '...', rows: 4 }],
    checklist: ['I spoke every question aloud and answered it'],
    model: `<p><b>Who's in the house?</b> Names, several: list with "Add". <b>How often are the bins put out?</b> Weekly, every two weeks: radio. <b>Which day?</b> Seven: seven buttons in one row, one of them. <b>Reminder?</b> Switch, on. <b>What time?</b> 18:00 preselected, time field.</p>
<p><b>Preselected:</b> weekly and 18:00, because five of six said so in the interview.</p>
<p><b>Leave out:</b> "Colour of your profile". Nobody needs it.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
