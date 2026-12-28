window.LESSONS.push({
  id: 'accessibility-testing',
  title: 'Accessibility testing',
  summary: 'Keyboard, screen reader, contrast and languages, by tool and by hand.',
  sections: [
    {
      heading: 'A tool finds a third',
      html: `
<p>In Lesson 9.3 you built for everybody. Now you check it. The rules are called <b>WCAG 2.2</b>, level AA, and in the EU many digital offers have had to keep to such rules by law since June 2025.</p>
<p>Tools (axe, Lighthouse, WAVE) find a good part of it in seconds: missing labels, too little contrast, images without a description. <b>The larger part they don't find.</b> They can see that there's a description, but not that it says "IMG_4471.jpg".</p>
<p>So both: <b>the tool in the pipeline, and a person with a keyboard.</b></p>
`
    },
    {
      heading: 'Ten minutes by hand',
      html: `
<ol><li><b>Put the mouse away.</b> Tab, Shift+Tab, Enter, Space, Esc. Can you see where you are? Do you get everywhere, and out again?</li><li><b>Zoom to 200%</b> (and 400%). Does anything disappear or overlap?</li><li><b>Turn on the screen reader</b> (VoiceOver on Mac and iPhone, TalkBack on Android, NVDA on Windows). Close your eyes. Could you book?</li><li><b>Everything in grey.</b> Is it still clear what's free?</li><li><b>Another language.</b> German is a third longer, Arabic goes from right to left. Khmer needs taller lines.</li><li><b>Reduce motion</b> in the settings. Does it still spin?</li></ol>
`,
      tip: 'Best of all: pay people who rely on it every day to test. Ben finds more in half an hour than all your tools together, and he knows the detours others don\'t.'
    }
  ],
  exercises: [
    {
      id: 'accessibility-testing-1',
      title: 'Tool or person?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Tool', 'Person'],
      items: [
      { text: 'Grey text on a light background, contrast 2.8 to 1', bucket: 'Tool', why: 'That\'s arithmetic.' },
      { text: 'The picture is described as "picture"', bucket: 'Person', why: 'There\'s something there, but it\'s no use.' },
      { text: 'A field without a label', bucket: 'Tool', why: 'Seen in a millisecond.' },
      { text: 'The screen reader reads the times before the day', bucket: 'Person', why: 'The order makes no sense.' },
      { text: 'You can\'t get out of the calendar with the keyboard', bucket: 'Person', why: 'Only noticed when you try.' },
      { text: 'The page doesn\'t say which language it\'s in', bucket: 'Tool', why: 'Missing in the code.' }
    ]
    },
    {
      id: 'accessibility-testing-2',
      title: '"We have 100 points"',
      instructions: `<p>Lighthouse shows 100 for accessibility. "Done!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Great, the simple things are right. Now ten minutes with the keyboard and the screen reader, and Ben next week."', why: 'The tool is the beginning.' },
      { text: '"The number is worthless."', why: 'It isn\'t. It just doesn\'t say everything.' },
      { text: '"Then the law is satisfied."', why: 'The law is about people, not about points.' },
      { text: '"Great, what\'s next?"', why: 'Ben still can\'t book.' }
    ],
      answer: 0,
      explain: '100 points mean: the tool has found nothing. Not: everybody can use it.'
    }
  ],
  quiz: [
    { q: 'How much do automatic tools find?', options: ['Everything', 'Only part of the problems, the rest needs people', 'Nothing'], answer: 1, explain: 'They can see that there\'s a description, but not whether it makes sense.' },
    { q: 'What\'s the simplest check by hand?', options: ['Put the mouse away and try it with the keyboard', 'Look at the page for longer', 'Print it'], answer: 0, explain: 'Do you see where you are? Do you get everywhere, and out again?' },
    { q: 'Why do you test in other languages as well?', options: ['It\'s nice', 'It\'s the law everywhere', 'Texts become longer, taller, or go the other way'], answer: 2, explain: 'And then things overlap or disappear.' }
  ],
  project:
  {
    id: 'accessibility-testing-p',
    title: 'Ten minutes by hand',
    instructions: `<p>Take a page that you use often, and go through the six checks.</p>`,
    kind: 'decision',
    prompts: [{ label: '1. Which page?', placeholder: '...', rows: 4 }, { label: '2. Keyboard: where did you get stuck?', placeholder: '...', rows: 4 }, { label: '3. 200%: what disappeared?', placeholder: '...', rows: 4 }, { label: '4. Screen reader with closed eyes: what did you hear?', placeholder: '...', rows: 4 }, { label: '5. What did a tool find in addition? What did it not find?', placeholder: '...', rows: 4 }],
    checklist: ['I really put the mouse away', 'The screen reader was on for at least three minutes', 'Something found by hand wasn\'t found by the tool'],
    model: `<p><b>Page:</b> our town's bus timetable.</p>
<p><b>Keyboard:</b> I couldn't get out of the map. 60 times Tab.</p>
<p><b>200%:</b> the search button lay on top of the field.</p>
<p><b>Screen reader:</b> "Link, link, link, graphic 14, link."</p>
<p><b>Tool:</b> 6 times contrast. The map trap wasn't among them.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
