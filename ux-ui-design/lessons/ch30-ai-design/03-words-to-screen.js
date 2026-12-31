window.LESSONS.push({
  id: 'words-to-screen',
  title: 'From words to a screen',
  summary: 'Figma Make and similar tools, and how to ask.',
  sections: [
    {
      heading: 'A sentence, a screen',
      html: `
<p>In tools such as <b>Figma Make</b>, v0, Lovable or in an assistant like Claude or ChatGPT, you describe a screen, and half a minute later it's there, clickable. A student types: <i>"Make a modern ferry app."</i> Out comes: a purple gradient, "Welcome back, Alex!", three statistics, a rocket. It looks finished. It isn't about anything.</p>
<p>It isn't the tool's fault. <b>It was asked about nothing.</b></p>
`
    },
    {
      heading: 'What belongs in a good request',
      html: `
<ol><li><b>Person and moment:</b> who, where, in which mood?</li><li><b>Task:</b> what should be done at the end?</li><li><b>Real content:</b> real times, long names, real prices.</li><li><b>Rules:</b> colours, fonts, sizes, your components.</li><li><b>States:</b> empty, error, loading, too much.</li><li><b>What it shouldn't have:</b> "No statistics, no greeting."</li><li><b>Size:</b> "390 wide first."</li></ol>
`
    },
    {
      heading: 'And then: small steps',
      html: `
<p>Not <i>"Make it better"</i>. Say one thing per message, as with a colleague: <i>"The time is the most important thing. Make it twice as large, and put the pier directly beside it."</i> If it gets stuck, start afresh with everything you've learned, instead of writing the twentieth correction.</p>
`
    },
    {
      heading: 'When it\'s worth it',
      html: `
<ul><li><b>Early:</b> three quite different directions in ten minutes. As sketches, not as a result.</li><li><b>For clickable tests:</b> something with real behaviour, such as a search that really searches.</li><li><b>To talk to Theo:</b> "I mean something like this."</li></ul>
<p><b>Not</b> as a short cut around the thinking. Whoever doesn't know what the page is for gets a pretty answer to no question.</p>
`
    },
    {
      heading: 'Which tools are there?',
      html: `
<p>Figma Make (in Figma, can use your library as a basis), v0, Lovable, Bolt and Google Stitch (in the browser), and coding agents such as Claude Code or Codex (in the project itself). (Checked in December 2026. Names and prices change quickly.) How coding agents work is explained in the course <b>Agentic Coding</b>.</p>
`,
      tip: 'Keep a file with your standard rules: colours, fonts, tone, "never". You paste it at the beginning of every request. That\'s half a design system.'
    }
  ],
  exercises: [
    {
      id: 'words-to-screen-1',
      title: 'Write the request',
      instructions: `<p>For the screen "Change ticket": Marek wants to go home at 16:30 instead of 14:00.</p>`,
      kind: 'doc',
      title: 'Request: Change ticket', facts: '<b>Marek</b>, on Tern, one child on the arm, weak reception. Ticket LF-4827, 14:00, four people, two bicycles. Possible: 16:30 (12 places) and 17:20 (the last one, 30 places). Changing is free. <b>Rules:</b> ground #f6ecd8, text #2e241b, accent #17695f, text at least 17 px, one main button.',
parts: [
  { id: 'who', label: 'Person and moment', hint: 'Who, where, under what circumstances?', rows: 2, need: [[['Marek', 'father', 'parent', 'family'], 'who it is'], [['one hand', 'child', 'reception'], 'what makes it difficult']] },
  { id: 'data', label: 'Real content', hint: 'Times, places, number of the ticket.', rows: 3, need: [[['16:30'], 'the first possibility'], [['17:20'], 'the second one'], [['free'], 'that it\'s free']] },
  { id: 'rules', label: 'Rules', hint: 'Colours, sizes, buttons.', rows: 2, need: [[['#17695f'], 'the accent colour'], [['17 px', '17px', '17 pixels'], 'the smallest text']] },
  { id: 'state', label: 'States', hint: 'What if something goes wrong?', rows: 2, need: [[['no reception', 'offline', 'full', 'error', 'loading', 'no connection'], 'at least one difficult state']] },
  { id: 'not', label: 'What it shouldn\'t have', hint: 'No ...', rows: 2, need: [[['no ', 'not ', 'without'], 'a clear "no"']] }
],
check: ['Somebody who doesn\'t know the ferry could draw the screen from it.', 'There\'s nothing in it like "modern" or "beautiful".'],
      solution: `who: For Marek, a father standing on Tern with a child on the arm, one hand free, weak reception.
data: Ticket LF-4827, 14:00, four people, two bicycles. Possible: 16:30 with 12 places, 17:20 (last ferry) with 30. Changing is free.
rules: Ground #f6ecd8, text #2e241b, accent #17695f. Text at least 17 px. One main button, 390 wide.
state: Also show: no reception, the change is saved and sent later. And: 16:30 has become full in the meantime.
not: No greeting, no statistics, no gradient, no advertising.`
    },
    {
      id: 'words-to-screen-2',
      title: 'The third try is still wrong',
      instructions: `<p>The AI keeps putting a map on the page that nobody wants. What now?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: '"No!!! Without a map!!!"', why: 'Louder doesn\'t help with machines either.' },
      { text: 'Start afresh, with everything learned in one request, including "no map"', why: 'The old conversation keeps pulling it back.' },
      { text: 'Leave the map in', why: 'Then the tool\'s designing, not you.' }
    ],
      answer: 1
    }
  ],
  quiz: [
    { q: '"Make a modern ferry app" gives you a boring result. Why?', options: ['The tool\'s too old', 'There\'s nothing about people, content, rules or states in it, so it takes the average', 'It should have said "very modern", or "award-winning", so that the tool makes more of an effort'], answer: 1, explain: 'It was asked about nothing.' },
    { q: 'What\'s the best basis for a good request?', options: ['Your own research with real content', 'A list of beautiful adjectives', 'The longest request that you can find on the web, copied without changing a word'], answer: 0, explain: 'The research is the request.' },
    { q: 'How do you go on after the first result?', options: ['"Make it better"', 'Take it as it is, since the machine has seen more pages than you\'ll ever see', 'One clear change per message, with a reason'], answer: 2, explain: 'As with a colleague.' }
  ],
  project:
  {
    id: 'words-to-screen-p',
    title: 'A request for your screen',
    instructions: `<p>Write the request for one screen of your project. If you have a tool, try it out.</p>`,
    kind: 'decision',
    prompts: [{ label: 'Person, moment, task', placeholder: '...', rows: 4 }, { label: 'Real content', placeholder: '...', rows: 4 }, { label: 'Rules and states', placeholder: '...', rows: 4 }, { label: 'What it shouldn\'t have', placeholder: '...', rows: 4 }, { label: 'What came out, or what do you expect? What would you say as the second sentence?', placeholder: '...', rows: 4 }],
    checklist: ['I\'ve used my own research, and not a single adjective such as "modern"'],
    model: `<p><b>Person:</b> Alex, 22:40, half asleep, wants to know in 5 seconds: does a bin have to go out?</p>
<p><b>Content:</b> Tuesday paper Alex, Thursday glass Jo, Friday rest Sam.</p>
<p><b>Rules:</b> ground #f1ecd9, moss #48691f, 18 px. <b>States:</b> already done, nobody assigned.</p>
<p><b>Not:</b> no points, no comparison, no greeting.</p>
<p><b>Second sentence:</b> "The answer 'Yes, paper' must be the largest thing."</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
