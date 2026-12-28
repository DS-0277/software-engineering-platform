window.LESSONS.push({
  id: 'handover-and-tools',
  title: 'Handover and design tools',
  summary: 'Design systems, tokens and choosing a tool.',
  sections: [
    {
      heading: '"Which grey is it?"',
      html: `
<p>There are eleven different greys in Theo's drawing. He doesn't know why. Priya builds eleven greys. In a year there are thirty, and nobody dares to touch any of them.</p>
<p>A <b>design system</b> prevents that. It's a shared box of parts:</p>
<ul><li><b>Tokens:</b> the smallest decisions, with names. <code>colour.action</code>, <code>space.medium</code>, <code>text.small</code></li><li><b>Components:</b> button, field, card, with all their states</li><li><b>Rules:</b> when do I use which? What do we never do?</li></ul>
<p>Tokens are the bridge between drawing and code. If <code>colour.action</code> changes from green to dark green, it changes in Figma, on the web page, in the phone app and in the front desk program. Since October 2025 there's a first stable common format for such files, and many tools can read it.</p>
`,
      examples: [
        { caption: 'Design tokens for Plant Clinic', noRun: true, lang: 'json', code: `{
  "colour": {
    "action": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.08, 0.42, 0.4], "hex": "#146b66" } }
  },
  "space": {
    "medium": { "$type": "dimension", "$value": { "value": 16, "unit": "px" } }
  }
}` }
      ]
    },
    {
      heading: 'Begin with somebody else\'s box',
      html: `
<p>A small studio doesn't build a design system from nothing. It takes a finished one and puts its own tokens in. For the web there are, for example, shadcn/ui or Material UI. iOS and Android bring their own parts with them, and people already know how those work.</p>
<p>Build your own component only for what makes your product special. For Plant Clinic it's the card with the photo and Lena's answer. Not the date field.</p>
`
    },
    {
      heading: 'What a handover contains',
      html: `
<ul><li>All <b>states</b> (Lesson 9.2), not only the full one</li><li>The <b>smallest and the largest width</b>, and what happens in between</li><li><b>Real words</b> and real pictures</li><li>What <b>moves</b>, and how fast</li><li>Which <b>component</b> it is, or that it's a new one</li></ul>
`,
      tip: 'Don\'t hand it over. Build the first screen together, side by side, for two hours. After that you need half as many comments in the drawing.'
    }
  ],
  exercises: [
    {
      id: 'handover-and-tools-1',
      title: 'Token, component or rule?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Token', 'Component', 'Rule'],
      items: [
      { text: 'The main colour is #146b66', bucket: 'Token', why: 'A single value with a name.' },
      { text: 'A button with four states', bucket: 'Component', why: 'A part put together from tokens.' },
      { text: 'Only one main button on each screen', bucket: 'Rule', why: 'How the parts are used.' },
      { text: 'The small distance is 8 points', bucket: 'Token', why: 'One decision.' },
      { text: 'The card with photo and answer', bucket: 'Component', why: 'A part of our own.' },
      { text: 'Error messages say what you can do now', bucket: 'Rule', why: 'This too is part of the system.' }
    ]
    },
    {
      id: 'handover-and-tools-2',
      title: 'One more grey',
      instructions: `<p>Priya needs a grey for a line. In the tokens there are three. None fits exactly. What does she do?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Take the nearest one and look at it. If it really doesn\'t work, talk to Theo, and then it gets a name.', why: 'Nearly always, the nearest one is good enough.' },
      { text: 'Leave out the line', why: 'Perhaps even the best idea, but not a rule.' },
      { text: 'Mix it herself in the code', why: 'That\'s how thirty greys come about.' },
      { text: 'Take a fourth', why: 'And next week a fifth.' }
    ],
      answer: 0,
      explain: 'A new token is a decision for everybody. Make it seldom, and together.'
    }
  ],
  quiz: [
    { q: 'What is a design token?', options: ['A coupon', 'A small design decision with a name, such as a colour or a distance', 'A finished page'], answer: 1, explain: 'Change it in one place, and it changes everywhere.' },
    { q: 'Why isn\'t "green-2" a good name for the colour of buttons?', options: ['It says how it looks, not what it\'s for. If it becomes blue, the name is a lie', 'It\'s too short', 'Green isn\'t allowed'], answer: 0, explain: '<code>colour.action</code> stays right.' },
    { q: 'How does a small studio best begin with a design system?', options: ['With 60 components of its own', 'Not at all', 'With a finished one, and its own tokens'], answer: 2, explain: 'Build only what makes your product special.' }
  ],
  project:
  {
    id: 'handover-and-tools-p',
    title: 'A small design system',
    instructions: `<p>Write down the smallest design system for Plant Clinic or your own project.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. At most eight tokens, with names that say what they\'re for', placeholder: '...', rows: 4 }, { label: '2. Five components', placeholder: '...', rows: 4 }, { label: '3. Three rules', placeholder: '...', rows: 4 }, { label: '4. Which finished box do you begin with, and why?', placeholder: '...', rows: 4 }, { label: '5. What do you build yourself?', placeholder: '...', rows: 4 }],
    checklist: ['The names say what for, not how it looks', 'Every component has its states', 'I\'ve left something out on purpose'],
    model: `<p><b>Tokens:</b> colour.action, colour.text, colour.surface, colour.danger, space.small (8), space.medium (16), text.normal, text.large.</p>
<p><b>Components:</b> button, text field with label, card, message, list row. Each: normal, focused, pressed, switched off, with an error where it makes sense.</p>
<p><b>Rules:</b> one main button per screen. Never colour alone. Every error says what to do.</p>
<p><b>Begin with:</b> shadcn/ui on the web, the system's own parts on phones. <b>Of our own:</b> the answer card.</p>
<p><b>Left out:</b> animation.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
