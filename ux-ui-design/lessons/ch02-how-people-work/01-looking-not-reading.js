window.LESSONS.push({
  id: 'looking-not-reading',
  title: 'Looking is not reading',
  summary: 'People scan a screen. They read only what catches them.',
  sections: [
    {
      heading: 'Three seconds at the harbour',
      html: `
<p>Marek stands in front of the ticket machine, with a bicycle in one hand and Ola in the other. Does Marek read the text at the top? No. Marek's eyes jump across the screen and look for something that fits: <i>Tern</i>, <i>bicycle</i>, <i>buy</i>.</p>
<p>That's what nearly everybody does, nearly always. We don't read screens, we <b>scan</b> them. We take the first thing that looks right and go on. It's not laziness. It works well most of the time, and it saves energy.</p>
`
    },
    {
      heading: 'Where the eye lands',
      html: `
<p>The eye doesn't start "at the top left and go on in lines". It goes to what stands out:</p>
<ol><li><b>Size:</b> the biggest thing wins.</li><li><b>Contrast:</b> dark on light, one colour among grey.</li><li><b>Faces and pictures.</b> We can't help it.</li><li><b>Position:</b> in languages written from left to right, the upper left has an advantage.</li><li><b>What we're looking for.</b> Whoever thinks "bicycle" finds the word bicycle.</li></ol>
<p>On pages full of text, people often read the first lines, then shorter and shorter bits, and at last only the beginnings of the lines. Researchers of the Nielsen Norman Group drew the paths of the eyes in 2006, and the picture looked like an <b>F</b>. That's not a rule for beautiful layouts. It's a sign that the page gives the eye nothing to hold on to.</p>
`
    },
    {
      heading: 'What to do with it',
      html: `
<ul><li>Put the most important thing where the eye lands anyway, and make it big.</li><li>Start headings and list items with the word people look for: "Bicycles: $3", not "Information about the transport of bicycles".</li><li>Cut. Every line you remove makes the others more visible.</li></ul>
`,
      tip: 'Squint until the screen gets blurry. What can you still see? That\'s what people see in the first second.'
    }
  ],
  exercises: [
    {
      id: 'looking-not-reading-1',
      title: 'Make the pier visible',
      instructions: `<p>On this screen, the pier disappears. Give <code>pier</code> the attention it deserves, but keep the time as the largest thing.</p>`,
      kind: 'frame',
      design: `s frame w=340 pad=16 gap=12 title="Your ferry"
  t text "Your ferry to Alder" size=20 weight=700
  time text "09:40" size=48 weight=700 color=teal
  pier text "Pier 2" size=13 color=faint
  rest text "Heron, arrives 10:15" size=16 color=soft`,
      can: { pier: ['size', 'weight', 'color'], rest: ['size', 'color'] }, check: ['contrast', 'small'],
      goals: [
      { t: 'The pier is at least 24 high', f: function (s, h) { return (h.p('pier', 'size') >= 24); } },
      { t: 'It has a contrast of at least 4.5', f: function (s, h) { return (h.con('pier') >= 4.5); } },
      { t: 'The time is still the largest, and the pier comes second', f: function (s, h) { return (h.p('time', 'size') > h.p('pier', 'size') && h.p('pier', 'size') > h.p('t', 'size') && h.p('pier', 'size') >= 24); } }
    ],
      hint: 'Click "Pier 2", raise the size step by step and choose a dark colour.',
      solution: `pier size=28 weight=700 color=ink`
    },
    {
      id: 'looking-not-reading-2',
      title: 'Which heading helps people who scan?',
      instructions: `<p>All three lead to the same page.</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'Important information on the carriage of animals', why: 'The word people look for comes last.' },
      { text: 'Dogs: on a lead, $2', why: 'The first word is the one people look for, and the answer stands right behind it.' },
      { text: 'Please note!', why: 'Everything would like to be noted.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: 'What do most people do with a new screen?', options: ['They read it from the top left to the bottom right, line by line', 'They scan it and take the first thing that seems to fit', 'They look for help first'], answer: 1, explain: 'It works most of the time, so people do it. Design has to expect it.' },
    { q: 'The eye paths on text pages looked like an F. What does it tell us?', options: ['Every page should be laid out in the shape of an F', 'People love the left side', 'The page gave the eye too little to hold on to'], answer: 2, explain: 'Headings, short lines and big numbers change the path.' },
    { q: 'An important line was on the screen, and nobody saw it. What is the best explanation?', options: ['It was small and grey among louder things', 'People don\'t care', 'The text was too short'], answer: 0, explain: 'What doesn\'t catch the eye isn\'t there, in practice.' }
  ],
  project:
  {
    id: 'looking-not-reading-p',
    title: 'Five seconds with a friend',
    instructions: `<p>Choose a page of an app. Show it to somebody for five seconds, take it away and ask.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Which page, and what should people see first there?', placeholder: '...', rows: 4 }, { label: 'What did the person remember?', placeholder: 'In their own words', rows: 4 }, { label: 'What was important and wasn\'t seen?', placeholder: '...', rows: 4 }, { label: 'Why not? (size, contrast, position, too much around it)', placeholder: '...', rows: 4 }, { label: 'One change you would make', placeholder: '...', rows: 4 }],
    checklist: ['I didn\'t explain anything before showing it', 'I asked "What do you remember?" and not "Did you see the button?"'],
    model: `<p><b>The start page of my bank's app.</b> It should show my balance.</p>
<p>My flatmate remembered: "a smiling couple with a house, something in orange, I think a loan".</p>
<p>Not seen: the balance. It was there, in grey, above the picture.</p>
<p><b>Why:</b> a face, the biggest thing and the only colour all belong to the advertisement.</p>
<p><b>Change:</b> the balance gets the size of the picture. The advertisement may stand below.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
