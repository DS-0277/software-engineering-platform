window.LESSONS.push({
  id: 'moving-screens',
  title: 'Moving between screens',
  summary: 'Showing where you came from.',
  sections: [
    {
      heading: 'A map in the head',
      html: `
<p>Your app consists of 14 screens. People don't see a list of 14 pages, though. They build themselves a <b>map</b>: "The tickets are on the right, the details are deeper inside, the help lies on top." Transitions draw this map.</p>
<div class="tbl"><table><tr><th>Direction</th><th>Means</th><th>Typical</th></tr><tr><td><b>Sideways</b> (to the left)</td><td>one step further, deeper</td><td>list to details</td></tr><tr><td><b>Sideways</b> (to the right)</td><td>back</td><td>the back button</td></tr><tr><td><b>From below, on top</b></td><td>a short task beside the path</td><td>choosing a date, dialog</td></tr><tr><td><b>Fading</b></td><td>same level, other topic</td><td>tabs at the bottom</td></tr><tr><td><b>Growing out of something</b></td><td>this <i>is</i> that thing</td><td>ticket in the list becomes the page</td></tr></table></div>
`
    },
    {
      heading: 'Three rules',
      html: `
<ol><li><b>Back is forwards, backwards.</b> What came from the right goes to the right.</li><li><b>The same thing stays the same thing.</b> The time in the row travels to the heading of the page. (On the web, that's what the View Transitions API is for. In 2026 it works in the current versions of all the big browsers for changes within a page. Where it's missing, the page simply changes. Checked in December 2026.)</li><li><b>The phone knows it already.</b> iOS and Android have transitions of their own that everybody has practised, including the swipe back from the edge. Take those. Your own are only worthwhile for special moments.</li></ol>
`,
      tip: 'Draw your screens on a table as cards, and push them the way they\'ll move. If you contradict yourself, you notice it with your hands.'
    }
  ],
  exercises: [
    {
      id: 'moving-screens-1',
      title: 'Which transition?',
      instructions: `<p>Put every card where it belongs.</p>`,
      kind: 'scenario',
      type: 'sort',
      buckets: ['Sideways', 'From below, on top', 'Fading', 'Growing out of it'],
      items: [
      { text: 'List of islands to the page "Tern"', bucket: 'Sideways', why: 'Deeper.' },
      { text: 'Choosing a date in the middle of the booking', bucket: 'From below, on top', why: 'Short task beside the path.' },
      { text: 'From the tab "Tickets" to the tab "Help"', bucket: 'Fading', why: 'Same level.' },
      { text: 'Tapping a ticket in the list to show it large', bucket: 'Growing out of it', why: 'It\'s the same thing.' },
      { text: '"Share this ticket" with a list of apps', bucket: 'From below, on top', why: 'Goes away again.' }
    ]
    },
    {
      id: 'moving-screens-2',
      title: 'Going back',
      instructions: `<p>The date sheet has come up from below. Marek closes it. Where does it go?</p>`,
      kind: 'scenario',
      type: 'choice',
      options: [
      { text: 'It simply disappears', why: 'Possible with reduced motion. Otherwise the connection is missing.' },
      { text: 'To the right, like every "Back"', why: 'It didn\'t come from the right.' },
      { text: 'Down again', why: 'The way it came.' }
    ],
      answer: 2
    }
  ],
  quiz: [
    { q: 'What do transitions between screens give people?', options: ['A map in their heads', 'Time to rest their eyes', 'The feeling that the app has cost a lot of money to develop'], answer: 0, explain: 'Where am I, and how do I get back?' },
    { q: 'A page came in from the right. How does it leave?', options: ['Upwards', 'It fades out, since that\'s always the safest choice', 'To the right'], answer: 2, explain: 'The same way backwards.' },
    { q: 'What does it mean if something comes up from below and lies on top?', options: ['One level deeper in the hierarchy', 'A short task beside the actual path', 'A mistake has been made that has to be corrected before going on'], answer: 1, explain: 'For example, choosing a date.' }
  ],
  project:
  {
    id: 'moving-screens-p',
    title: 'The map of your project',
    instructions: `<p>Write down the transitions of your project.</p>`,
    kind: 'decision',
    prompts: [{ label: 'The five most important changes of screen', placeholder: '...', rows: 4 }, { label: 'Which transition does each have, and what does it mean?', placeholder: '...', rows: 4 }, { label: 'How does each go back?', placeholder: '...', rows: 4 }, { label: 'One element that travels along from screen to screen', placeholder: '...', rows: 4 }, { label: 'What does the phone already bring along?', placeholder: '...', rows: 4 }],
    checklist: ['Every way back is the way there, backwards'],
    model: `<p><b>1.</b> Week to day: the day grows out of the week. <b>2.</b> Day to person: sideways. <b>3.</b> Swap: from below. <b>4.</b> Tabs week/people: fading. <b>5.</b> "Done": the row slides down to "Finished".</p>
<p><b>Back:</b> each one backwards. "Done" can be undone, then the row comes up again.</p>
<p><b>Travels along:</b> the coloured dot with the person's initials.</p>
<p><b>Brought along:</b> 2 and 3, completely.</p>`,
    hint: 'Go back to the lesson and use its words.'
  }
});
