window.LESSONS.push({
  id: 'one-component',
  title: 'Building one component well',
  summary: 'Parts, states, limits, accessibility.',
  sections: [
    {
      heading: '"It\'s only a message"',
      html: `
<p>The storm message should become a component. "Half an hour," you think. Then come the questions: how long may the text be? Can people close it? What if there are two? Is it read out? Does the icon stay for the colour-blind? A drawing answers one case. <b>A component answers all of them.</b></p>
`
    },
    {
      heading: 'The checklist for every component',
      html: `
<ol><li><b>Job:</b> what does it do, in one sentence?</li><li><b>Parts:</b> which are required, which optional?</li><li><b>Variants and states:</b> normal, hover, pressed, focus, disabled, loading, error, empty.</li><li><b>Limits:</b> shortest and longest text, 0 and many, narrow and wide, 200% text, German, right to left.</li><li><b>Behaviour:</b> tap, keyboard, motion, what happens afterwards.</li><li><b>Accessibility:</b> name, role, state, contrast, target size.</li><li><b>Tokens only:</b> no typed-in value.</li><li><b>Tried in three real screens,</b> not only on the white page.</li></ol>
`
    },
    {
      heading: 'When is it finished?',
      html: `
<p>Agree on a sentence, for example: <i>"Finished means: in Figma and in the code, with the same names, all states, tested with the keyboard and a screen reader, with a page of guidance."</i> A component that only exists in Figma is a promise.</p>
`
    },
    {
      heading: 'Start with the five most common ones',
      html: `
<p>Button, field, card, message, dialog. Together, they make up most of nearly every product. The date picker is the most difficult of all: take a finished, accessible one, and give it your tokens.</p>
`,
      tip: 'Try to break your component before others do: empty text, 300 characters, an emoji as the name, a button inside a button. Ten minutes of mischief save a week.'
    }
  ],
  exercises: [
    {
      id: 'one-component-1',
      title: 'Finish the message',
      instructions: `<p>The message for the storm is half done: only colour, too tight, no way on. Bring it to the state of the component card.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Message"
  m frame fill=peach radius=10 pad=6 gap=2 w=fill
    h frame dir=row gap=10 align=center w=fill
      t text "The 10:15 isn't sailing" w=fill
    p text "Wind force 8. Your ticket is also valid at 14:00." color=#c9907a`,
      can: { m: ['pad', 'gap', 'border', 'fill'], t: ['weight', 'text', 'color'], p: ['color', 'text'], '*': ['text', 'kind', 'name', 'color', 'size', 'w', 'alt'] }, lock: ['s', 'h'], add: [['Icon', 'icon name=warn size=24', 'h'], ['Button', 'button "Button" kind=second', 'm']], order: true, remove: true, check: ['contrast', 'space', 'name'],
      goals: [
      { t: 'There\'s a warning icon in the head, in front of the title', f: function (s, h) { return (h.kids('h').some(function (k) { return h.n(k).type === 'icon' && h.n(k).x < h.n('t').x; })); } },
      { t: 'The title stands out: bold', f: function (s, h) { return (+h.p('t', 'weight') >= 600); } },
      { t: 'The text can be read: contrast at least 4.5', f: function (s, h) { return (h.con('p') >= 4.5); } },
      { t: 'There\'s exactly one action, and it says what it does', f: function (s, h) { return (h.all('button').length === 1 && !/^(button|ok|click)$/i.test(h.text(h.all('button')[0].id)) && h.text(h.all('button')[0].id).length > 5); } },
      { t: 'The padding is at least 12 and the gap at least 8', f: function (s, h) { return (+h.p('m', 'pad') >= 12 && +h.p('m', 'gap') >= 8); } }
    ],
      hint: 'Add the icon, then move it up in the order, in front of the title. Text colour: ink. Action: "Change ticket".',
      solution: `add i icon name=warn size=24 color=red in h before t
t weight=700
p color=ink
add b button "Change ticket" kind=second in m
m pad=14 gap=10`
    },
    {
      id: 'one-component-2',
      title: 'Which point on the checklist?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Limits', 'States', 'Accessibility', 'Behaviour'],
      items: [
      { text: '"What if the name has 60 letters?"', bucket: 'Limits', why: 'Longest text.' },
      { text: '"What does it look like while it\'s loading?"', bucket: 'States', why: 'All states.' },
      { text: '"Is it read out if it appears later?"', bucket: 'Accessibility', why: 'Role.' },
      { text: '"Does Escape close it?"', bucket: 'Behaviour', why: 'Keyboard.' },
      { text: '"What if there are three messages at once?"', bucket: 'Limits', why: 'Many.' },
      { text: '"What\'s the name of the close button?"', bucket: 'Accessibility', why: 'Name.' }
    ]
    },
    {
      id: 'one-component-3',
      title: 'A date picker is needed',
      instructions: `<p>How do you get one?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Three select fields for day, month, year', why: 'Works in an emergency, often even well for a date of birth.' },
      { text: 'Design and build one yourself, it\'s just a table', why: 'Months, keyboard, languages, leap years ... that takes weeks.' },
      { text: 'Take an accessible finished one and give it our tokens', why: 'Others have already solved the hard cases.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'When\'s a component finished?', options: ['As soon as it looks good in Figma', 'When it exists in Figma and in code, with all states, tested, and with guidance', 'When it has at least twenty variants, so that every team finds something that suits it'], answer: 1, explain: 'Otherwise it\'s a promise.' },
    { q: 'What do you test at the limits?', options: ['The shortest and longest text, zero and many, narrow and wide', 'Only the text from the drawing', 'The speed at which the file can be opened on an older computer with little memory'], answer: 0, explain: 'People have names of any length.' },
    { q: 'Which components should you begin with?', options: ['The rarest ones, because nobody has thought about them yet', 'All 60 at once', 'The most common ones: button, field, card, message, dialog'], answer: 2, explain: 'They make up most of the product.' }
  ],
  project:
  {
    id: 'one-component-p',
    title: 'One component, all answers',
    instructions: `<p>Write the component card for one part of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Job in one sentence', placeholder: '...', rows: 4 }, { label: 'Parts: required, optional', placeholder: '...', rows: 4 }, { label: 'Variants and states', placeholder: '...', rows: 4 }, { label: 'Limits: longest text, zero, many, narrow', placeholder: '...', rows: 4 }, { label: 'Behaviour and accessibility', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve tried to break it, and written down what happened'],
    model: `<p><b>Day row.</b> Shows whose turn it is on which day.</p>
<p><b>Required:</b> day, name, bin. <b>Optional:</b> note.</p>
<p><b>States:</b> open, today, done, missed, loading.</p>
<p><b>Limits:</b> name of 30 characters breaks. Two bins: two tags. Nobody: "Nobody yet", with a button.</p>
<p><b>Behaviour:</b> tap opens the day. Role: button, name "Tuesday, paper bin, Alex, open".</p>
<p><b>Broken:</b> with the largest letters, the tag slid under the name. Now it breaks.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
