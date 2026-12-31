window.LESSONS.push({
  id: 'more-than-kit',
  title: 'More than a component kit',
  summary: 'Principles, tokens, parts, guidance, people.',
  sections: [
    {
      heading: '"We\'ve got a design system, haven\'t we?"',
      html: `
<p>Grace has heard that good companies have a "design system". Priya sends a link: a Figma file with 80 pretty buttons. The last change was fourteen months ago. In the app, there are other buttons.</p>
<p>That's not a system. It's a <b>drawing of a system</b>. A design system is everything together that lets several teams build <b>one</b> product: agreed values, finished parts in design <b>and</b> code, guidance on using them, and people who look after it.</p>
`
    },
    {
      heading: 'What\'s it good for?',
      html: `
<ul><li><b>Speed:</b> nobody discusses corners any more. The time goes into the difficult questions.</li><li><b>One product, not twelve:</b> Leila recognises the button on the website, in the app and on the machine.</li><li><b>Quality, once and for all:</b> the focus frame is built properly once, and is right in 61 places.</li><li><b>A common language:</b> "Button, second" instead of "that grey thing at the bottom".</li></ul>
`
    },
    {
      heading: 'And when not?',
      html: `
<p>A system costs time, for ever. With <b>one</b> product, two designers and twelve screens, a tidy file with components is enough. It starts to pay off when <b>several teams</b> or <b>several products</b> need the same thing. Lantern Ferries has a website, an app, a machine and staff screens: a <b>small</b> system makes sense.</p>
`
    },
    {
      heading: 'Three to five principles',
      html: `
<p>Good principles help you decide between <b>two good things</b>. "Be user-friendly" decides nothing, because nobody would say the opposite.</p>
<div class="tbl"><table><tr><th>Says nothing</th><th>Decides</th></tr><tr><td>"We're modern"</td><td>"Clear before pretty"</td></tr><tr><td>"Users come first"</td><td>"Works with one hand on the pier, before it impresses on the desk"</td></tr><tr><td>"Quality"</td><td>"Rather leave something out than do it half"</td></tr></table></div>
`,
      tip: 'Test a principle: would another company, with good reasons, choose the opposite? If not, it\'s a decoration for the wall.'
    }
  ],
  exercises: [
    {
      id: 'more-than-kit-1',
      title: 'What belongs to which part?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tokens', 'Parts', 'Guidance', 'People', 'Principles'],
      items: [
      { text: 'space-m = 16', bucket: 'Tokens', why: 'A value with a name.' },
      { text: 'The input field with label, in Figma and in code', bucket: 'Parts', why: 'Ready to use.' },
      { text: '"Only one main button per page"', bucket: 'Guidance', why: 'When and when not.' },
      { text: 'Every Tuesday, 30 minutes for questions', bucket: 'People', why: 'Looking after it.' },
      { text: '"Clear before pretty"', bucket: 'Principles', why: 'Helps to decide.' },
      { text: 'accent, by day and at night', bucket: 'Tokens', why: 'Name and values.' }
    ]
    },
    {
      id: 'more-than-kit-2',
      title: 'Does the start-up with two people need a design system?',
      instructions: `<p>One product, one designer, eight screens.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'A tidy page with components and variables. The rest comes when a second team comes', why: 'Grows with the need.' },
      { text: 'No, components are nonsense', why: 'They already help from the third use on.' },
      { text: 'Yes, a large one, like Google\'s', why: 'Months of work for eight screens.' }
    ],
      answer: 0
    }
  ],
  quiz: [
    { q: 'What does a design system contain besides components?', options: ['Nothing else', 'Principles, tokens, guidance, and people who look after it', 'All screens of the product, in every language, for every device that people might use'], answer: 1, explain: 'Without people, it becomes a museum.' },
    { q: 'Which of these is a useful principle?', options: ['"We make good design"', '"Users are important to us, and so are quality and innovation"', '"Clear before pretty"'], answer: 2, explain: 'It decides between two good things.' },
    { q: 'When does a design system usually pay off?', options: ['When several teams or products need the same parts', 'From the first screen on', 'Only for companies with more than a thousand designers, because otherwise it\'s too expensive'], answer: 0, explain: 'For one small product, a tidy file is enough.' }
  ],
  project:
  {
    id: 'more-than-kit-p',
    title: 'Principles and parts',
    instructions: `<p>Sketch the system for your project, as small as possible.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Three principles that really decide something', placeholder: '...', rows: 4 }, { label: 'For each: which decision would it have settled?', placeholder: '...', rows: 4 }, { label: 'The five parts that you need first', placeholder: '...', rows: 4 }, { label: 'Who looks after it, for how many hours?', placeholder: '...', rows: 4 }, { label: 'Is it worth it at all? Reasons for and against', placeholder: '...', rows: 4 }],
    checklist: ['For each of my principles, somebody could with good reason choose the opposite'],
    model: `<p><b>1.</b> "Half asleep is enough": understandable at 6 in the morning. (Settled: no icons without words.) <b>2.</b> "Never blame anybody." (Settled: "missed" became "still outside".) <b>3.</b> "Less than a minute." (Settled: no chat.)</p>
<p><b>Parts:</b> button, day row, bin tag, message, field.</p>
<p><b>Looks after it:</b> me, one hour a month.</p>
<p><b>Worth it?</b> With one app: no system, only a tidy components page.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
