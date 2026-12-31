window.LESSONS.push({
  id: 'what-numbers-show',
  title: 'What the numbers show',
  summary: 'Visits, searches, exits and support calls.',
  sections: [
    {
      heading: 'Tracks in the sand',
      html: `
<p>Thousands of people have already used the website. They've left tracks: pages, taps, exits, words in the search field. You don't have to ask anybody, you only have to read.</p>
<p>The most useful picture for a booking is the <b>funnel</b>: how many people reach each step?</p>
`
    },
    {
      heading: 'Four good sources',
      html: `
<ul><li><b>Funnel:</b> where do people leave a path?</li><li><b>Search field:</b> in what words do they look, and what do they not find? If "dog" is the third most common search, "Dogs" belongs on the page.</li><li><b>Support calls:</b> what couldn't they do without help? Bea's tally list is one of the best sources in the house.</li><li><b>Repeated taps:</b> where do people tap on something that isn't a button?</li></ul>
`
    },
    {
      heading: 'Three traps',
      html: `
<ol><li><b>An average hides people.</b> 9 minutes on average can mean: half need 3 and the other half 15. Look at the distribution, or at least at the middle (the <b>median</b>).</li><li><b>More isn't always better.</b> "Twice as much time on the help page!" That may mean that nobody finds the answer.</li><li><b>Those who are missing aren't counted.</b> Whoever gives up at the first page never appears in the statistics for the last one.</li></ol>
`,
      tip: 'For each number, ask: "What would we do differently if it were twice as high?" If nobody knows, you don\'t need it.'
    }
  ],
  exercises: [
    {
      id: 'what-numbers-show-1',
      title: 'Work out the funnel',
      instructions: `<p>How many percent leave at each step? Column C needs the number who left since the step before, column D the percentage of the step before.</p>`,
      kind: 'sheet',
      sheet: `# Funnel
Step | People | Left | Left %
Start | 1000
Islands | 930
Date | 610
Passengers | 540
Payment | 490
Ticket | 460

Finish per 100 |
!format D3:D7 0%
!width A 140`,
      goals: [
      { t: 'C3 to C7 show how many people left', f: function (s, h) { return ([70, 320, 70, 50, 30].every(function (x, i) { return h.v('C' + (i + 3)) === x; })); } },
      { t: 'D3 to D7 show the share of the step before', f: function (s, h) { return ([.07, 320 / 930, 70 / 610, 50 / 540, 30 / 490].every(function (x, i) { return Math.abs(h.v('D' + (i + 3)) - x) < .001; })); } },
      { t: 'B9 shows how many of 100 finish', f: function (s, h) { return (Math.abs(h.v('B9') - 46) < .01); } }
    ],
      hint: 'In C3: <code>=B2-B3</code>. In D3: <code>=C3/B2</code>. Then fill down. For B9, divide the last number by the first and multiply by 100.',
      solution: `C3: =B2-B3
fill C3 to C4:C7
D3: =C3/B2
fill D3 to D4:D7
B9: =B7/B2*100`
    },
    {
      id: 'what-numbers-show-2',
      title: 'Good news?',
      instructions: `<p>Since the redesign, people spend 40% longer on the page with the prices. Priya is happy: "They're interested!" What do you say?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"Numbers can\'t be trusted."', why: 'They\'re right. They only need an explanation.' },
      { text: '"Great, let\'s do that on all pages."', why: 'You don\'t know yet whether it\'s great.' },
      { text: '"Or they don\'t find what they\'re looking for. Let\'s watch three people."', why: 'The same number fits both stories.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What does a funnel show?', options: ['Why people leave', 'At which step how many people leave', 'How satisfied people are with each step of the way'], answer: 1, explain: 'For the why, you have to watch.' },
    { q: 'Many people search for "dog" and find nothing. What does it say?', options: ['Dogs should be allowed on board', 'The search is too slow', 'The page about it uses other words'], answer: 2, explain: 'The content is there, under "Animals". Give it the word that people use.' },
    { q: 'The average time is 9 minutes. What should you look at as well?', options: ['How the times are spread out', 'The time of the fastest person', 'Nothing. The average says it all'], answer: 0, explain: 'Two very different groups can hide in one average.' },
    { q: '"People stay on the help page for longer." Is that good?', options: ['Yes, they read thoroughly', 'It can also mean that they don\'t find the answer', 'No, help pages should be read as quickly as possible by all visitors'], answer: 1, explain: 'A number without its reason can be read both ways.' }
  ],
  project:
  {
    id: 'what-numbers-show-p',
    title: 'Read the tracks',
    instructions: `<p>Find a number about something you do: steps, screen time, electricity, visits to a website, a list at work.</p>`,
    kind: 'decision',
    prompts: [{ label: 'What\'s being counted, and what isn\'t?', placeholder: '...', rows: 4 }, { label: 'What\'s unusual about it?', placeholder: '...', rows: 4 }, { label: 'Two different explanations for it', placeholder: '...', rows: 4 }, { label: 'How would you find out which one is right?', placeholder: '...', rows: 4 }, { label: 'What would you decide with it?', placeholder: '...', rows: 4 }],
    checklist: ['I have at least two explanations', 'I know who or what is missing in the number'],
    model: `<p><b>Screen time:</b> 3 hours 10 minutes a day. Not counted: the computer.</p>
<p><b>Unusual:</b> on Wednesdays it's 5 hours.</p>
<p><b>Explanations:</b> I'm at home and bored. Or: on Wednesdays I listen to a podcast with the screen on.</p>
<p><b>Find out:</b> look at which app it is. It was the recipe app! The screen stays on while I cook.</p>
<p><b>Decide:</b> nothing. And that's a result too.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
