window.LESSONS.push({
  id: 'components',
  title: 'Components',
  summary: 'One original, many copies.',
  sections: [
    {
      heading: 'The change request on Friday afternoon',
      html: `
<p>"The corners on the buttons should be rounder," says Grace. It's 16:40. The booking has 61 screens. With copied buttons, that's a long evening. With <b>components</b>, it's one click, and Noor catches the 17:05 ferry.</p>
<p>A <b>component</b> is the original of a part. What you put into your screens are <b>instances</b>: copies that stay connected to the original.</p>
`
    },
    {
      heading: 'Original and copy',
      html: `
<div class="tbl"><table><tr><th></th><th>Main component (original)</th><th>Instance (copy)</th></tr><tr><td><b>How many?</b></td><td>one</td><td>as many as you like</td></tr><tr><td><b>What changes?</b></td><td>everything: shape, distance, colour</td><td>only what's allowed: the text, the icon, a colour</td></tr><tr><td><b>If the original changes?</b></td><td></td><td>comes along, <b>except</b> for what was changed in the instance</td></tr><tr><td><b>Sign in Figma</b></td><td>four small diamonds</td><td>an empty diamond</td></tr></table></div>
<p>What you change in an instance is called an <b>override</b>. It stays even if the original changes. That's practical for texts, and dangerous for colours: if somebody has coloured an instance by hand, it doesn't come along at the next change.</p>
`
    },
    {
      heading: 'What becomes a component?',
      html: `
<p>Not everything. A rule of thumb: <b>from the third time on.</b> Buttons, fields, tags, cards, the navigation bar: yes. The one large picture on the "About us" page: no.</p>
<p>And <b>detaching</b> (an instance becomes ordinary parts again) is allowed, but it should hurt a little. If people keep detaching, the component is missing something. Ask them what it was.</p>
<div class="home-box"><b>In Figma</b><p>Select the finished button, <b>Ctrl/Cmd + Alt + K</b>: it's a component now. Then press <b>Alt</b> and drag a copy out: an instance. Or open <b>Assets</b> on the left and drag it from there. Back to the original: right click, "Go to main component".</p></div>
`,
      tip: 'Create a page "Components" at the beginning and put the originals there. Never leave them lying around on some screen, because somebody will delete that screen.'
    }
  ],
  exercises: [
    {
      id: 'components-1',
      title: 'Build a component into three screens',
      instructions: `<p>There's a component <code>btn</code>. Add an instance to each of the three cards, and give each one its own words: "Buy to Alder", "Buy to Rowan", "Buy to Tern". Then round the corners of the original to 12 or more.</p>`,
      kind: 'frame',
      design: `component btn frame pad="12 18" radius=2 fill=teal
  label text "Button" color=cream weight=700
s frame w=340 pad=16 gap=14 title="Islands"
  a frame fill=sand pad=14 gap=10 radius=10 w=fill
    a1 text "Alder, $12" weight=700
  b frame fill=sand pad=14 gap=10 radius=10 w=fill
    b1 text "Rowan, $15" weight=700
  c frame fill=sand pad=14 gap=10 radius=10 w=fill
    c1 text "Tern, $18" weight=700
    c2 use of=btn label="Button"`,
      can: { btn: ['radius', 'fill', 'pad'], label: ['size', 'weight'], '*': ['label'] }, lock: ['s', 'a1', 'b1', 'c1'], add: [['Button for Alder', 'use of=btn label="Button"', 'a'], ['Button for Rowan', 'use of=btn label="Button"', 'b']], remove: true,
      goals: [
      { t: 'Each of the three cards has an instance of the button', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { return h.kids(k).length === 2; })); } },
      { t: 'Each says where it goes', f: function (s, h) { return (['a', 'b', 'c'].every(function (k, i) { var x = h.kids(k)[1]; return !!x && new RegExp(['Alder', 'Rowan', 'Tern'][i]).test(h.text(x + '/label')); })); } },
      { t: 'The original has corners of 12 or more, so all three do', f: function (s, h) { return (['a', 'b', 'c'].every(function (k) { var x = h.kids(k)[1]; return !!x && +h.p(x, 'radius') >= 12; })); } }
    ],
      hint: 'First use the plus menu for Alder and Rowan. Then choose each instance and change its label. At last, the component <code>btn</code> in the list of layers.',
      solution: `add a2 use of=btn label="Buy to Alder" in a
add b2 use of=btn label="Buy to Rowan" in b
c2 label="Buy to Tern"
btn radius=14`
    },
    {
      id: 'components-2',
      title: 'Component or not?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Component', 'Not one'],
      items: [
      { text: 'The button that appears on 40 screens', bucket: 'Component', why: 'Exactly for that.' },
      { text: 'The drawing of the lighthouse on the "About us" page', bucket: 'Not one', why: 'Exists once.' },
      { text: 'The row for a sailing', bucket: 'Component', why: 'Many times, always with the same structure.' },
      { text: 'A try-out from this morning', bucket: 'Not one', why: 'Tomorrow, it\'ll be different.' },
      { text: 'The input field with label and hint', bucket: 'Component', why: 'Everywhere.' },
      { text: 'The navigation bar', bucket: 'Component', why: 'On every page.' }
    ]
    },
    {
      id: 'components-3',
      title: 'Somebody has coloured an instance red by hand',
      instructions: `<p>What happens when the original turns from teal to blue?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'The red instance turns blue', why: 'No, the override wins.' },
      { text: 'It stays red, and nobody notices at first', why: 'That\'s why a variant "danger" is better than a red paint job.' },
      { text: 'Figma shows an error message', why: 'Unfortunately not.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s an instance?', options: ['A copy that stays connected to its original', 'An older version of a file', 'The first example of a component, from which all the others have been derived later'], answer: 0, explain: 'If the original changes, it changes along.' },
    { q: 'What\'s an override?', options: ['An error in the file', 'A second original that replaces the first one as soon as it has been published', 'What was changed in an instance, and stays when the original changes'], answer: 2, explain: 'Good for texts, risky for colours.' },
    { q: 'People keep detaching your card. What does that tell you?', options: ['They\'re working badly and need another training course about the way the library is used', 'The card is missing something they need', 'Cards are out of fashion'], answer: 1, explain: 'Ask them what it was.' }
  ],
  project:
  {
    id: 'components-p',
    title: 'Your first six components',
    instructions: `<p>Choose the parts of your project that deserve to be components.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Six components, and how often each of them appears', placeholder: '...', rows: 4 }, { label: 'For each: what may change in the instance, what not?', placeholder: '...', rows: 4 }, { label: 'What\'s not becoming a component, and why?', placeholder: '...', rows: 4 }, { label: 'Where do the originals live?', placeholder: '...', rows: 4 }, { label: 'A change that would now be done with one click', placeholder: '...', rows: 4 }],
    checklist: ['Each of the six appears at least three times'],
    model: `<p><b>Button</b> (9 times): word free, colour no. <b>Bin tag</b> (7): kind of bin. <b>Day row</b> (7): day, name, done or not. <b>Head</b> (5): title. <b>Field</b> (4): label, hint. <b>Message</b> (3): text.</p>
<p><b>Not one:</b> the drawing on the welcome page.</p>
<p><b>Originals:</b> page "Components".</p>
<p><b>One click:</b> the rows become 8 pixels higher.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
