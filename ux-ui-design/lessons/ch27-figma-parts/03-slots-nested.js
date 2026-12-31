window.LESSONS.push({
  id: 'slots-nested',
  title: 'Slots and nested parts',
  summary: 'Flexible cards without breaking them.',
  sections: [
    {
      heading: '"I just need one more line"',
      html: `
<p>The sailing card is a component. Mai needs it with a map in it. Priya wants it with a special offer. Sunil wants three warnings. Every time, somebody detaches the card, and after two months there are nine cards that all look a little different.</p>
<p>The answer is a <b>slot</b>: a place in the card where people can put in what they like, while the frame around it stays firm. Like a picture frame: the frame belongs to the component, the picture belongs to you.</p>
`
    },
    {
      heading: 'Nesting: small parts in large ones',
      html: `
<p>Icon in button, button in card, card in list, list in page. The designer Brad Frost called this <b>Atomic Design</b>: atoms, molecules, organisms. The names don't matter. What matters: <b>change the small part, and the large ones come along.</b></p>
`
    },
    {
      heading: 'How firm, how free?',
      html: `
<div class="tbl"><table><tr><th>Too firm</th><th>Just right</th><th>Too free</th></tr><tr><td>nobody can use it for their case, everybody detaches it</td><td>the shell is firm, the contents free</td><td>"Box": everything possible, so everybody does something different</td></tr></table></div>
<p>A slot also needs a rule: <b>what may go in?</b> "At most three lines, a message or a map. No second button." In Figma, you can give a slot a minimum and a maximum number of parts and a list of preferred ones. These are recommendations: Figma warns, but doesn't forbid. (Slots are available on all plans, checked in December 2026.)</p>
<div class="home-box"><b>In Figma</b><p>In the main component, select the inner frame, right click, <b>"Convert to slot"</b>. In each instance, you can then put parts into that place, without detaching.</p></div>
`,
      tip: 'Before you build a component, collect five real examples where it\'s needed. If you only know one, you\'ll build a costume for one person.'
    }
  ],
  exercises: [
    {
      id: 'slots-nested-1',
      title: 'Put something in the slot',
      instructions: `<p>The card has a free place called <code>slot</code>. Put a warning into it for the storm: a frame in a light warning colour, with an icon and the text "Not sailing". The shell stays as it is.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Sailing"
  card frame fill=sand radius=12 pad=14 gap=10 w=fill
    h text "10:15 to Tern" size=18 weight=700
    slot frame w=fill gap=6 h=hug
    b button "Other sailings" kind=second w=fill`,
      can: { '*': ['fill', 'pad', 'radius', 'text', 'color', 'weight', 'name', 'dir', 'gap', 'align', 'w', 'alt'] }, lock: ['s', 'card', 'h', 'b'], add: [['Frame in the slot', 'frame fill=peach pad=10 radius=8 w=fill', 'slot'], ['Icon', 'icon name=warn size=22', '?'], ['Text', 'text "Text"', '?']], remove: true, check: ['contrast'],
      goals: [
      { t: 'In the slot, there\'s a frame with its own colour', f: function (s, h) { return (h.kids('slot').some(function (k) { return h.n(k).type === 'frame' && !!h.p(k, 'fill'); })); } },
      { t: 'In it are an icon and the text "Not sailing", side by side', f: function (s, h) { return (h.kids('slot').some(function (k) { var K = h.kids(k), i = K.filter(function (x) { return h.n(x).type === 'icon'; })[0], t = K.filter(function (x) { return /not sailing/i.test(h.text(x)); })[0]; return !!i && !!t && h.n(t).x > h.n(i).x && h.p(k, 'dir') === 'row'; })); } },
      { t: 'The text is easy to read', f: function (s, h) { return (h.kids('slot').some(function (k) { return h.kids(k).some(function (x) { return /not sailing/i.test(h.text(x)) && h.con(x) >= 4.5; }); })); } },
      { t: 'The shell hasn\'t changed', f: function (s, h) { return (+h.p('card', 'pad') === 14 && +h.p('card', 'radius') === 12 && h.kids('card').length === 3); }, keep: true }
    ],
      hint: 'First add the frame, then choose it and add icon and text. The frame needs <code>dir=row gap=8 align=center</code>.',
      solution: `add w frame fill=peach pad=10 radius=8 w=fill dir=row gap=8 align=center in slot
add w1 icon name=warn size=22 color=red in w
add w2 text "Not sailing" weight=700 in w`
    },
    {
      id: 'slots-nested-2',
      title: 'Part of the shell, a property, or a slot?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Shell', 'Property', 'Slot'],
      items: [
      { text: 'Corners and padding of the card', bucket: 'Shell', why: 'Always the same.' },
      { text: 'The time in the title', bucket: 'Property', why: 'Only another text.' },
      { text: 'Sometimes a map, sometimes a warning, sometimes nothing', bucket: 'Slot', why: 'Free contents.' },
      { text: 'The distance between title and button', bucket: 'Shell', why: 'Firm.' },
      { text: 'The button\'s there or isn\'t', bucket: 'Property', why: 'On or off.' },
      { text: 'The contents of a dialog', bucket: 'Slot', why: 'Different every time.' }
    ]
    },
    {
      id: 'slots-nested-3',
      title: 'Nine detached cards',
      instructions: `<p>How do you get back to one?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Forbid detaching', why: 'Then people draw next to it.' },
      { text: 'Look at what was added in the nine cases, add a slot, and exchange them together', why: 'The nine copies are nine wishes.' },
      { text: 'Make nine variants', why: 'And in March, the tenth one comes along.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What\'s a slot?', options: ['A gap between two cards', 'A place in a component where people can put their own contents', 'A reserved time for a meeting in which the team talks about new components'], answer: 1, explain: 'The frame\'s firm, the picture\'s free.' },
    { q: 'What does "nested" mean?', options: ['One component sits inside another', 'Two components overlap by mistake', 'The component is hidden in a place where nobody but the design team can find it'], answer: 0, explain: 'If the button changes, so do all the cards.' },
    { q: 'A component allows everything: any colour, any distance, any order. What\'s the problem?', options: ['It\'s too large for the file and slows everything down for the rest of the team', 'Nobody will use it', 'Everybody builds something different, and the unity\'s gone'], answer: 2, explain: 'As firm as necessary, as free as possible.' }
  ],
  project:
  {
    id: 'slots-nested-p',
    title: 'A card for everybody',
    instructions: `<p>Plan a card for your project that serves five cases.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Five real cases', placeholder: '...', rows: 4 }, { label: 'What\'s the same in all of them? (The shell)', placeholder: '...', rows: 4 }, { label: 'What are texts and switches?', placeholder: '...', rows: 4 }, { label: 'What goes in the slot, and what mustn\'t?', placeholder: '...', rows: 4 }, { label: 'Which parts are components of their own?', placeholder: '...', rows: 4 }],
    checklist: ['All five cases work without detaching'],
    model: `<p><b>Card "Day".</b> Cases: normal, holiday, swapped, two bins, help wanted.</p>
<p><b>Shell:</b> white area, day at the top left, button below. <b>Text:</b> day, name. <b>Switch:</b> button.</p>
<p><b>Slot:</b> a message or a second bin. No second button.</p>
<p><b>Components of their own:</b> bin tag, button, message.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
